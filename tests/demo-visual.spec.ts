import { expect, test, type Page } from '@playwright/test';

test('static Vercel demo renders a nonblank SMNTC canvas', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Semantic Surface Demo' })).toBeVisible();
  await expect(page.locator('#scene')).toBeVisible();
  await expectCanvasPixels(page, '#scene');
});

test('basic example exercises the built package canvas', async ({ page }) => {
  await page.goto('http://127.0.0.1:4174/examples/basic/index.html');
  await expect(page.getByRole('heading', { name: 'Topographic motion' })).toBeVisible();
  await expectCanvasPixels(page, '#scene');
});

async function expectCanvasPixels(page: Page, selector: string): Promise<void> {
  await page.waitForFunction((canvasSelector) => {
    const canvas = document.querySelector<HTMLCanvasElement>(canvasSelector);
    if (!canvas || canvas.width < 8 || canvas.height < 8) {
      return false;
    }

    const sample = document.createElement('canvas');
    sample.width = 32;
    sample.height = 32;
    const context = sample.getContext('2d');
    if (!context) {
      return false;
    }

    context.drawImage(canvas, 0, 0, sample.width, sample.height);
    const pixels = context.getImageData(0, 0, sample.width, sample.height).data;
    let lit = 0;
    for (let i = 0; i < pixels.length; i += 4) {
      if ((pixels[i] ?? 0) + (pixels[i + 1] ?? 0) + (pixels[i + 2] ?? 0) > 20) {
        lit += 1;
      }
    }
    return lit > 16;
  }, selector);
}
