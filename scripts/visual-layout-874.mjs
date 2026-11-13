import { chromium } from 'playwright';

const URL = process.env.LAYOUT_URL ?? 'http://localhost:8081';
const VW = 874;
const VH = 402;
const MIN_CORNER_INSET = 20;
const CENTER_TOLERANCE = 36;
const V_CENTER_TOLERANCE = 28;
const BODY_PAD = 32;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: VW, height: VH } });
await page.goto(URL, { waitUntil: 'networkidle', timeout: 120_000 });

const counterLabel = page.getByTestId('rail-tab-label-energy');
const tokenLabel = page.getByTestId('rail-tab-label-tokens');
const energyDigit = page.getByTestId('energy-digit');
const menuLayer = page.getByTestId('side-menu-layer');
const rail = page.getByTestId('left-tab-rail');
const bodyLayer = page.getByTestId('body-layer');
const bodyContent = page.getByTestId('body-content');

const counterBox = await counterLabel.boundingBox();
const tokenBox = await tokenLabel.boundingBox();
const digitBox = await energyDigit.boundingBox();
const menuBox = await menuLayer.boundingBox();
const railBox = await rail.boundingBox();
const bodyBox = await bodyLayer.boundingBox();
const contentBox = await bodyContent.boundingBox();

const errors = [];
if (
  !counterBox ||
  !tokenBox ||
  !digitBox ||
  !menuBox ||
  !railBox ||
  !bodyBox ||
  !contentBox
) {
  errors.push('missing bounding boxes');
} else {
  const settingsBtn = page.getByTestId('energy-settings');

  for (const [name, tabId, stackId, iconId] of [
    ['Counter', 'rail-tab-energy', 'rail-tab-stack-energy', 'rail-tab-icon-energy'],
    ['Token', 'rail-tab-tokens', 'rail-tab-stack-tokens', 'rail-tab-icon-tokens'],
  ]) {
    const tab = await page.getByTestId(tabId).boundingBox();
    const stack = await page.getByTestId(stackId).boundingBox();
    const icon = await page.getByTestId(iconId).boundingBox();
    const label = name === 'Counter' ? counterBox : tokenBox;
    if (!tab || !stack || !icon || !label) {
      errors.push(`${name} tab stack missing bounding box`);
      continue;
    }
    const stackCy = stack.y + stack.height / 2;
    const halfCy = tab.y + tab.height / 2;
    if (Math.abs(stackCy - halfCy) > 10) {
      errors.push(
        `${name} tab content not vertically centered in half: stackCy=${stackCy.toFixed(1)} halfCy=${halfCy.toFixed(1)}`,
      );
    }
    const iconMid = icon.y + icon.height / 2;
    const labelMid = label.y + label.height / 2;
    if (Math.abs(iconMid - labelMid) > 4) {
      errors.push(
        `${name} text is not vertically centered with its icon: iconMid=${iconMid.toFixed(1)} labelMid=${labelMid.toFixed(1)}`,
      );
    }
    if (Math.abs(labelMid - halfCy) > 8) {
      errors.push(
        `${name} label is not vertically centered in its half: labelMid=${labelMid.toFixed(1)} halfCy=${halfCy.toFixed(1)}`,
      );
    }
    if (label.x < icon.x + icon.width * 0.5) {
      errors.push(`${name} text is not beside its icon`);
    }
  }

  if (Math.abs(counterBox.x - tokenBox.x) > 4) {
    errors.push('Counter and Token labels misaligned horizontally');
  }

  if (counterBox.y < MIN_CORNER_INSET - 20) {
    errors.push(`Counter label too close to top: y=${counterBox.y}`);
  }
  if (counterBox.height > 28) {
    errors.push(`Counter label may wrap: height=${counterBox.height}`);
  }
  if (VH - (tokenBox.y + tokenBox.height) < MIN_CORNER_INSET) {
    errors.push(
      `Token label too close to bottom: gap=${VH - (tokenBox.y + tokenBox.height)}`,
    );
  }
  if (tokenBox.height > 28) {
    errors.push(`Token label may wrap: height=${tokenBox.height}`);
  }

  if (Math.abs(menuBox.height - VH) > 4) {
    errors.push(`side-menu-layer height not full viewport: ${menuBox.height}`);
  }
  if (Math.abs(railBox.y - menuBox.y) > 4) {
    errors.push(`tab rail not flush with menu top: railY=${railBox.y} menuY=${menuBox.y}`);
  }
  if (Math.abs(railBox.height - menuBox.height) > 4) {
    errors.push(
      `tab rail must fill menu height: railH=${railBox.height} menuH=${menuBox.height}`,
    );
  }
  const halfHeight = menuBox.height / 2;
  const counterTab = await page.getByTestId('rail-tab-energy').boundingBox();
  const tokenTab = await page.getByTestId('rail-tab-tokens').boundingBox();
  for (const [name, tab] of [
    ['Counter', counterTab],
    ['Token', tokenTab],
  ]) {
    if (!tab) {
      errors.push(`${name} tab missing bounding box`);
      continue;
    }
    if (Math.abs(tab.height - halfHeight) > 3) {
      errors.push(`${name} tab height not half menu: tabH=${tab.height} half=${halfHeight}`);
    }
  }
  if (counterTab && tokenTab && Math.abs(counterTab.height - tokenTab.height) > 3) {
    errors.push(
      `menu tabs unequal: counterH=${counterTab.height} tokenH=${tokenTab.height}`,
    );
  }
  if (Math.abs(railBox.x - menuBox.x) > 3) {
    errors.push(`rail must fill menu layer width: railX=${railBox.x} menuX=${menuBox.x}`);
  }
  if (Math.abs(railBox.width - menuBox.width) > 3) {
    errors.push(`rail must match menu width: railW=${railBox.width} menuW=${menuBox.width}`);
  }
  if (counterTab && Math.abs(counterTab.x - menuBox.x) > 3) {
    errors.push(`Counter tab not flush with menu: tabX=${counterTab.x} menuX=${menuBox.x}`);
  }
  if (counterTab && Math.abs(counterTab.width - menuBox.width) > 3) {
    errors.push(
      `Counter tab must fill menu width: tabW=${counterTab.width} menuW=${menuBox.width}`,
    );
  }
  if (counterTab && Math.abs(counterTab.width - railBox.width) > 3) {
    errors.push(
      `Counter tab must fill rail width: tabW=${counterTab.width} railW=${railBox.width}`,
    );
  }
  if (counterTab && Math.abs(counterTab.y - railBox.y) > 3) {
    errors.push(`Counter tab must start at rail top: tabY=${counterTab.y} railY=${railBox.y}`);
  }
  if (tokenTab && Math.abs(tokenTab.y + tokenTab.height - (railBox.y + railBox.height)) > 3) {
    errors.push('Token tab must end at rail bottom');
  }

  if (Math.abs(bodyBox.x - menuBox.width) > 4) {
    errors.push(`body-layer should abut menu: bodyX=${bodyBox.x} menuW=${menuBox.width}`);
  }
  if (Math.abs(bodyBox.height - VH) > 4) {
    errors.push(`body-layer height not full viewport: ${bodyBox.height}`);
  }
  if (Math.abs(bodyBox.width - (VW - bodyBox.x)) > 4) {
    errors.push(`body-layer width mismatch: ${bodyBox.width}`);
  }

  const contentCenterX = contentBox.x + contentBox.width / 2;
  const digitCenterX = digitBox.x + digitBox.width / 2;
  if (Math.abs(digitCenterX - contentCenterX) > CENTER_TOLERANCE) {
    errors.push(
      `Energy digit off center in body content: digitCenterX=${digitCenterX.toFixed(1)} contentCenterX=${contentCenterX.toFixed(1)}`,
    );
  }

  const bodyCenterY = bodyBox.y + bodyBox.height / 2;
  const digitCenterY = digitBox.y + digitBox.height / 2;
  if (Math.abs(digitCenterY - bodyCenterY) > V_CENTER_TOLERANCE) {
    errors.push(
      `Energy digit off vertical center in body: digitCenterY=${digitCenterY.toFixed(1)} bodyCenterY=${bodyCenterY.toFixed(1)}`,
    );
  }

  const stage = page.getByTestId('energy-stage');
  const stageBox = await stage.boundingBox();
  if (stageBox && Math.abs(stageBox.height - contentBox.height) > 8) {
    errors.push(
      `energy stage should span body content height: stageH=${stageBox.height} contentH=${contentBox.height}`,
    );
  }

  const expectedContentW = bodyBox.width - BODY_PAD;
  const expectedContentH = bodyBox.height - BODY_PAD * 2;
  if (Math.abs(contentBox.width - expectedContentW) > 8) {
    errors.push(
      `body-content width expected ~${expectedContentW}, got ${contentBox.width}`,
    );
  }
  if (Math.abs(contentBox.height - expectedContentH) > 8) {
    errors.push(
      `body-content height expected ~${expectedContentH}, got ${contentBox.height}`,
    );
  }

  const plus = page.getByTestId('energy-plus');
  const plusBox = await plus.boundingBox();
  const contentRight = contentBox.x + contentBox.width;
  if (!plusBox || plusBox.x + plusBox.width > VW - 4) {
    errors.push('energy-plus clipped on the right');
  }
  if (plusBox && plusBox.x + plusBox.width > contentRight + 1) {
    errors.push('energy-plus outside body content padding');
  }

  await settingsBtn.click({ timeout: 10_000 });
  const modalOpen =
    (await page.getByText('Counter page settings', { exact: true }).count()) > 0 ||
    (await page.getByText('計數頁設定', { exact: true }).count()) > 0;
  if (!modalOpen) {
    errors.push('energy-settings click did not open settings modal');
  }
}

await browser.close();

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log('layout check passed at 874x402');
