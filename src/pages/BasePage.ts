import { Page, Locator } from '@playwright/test';

export class BasePage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async waitForElement(locator: Locator, timeout: number = 10000): Promise<void> {
    await locator.waitFor({ state: 'visible', timeout });
  }

  async click(locator: Locator): Promise<void> {
    await this.waitForElement(locator);
    await locator.click();
  }

  async fill(locator: Locator, text: string): Promise<void> {
    await this.waitForElement(locator);
    await locator.fill(text);
  }

  async getText(locator: Locator): Promise<string> {
    await this.waitForElement(locator);
    return await locator.textContent() || '';
  }

  async isVisible(locator: Locator): Promise<boolean> {
    try {
      await locator.waitFor({ state: 'visible', timeout: 5000 });
      return true;
    } catch {
      return false;
    }
  }

  async acceptCookies(): Promise<void> {
    try {
      const cookieButton = this.page.locator('#CybotCookiebotDialogBodyLevelButtonLevelOptinAllowAll');
      await cookieButton.waitFor({ state: 'visible', timeout: 15000 });
      await cookieButton.click();
      // Wait for cookie overlay to disappear
      await this.page.locator('#cb-cookieoverlay').waitFor({ state: 'hidden', timeout: 10000 }).catch(() => {});
      await this.page.waitForTimeout(1000);
    } catch {
      // Cookie banner might not appear or timed out — remove overlay directly
    }
    // Always ensure the overlay is removed
    await this.page.evaluate(() => {
      const overlay = document.getElementById('cb-cookieoverlay');
      if (overlay) overlay.remove();
      const banner = document.getElementById('cb-cookiebanner');
      if (banner) banner.remove();
    }).catch(() => {});
  }
}
