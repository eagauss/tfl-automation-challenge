import { Given, When, Then, Before, After, setDefaultTimeout } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { JourneyPlannerPage } from '../pages/JourneyPlannerPage';
import { BrowserManager } from '../utils/BrowserManager';

setDefaultTimeout(60000);

let journeyPlannerPage: JourneyPlannerPage;
const browserManager = BrowserManager.getInstance();

Before('@web', async function () {
  const page = await browserManager.getPage();
  journeyPlannerPage = new JourneyPlannerPage(page);
});

After('@web', async function () {
  await browserManager.takeScreenshot('test-end');
  await browserManager.close();
});

Given('I am on the TfL Journey Planner page', async function () {
  await journeyPlannerPage.goto();
});

When('I enter {string} in the From field', async function (location: string) {
  await journeyPlannerPage.enterFromLocation(location);
});

When('I select the first autocomplete suggestion for From', async function () {
  await journeyPlannerPage.selectAutocompleteForFrom();
});

When('I enter {string} in the To field', async function (location: string) {
  await journeyPlannerPage.enterToLocation(location);
});

When('I select the first autocomplete suggestion for To', async function () {
  await journeyPlannerPage.selectAutocompleteForTo();
});

When('I click the Plan my journey button', async function () {
  await journeyPlannerPage.clickPlanJourney();
});

When('I plan a journey from {string} to {string}', async function (from: string, to: string) {
  await journeyPlannerPage.planJourney(from, to);
});

When('I click on Edit preferences', async function () {
  await journeyPlannerPage.clickEditPreferences();
});

When('I select routes with least walking', async function () {
  await journeyPlannerPage.selectLeastWalking();
});

When('I click Update journey', async function () {
  await journeyPlannerPage.clickUpdateJourney();
});

When('I click on View details', async function () {
  await journeyPlannerPage.clickViewDetails();
});

When('I leave the From field empty', async function () {
  // Field is already empty, no action needed
});

When('I leave the To field empty', async function () {
  // Field is already empty, no action needed
});

Then('I should see journey results', async function () {
  const isVisible = await journeyPlannerPage.isJourneyResultsVisible();
  expect(isVisible).toBeTruthy();
});

Then('I should see walking time displayed', async function () {
  const walkingTime = await journeyPlannerPage.getWalkingTime();
  expect(walkingTime).toBeTruthy();
  expect(walkingTime.length).toBeGreaterThan(0);
});

Then('I should see cycling time displayed', async function () {
  const cyclingTime = await journeyPlannerPage.getCyclingTime();
  expect(cyclingTime).toBeTruthy();
  expect(cyclingTime.length).toBeGreaterThan(0);
});

Then('I should see updated journey results', async function () {
  const isVisible = await journeyPlannerPage.isJourneyResultsVisible();
  expect(isVisible).toBeTruthy();
});

Then('the journey time should be displayed', async function () {
  const journeyTime = await journeyPlannerPage.getJourneyTime();
  expect(journeyTime).toBeTruthy();
});

Then('I should see complete access information for {string}', async function (station: string) {
  const accessInfo = await journeyPlannerPage.getAccessInformation();
  expect(accessInfo).toBeTruthy();
  expect(accessInfo.length).toBeGreaterThan(0);
  console.log(`Access information for ${station}: ${accessInfo.substring(0, 200)}...`);
});

Then('I should see an error message for invalid locations', async function () {
  const isVisible = await journeyPlannerPage.isErrorMessageVisible();
  expect(isVisible).toBeTruthy();
});

Then('I should see validation messages for required fields', async function () {
  const isVisible = await journeyPlannerPage.isValidationMessageVisible();
  expect(isVisible).toBeTruthy();
});
