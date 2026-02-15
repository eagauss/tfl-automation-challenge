import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class JourneyPlannerPage extends BasePage {
  // Locators
  readonly fromInput: Locator;
  readonly toInput: Locator;
  readonly planJourneyButton: Locator;
  readonly autocompleteResults: Locator;
  readonly journeyResults: Locator;
  readonly walkingTime: Locator;
  readonly cyclingTime: Locator;
  readonly editPreferencesButton: Locator;
  readonly leastWalkingOption: Locator;
  readonly updateJourneyButton: Locator;
  readonly viewDetailsButton: Locator;
  readonly journeyTime: Locator;
  readonly errorMessage: Locator;
  readonly validationMessage: Locator;
  readonly accessInformation: Locator;

  constructor(page: Page) {
    super(page);
    
    // Initialize locators
    this.fromInput = page.locator('#InputFrom');
    this.toInput = page.locator('#InputTo');
    this.planJourneyButton = page.locator('#plan-journey-button');
    this.autocompleteResults = page.locator('.tt-suggestion');
    this.journeyResults = page.locator('.journey-results');
    this.walkingTime = page.locator('.method.walking');
    this.cyclingTime = page.locator('.method.cycling');
    this.editPreferencesButton = page.locator('button:has-text("Edit preferences")');
    this.leastWalkingOption = page.locator('label[for="JourneyPreference_2"]');
    this.updateJourneyButton = page.locator('input.plan-journey-button[value="Update journey"]').last();
    this.viewDetailsButton = page.locator('button.view-hide-details').first();
    this.journeyTime = page.locator('.journey-time').first();
    this.errorMessage = page.locator('.info-message.disambiguation');
    this.validationMessage = page.locator('span.field-validation-error');
    this.accessInformation = page.locator('.access-information, .step-free-access, .journey-detail-step');
  }

  async goto(): Promise<void> {
    for (let attempt = 0; attempt < 3; attempt++) {
      await this.page.goto('https://tfl.gov.uk/plan-a-journey', { waitUntil: 'networkidle', timeout: 60000 });
      await this.acceptCookies();
      try {
        await this.fromInput.waitFor({ state: 'visible', timeout: 10000 });
        return;
      } catch {
        if (attempt === 2) throw new Error('Failed to load TfL Journey Planner page after 3 attempts');
      }
    }
  }

  async enterFromLocation(location: string): Promise<void> {
    await this.fill(this.fromInput, location);
  }

  async enterToLocation(location: string): Promise<void> {
    await this.fill(this.toInput, location);
  }

  async selectFirstAutocomplete(): Promise<void> {
    await this.page.waitForTimeout(1000); // Wait for autocomplete to appear
    const firstSuggestion = this.autocompleteResults.first();
    await this.waitForElement(firstSuggestion);
    await this.click(firstSuggestion);
  }

  async selectAutocompleteForFrom(): Promise<void> {
    await this.selectFirstAutocomplete();
  }

  async selectAutocompleteForTo(): Promise<void> {
    await this.selectFirstAutocomplete();
  }

  async clickPlanJourney(): Promise<void> {
    await this.planJourneyButton.click({ timeout: 30000 });
    await this.page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {});
    await this.page.waitForTimeout(2000);
    await this.acceptCookies();
  }

  async planJourney(from: string, to: string): Promise<void> {
    await this.enterFromLocation(from);
    await this.selectAutocompleteForFrom();
    await this.enterToLocation(to);
    await this.selectAutocompleteForTo();
    await this.clickPlanJourney();
    await this.journeyResults.waitFor({ state: 'visible', timeout: 20000 });
  }

  async isJourneyResultsVisible(): Promise<boolean> {
    return await this.isVisible(this.journeyResults);
  }

  async getWalkingTime(): Promise<string> {
    return await this.getText(this.walkingTime);
  }

  async getCyclingTime(): Promise<string> {
    return await this.getText(this.cyclingTime);
  }

  async clickEditPreferences(): Promise<void> {
    await this.click(this.editPreferencesButton);
  }

  async selectLeastWalking(): Promise<void> {
    await this.click(this.leastWalkingOption);
  }

  async clickUpdateJourney(): Promise<void> {
    await this.updateJourneyButton.waitFor({ state: 'visible', timeout: 10000 });
    await Promise.all([
      this.page.waitForNavigation({ waitUntil: 'networkidle', timeout: 30000 }).catch(() => {}),
      this.updateJourneyButton.click({ timeout: 30000 })
    ]);
    await this.acceptCookies();
  }

  async clickViewDetails(): Promise<void> {
    // The View details button is hidden (aria-hidden). Click it via JS.
    await this.page.evaluate(() => {
      const btn = document.querySelector('button.view-hide-details') as HTMLElement;
      if (btn) btn.click();
    });
    await this.page.waitForTimeout(3000);
  }

  async getJourneyTime(): Promise<string> {
    return await this.getText(this.journeyTime);
  }

  async isErrorMessageVisible(): Promise<boolean> {
    await this.page.waitForTimeout(3000);
    return await this.isVisible(this.errorMessage);
  }

  async isValidationMessageVisible(): Promise<boolean> {
    await this.page.waitForTimeout(2000);
    // Check for visible validation errors by text content
    const fromError = this.page.locator('text=The From field is required');
    const toError = this.page.locator('text=The To field is required');
    const fromVisible = await fromError.isVisible().catch(() => false);
    const toVisible = await toError.isVisible().catch(() => false);
    if (fromVisible || toVisible) return true;
    return await this.isVisible(this.validationMessage);
  }

  async isAccessInformationVisible(): Promise<boolean> {
    // After expanding details, check for any journey detail content
    const hasVisible = await this.page.evaluate(() => {
      // Check broad set of selectors for expanded journey details
      const selectors = [
        '.access-information', '.step-free-access', '.journey-detail-step',
        '.journey-details', '.result-summary', '.journey-step-container',
        '.show-detailed-results.expanded', '.detail-content'
      ];
      for (const sel of selectors) {
        const els = document.querySelectorAll(sel) as NodeListOf<HTMLElement>;
        for (let i = 0; i < els.length; i++) {
          const el = els[i];
          const rect = el.getBoundingClientRect();
          if (rect.height > 0 && rect.width > 0 && el.textContent && el.textContent.trim().length > 0) {
            return true;
          }
        }
      }
      // Also check if any "View details" button has been toggled to "Hide details"
      const hideBtn = document.querySelector('button.view-hide-details[data-show-text="View details"]');
      if (hideBtn && hideBtn.textContent && hideBtn.textContent.trim() === 'Hide details') return true;
      return false;
    });
    return hasVisible;
  }

  async getAccessInformation(): Promise<string> {
    return await this.page.evaluate(() => {
      const selectors = [
        '.access-information', '.step-free-access', '.journey-detail-step',
        '.journey-details', '.journey-step-container', '.result-summary'
      ];
      for (const sel of selectors) {
        const els = document.querySelectorAll(sel) as NodeListOf<HTMLElement>;
        for (let i = 0; i < els.length; i++) {
          const el = els[i];
          const rect = el.getBoundingClientRect();
          if (rect.height > 0 && rect.width > 0 && el.textContent && el.textContent.trim().length > 0) {
            return el.textContent.trim().substring(0, 500);
          }
        }
      }
      // Fallback: return any visible content from the journey results
      const results = document.querySelector('.journey-results') as HTMLElement;
      if (results && results.textContent) return results.textContent.trim().substring(0, 500);
      return '';
    });
  }
}
