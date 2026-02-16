const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const headful = process.argv.includes("--headful");

function loadConfig() {
  const configPath = path.join(__dirname, "config.json");
  if (!fs.existsSync(configPath)) {
    throw new Error("Maak eerst config.json aan op basis van config.example.json");
  }
  return JSON.parse(fs.readFileSync(configPath));
}

function ensureDir(dir) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir);
}

function formatDate(d) {
  return d.toISOString().split("T")[0];
}

(async () => {
  const config = loadConfig();

  const profileDir = path.join(__dirname, "bwt-profile");
  const downloadDir = path.join(__dirname, "downloads");

  ensureDir(profileDir);
  ensureDir(downloadDir);

  const context = await chromium.launchPersistentContext(profileDir, {
    headless: !headful,
    acceptDownloads: true
  });

  const page = await context.newPage();

  const url = `https://www.bing.com/webmasters/aiperformance?siteUrl=${encodeURIComponent(config.siteUrl)}`;
  await page.goto(url);

  if (headful) {
    console.log("Log in indien nodig...");
  }

  await page.waitForLoadState("networkidle");

  const downloadPromise = page.waitForEvent("download");

  await page.getByText(config.downloadButtonText).click();

  const download = await downloadPromise;

  const today = new Date();
  const fileName = `AI_Performance_${formatDate(today)}.csv`;
  const savePath = path.join(downloadDir, fileName);

  await download.saveAs(savePath);

  console.log("Download opgeslagen:", savePath);

  if (config.n8nWebhookUrl) {
    await fetch(config.n8nWebhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        siteUrl: config.siteUrl,
        fileName,
        savedAt: new Date().toISOString()
      })
    });
  }

  await context.close();
})();
