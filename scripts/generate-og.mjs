/**
 * Draws the link-preview cards in public/og-*.png, in each story's own colours.
 * Colours come from src/styles/stories.css, the font from src/assets/fonts.
 *
 * All cards: node scripts/generate-og.mjs
 * One card:  node scripts/generate-og.mjs og-census.png
 */
import puppeteer from 'puppeteer';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const palette = readFileSync(path.join(ROOT, 'src/styles/stories.css'), 'utf-8');
const font = (file) => `data:font/woff2;base64,${readFileSync(path.join(ROOT, file)).toString('base64')}`;
const ANEK = font('src/assets/fonts/anek-story.woff2');
const SOURCE_SANS = font('node_modules/@fontsource-variable/source-sans-3/files/source-sans-3-latin-wght-normal.woff2');

const VARIANTS = [
  { filename: 'og-logo.png', story: '', title: 'Indian Data Project', tagline: 'Open government data, made accessible and visual' },
  { filename: 'og-open-data.png', story: '', title: 'Open Data', tagline: '80 JSON endpoints, no API key' },
  { filename: 'og-journalists.png', story: '', title: 'For Journalists', tagline: 'Chart gallery, story kits, embeds' },
  { filename: 'og-teachers.png', story: '', title: 'For Teachers', tagline: 'NCERT-mapped lesson plans' },
  { filename: 'og-budget.png', story: 'budget', title: 'Union Budget 2026-27', tagline: 'Where your tax money goes' },
  { filename: 'og-economy.png', story: 'economy', title: 'Economic Survey 2025-26', tagline: "India's economic report card — GDP, inflation, trade, and more" },
  { filename: 'og-rbi.png', story: 'rbi', title: 'RBI Data', tagline: 'Monetary policy, repo rate decisions, forex reserves — from primary sources' },
  { filename: 'og-states.png', story: 'states', title: 'State Finances', tagline: 'Output, revenue and debt across 28 states and 3 union territories' },
  { filename: 'og-census.png', story: 'census', title: 'Census & Demographics', tagline: '1.46 billion people — population, literacy, health, and urbanization' },
  { filename: 'og-education.png', story: 'education', title: 'Education', tagline: '247 million students — enrollment, quality, spending, and the learning gap' },
  { filename: 'og-employment.png', story: 'employment', title: 'Employment', tagline: 'Labour force participation, unemployment, sectoral shifts, and informality' },
  { filename: 'og-healthcare.png', story: 'healthcare', title: 'Healthcare', tagline: 'Infrastructure, spending, immunization, and the doctor gap across India' },
  { filename: 'og-environment.png', story: 'environment', title: 'Environment', tagline: 'Air quality, forest cover, energy transition, and the water crisis across India' },
  { filename: 'og-elections.png', story: 'elections', title: 'Elections', tagline: "World's largest democracy — turnout, parties, candidates, and representation" },
  { filename: 'og-crime.png', story: 'crime', title: 'Crime & Safety', tagline: '484 road deaths a day. 58.9 lakh crimes in 2024.' },
  { filename: 'og-emi-calculator.png', story: 'rbi', title: 'EMI Impact Calculator', tagline: 'How RBI repo rate changes affect your home, car, or personal loan EMI' },
  { filename: 'og-cost-of-living.png', story: 'economy', title: 'Cost of Living Calculator', tagline: 'How CPI inflation has changed what your money buys — by expense category' },
  { filename: 'og-topics.png', story: '', title: 'Cross-Domain Topics', tagline: '11 topics weaving data across domains — from women in India to the water crisis' },
  { filename: 'og-state-report-card.png', story: 'states', title: 'State Report Card', tagline: 'How does your state rank across economy, education, health, and more?' },
];

// Site pages keep the logo's own colours; a story draws it in the story's mark colour
const LOGO_COLOURS = ['#FF6B35', '#FFC857', '#4AEADC'];
const logo = (story) => `<svg width="60" height="60" viewBox="0 0 100 100">${[0, 1, 2].flatMap((row) => [0, 1, 2].map((col) =>
  `<rect x="${5 + col * 32}" y="${5 + row * 32}" width="26" height="26" rx="3" fill="${story ? 'var(--mark)' : LOGO_COLOURS[row]}"/>`)).join('')}</svg>`;

const buildHTML = ({ story, title, tagline }) => `<!DOCTYPE html>
<html${story ? ` data-story="${story}"` : ''}>
<head>
<meta charset="UTF-8">
<style>
  ${palette}
  @font-face { font-family: 'Anek Story'; src: url('${ANEK}') format('woff2'); font-weight: 100 800; }
  @font-face { font-family: 'Source Sans'; src: url('${SOURCE_SANS}') format('woff2'); font-weight: 200 900; }
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body {
    width: 1200px; height: 630px; padding: 76px 80px 68px; background: var(--ground); color: var(--ink);
    display: flex; flex-direction: column; font-family: 'Source Sans', sans-serif;
  }
  h1 { font: 800 122px/0.98 'Anek Story'; letter-spacing: -0.03em; color: var(--mark); text-wrap: balance; }
  p { margin-top: 28px; max-width: 960px; font-size: 44px; line-height: 1.25; text-wrap: pretty; }
  footer { margin-top: auto; display: flex; align-items: center; gap: 20px; font: 700 34px/1 'Anek Story'; }
  footer span:last-child { margin-left: auto; font: 400 30px/1 'Source Sans'; }
</style>
</head>
<body>
  <h1>${title}</h1>
  <p>${tagline}</p>
  <footer>${logo(story)}<span>Indian Data Project</span><span>indiandataproject.org</span></footer>
</body>
</html>`;

const browser = await puppeteer.launch({ headless: true });
const page = await browser.newPage();
await page.setViewport({ width: 1200, height: 630, deviceScaleFactor: 2 });
for (const variant of VARIANTS.filter((v) => !process.argv[2] || v.filename === process.argv[2])) {
  await page.setContent(buildHTML(variant), { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  const fits = await page.evaluate(() => document.body.scrollHeight <= 630 && document.body.scrollWidth <= 1200);
  if (!fits) throw new Error(`${variant.filename}: text does not fit the card`);
  await page.screenshot({ path: path.join(ROOT, 'public', variant.filename), type: 'png' });
  console.log(`Drew ${variant.filename}`);
}
await browser.close();
