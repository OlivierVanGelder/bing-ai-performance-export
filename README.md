# Bing AI Performance Export

Automatische download van Bing Webmaster Tools AI Performance CSV via Playwright.

## Installatie

1. Node.js LTS installeren
2. Dependencies installeren:

npm install
npm run setup

3. config.example.json kopiëren naar config.json

## Eerste login

npm run run:login

Log handmatig in met Google of Microsoft.
Daarna wordt de sessie opgeslagen in bwt-profile.

## Normale run

npm run run

CSV bestanden komen in downloads.
