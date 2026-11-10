import { chromium } from 'playwright';

const URL = process.env.LAYOUT_URL ?? 'http://localhost:8081';
const MIN_CORNER_INSET = 20;
const CENTER_TOLERANCE = 36;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 874, height: 402 } });
await page.goto(URL, { waitUntil: 'networkidle', timeout: 120_000 });

const counterLabel = page.getByTestId('rail-tab-label-energy');
const tokenLabel = page.getByTestId('rail-tab-label-tokens');
const energyDigit = page.getByTestId('energy-digit');
const rail = page.getByTestId('left-tab-rail');

const counterBox = await counterLabel.boundingBox();
const tokenBox = await tokenLabel.boundingBox();
const digitBox = await energyDigit.boundingBox();
const railBox = await rail.boundingBox();

const errors = [];
if (!counterBox || !tokenBox || !digitBox || !railBox) {
  errors.push('missing bounding boxes');
} else {
  if (counterBox.y < MIN_CORNER_INSET) {
    errors.push(`Counter label too close to top: y=${counterBox.y}`);
  }
  if (counterBox.height > 28) {
    errors.push(`Counter label may wrap: height=${counterBox.height}`);
  }
  if (402 - (tokenBox.y + tokenBox.height) < MIN_CORNER_INSET) {
    errors.push(
      `Token label too close to bottom: gap=${402 - (tokenBox.y + tokenBox.height)}`,
    );
  }
  if (tokenBox.height > 28) {
    errors.push(`Token label may wrap: height=${tokenBox.height}`);
  }

  const contentLeft = railBox.x + railBox.width;
  const contentWidth = 874 - contentLeft;
  const contentCenterX = contentLeft + contentWidth / 2;
  const digitCenterX = digitBox.x + digitBox.width / 2;
  if (Math.abs(digitCenterX - contentCenterX) > CENTER_TOLERANCE) {
    errors.push(
      `Energy digit off center: digitCenterX=${digitCenterX.toFixed(1)} contentCenterX=${contentCenterX.toFixed(1)}`,
    );
  }

  const plus = page.getByTestId('energy-plus');
  const plusBox = await plus.boundingBox();
  if (!plusBox || plusBox.x + plusBox.width > 874 - 8) {
    errors.push('energy-plus clipped on the right');
  }
}

await browser.close();

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log('layout check passed at 874x402');
