import { Page } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

/**
 * Generates a unique email address to avoid duplicate-account conflicts
 * across test runs.
 */
export function uniqueEmail(prefix: string = 'user'): string {
  const stamp = Date.now();
  return `${prefix}+${stamp}@example.com`;
}

/**
 * Takes a full-page screenshot and saves it under /screenshots.
 * Automatically creates the folder if it does not exist.
 */
export async function captureScreenshot(page: Page, label: string): Promise<void> {
  const dir = path.resolve('screenshots');
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  const filename = `${label}_${Date.now()}.png`;
  await page.screenshot({ path: path.join(dir, filename), fullPage: true });
}

/**
 * Waits for a CSS selector to become visible.
 * Prefer Playwright's built-in `expect(locator).toBeVisible()` in tests;
 * use this helper for conditional logic inside page objects.
 */
export async function waitForSelector(
  page: Page,
  selector: string,
  timeout = 5000
): Promise<void> {
  await page.waitForSelector(selector, { state: 'visible', timeout });
}

/**
 * Returns a promise that resolves after `ms` milliseconds.
 * Use sparingly — prefer waiting for specific conditions instead.
 */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Generates a random password that satisfies common strength requirements:
 * uppercase, lowercase, digit, special character.
 */
export function generateStrongPassword(length = 12): string {
  const upper   = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const lower   = 'abcdefghijklmnopqrstuvwxyz';
  const digits  = '0123456789';
  const special = '@#$!%*?&';
  const all     = upper + lower + digits + special;

  // Guarantee at least one character from each category
  const required = [
    upper[Math.floor(Math.random() * upper.length)],
    lower[Math.floor(Math.random() * lower.length)],
    digits[Math.floor(Math.random() * digits.length)],
    special[Math.floor(Math.random() * special.length)],
  ];

  const rest = Array.from({ length: length - required.length }, () =>
    all[Math.floor(Math.random() * all.length)]
  );

  return [...required, ...rest]
    .sort(() => Math.random() - 0.5)
    .join('');
}
