import { Given, When, Then, setDefaultTimeout } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { OpenLibraryClient, BookData } from '../utils/OpenLibraryClient';
import { ImageComparator } from '../utils/ImageComparator';
import { AxiosResponse } from 'axios';

setDefaultTimeout(60000);

let apiClient: OpenLibraryClient;
let imageComparator: ImageComparator;
let lastResponse: AxiosResponse<BookData>;
let concurrentResponses: AxiosResponse<BookData>[] = [];
let responseTimes: number[] = [];
let downloadedImages: string[] = [];

Given('the Open Library API is available', async function () {
  apiClient = new OpenLibraryClient();
  imageComparator = new ImageComparator();
});

When('I send a GET request to the books endpoint with bibkeys {string}', async function (bibkeys: string) {
  lastResponse = await apiClient.getBooks(bibkeys);
});

When('I send {int} concurrent GET requests to the books endpoint', async function (count: number) {
  responseTimes = [];
  concurrentResponses = [];

  const timedRequests = Array.from({ length: count }, async () => {
    const start = Date.now();
    const response = await apiClient.getBooks('ISBN:0201558025,LCCN:93005405');
    return { response, time: Date.now() - start };
  });

  const results = await Promise.all(timedRequests);
  concurrentResponses = results.map(r => r.response);
  responseTimes = results.map(r => r.time);
});

When('I download all thumbnail images', async function () {
  downloadedImages = await apiClient.downloadAllThumbnails(lastResponse.data);
});

Then('the response status code should be {int}', async function (expectedStatus: number) {
  expect(lastResponse.status).toBe(expectedStatus);
});

Then('the response time should be less than {int} ms', async function (maxTime: number) {
  const responseTime = apiClient.getResponseTime();
  expect(responseTime).toBeLessThan(maxTime);
  console.log(`Response time: ${responseTime}ms`);
});

Then('the response should contain {int} results', async function (expectedCount: number) {
  const resultCount = apiClient.getResultCount(lastResponse.data);
  expect(resultCount).toBe(expectedCount);
});

Then('the response format should be JSON', async function () {
  expect(lastResponse.headers['content-type']).toContain('application/json');
  expect(typeof lastResponse.data).toBe('object');
});

Then('each result should have required fields', async function () {
  const data = lastResponse.data;
  
  for (const [key, book] of Object.entries(data)) {
    expect(apiClient.hasRequiredFields(book)).toBeTruthy();
    console.log(`Verified required fields for ${key}`);
  }
});

Then('each result should have a valid thumbnail URL', async function () {
  const data = lastResponse.data;
  
  for (const [key, book] of Object.entries(data)) {
    if (apiClient.hasThumbnail(book)) {
      expect(book.thumbnail_url).toContain('http');
      console.log(`Verified thumbnail URL for ${key}: ${book.thumbnail_url}`);
    }
  }
});

Then('the book data should match expected values', async function () {
  const data = lastResponse.data;
  
  // Verify specific books exist
  expect('ISBN:0201558025' in data || 'ISBN:1583762027' in data || 'LCCN:93005405' in data).toBeTruthy();
  
  for (const [key, book] of Object.entries(data)) {
    expect(book.bib_key).toBeTruthy();
    expect(book.info_url).toContain('openlibrary.org');
    console.log(`Verified data for ${key}`);
  }
});

Then('the downloaded images should be valid PNG or JPEG files', async function () {
  expect(downloadedImages.length).toBeGreaterThan(0);
  
  downloadedImages.forEach(filename => {
    const isValid = imageComparator.isValidImageFile(
      `test-results/images/downloaded/${filename}`
    );
    expect(isValid).toBeTruthy();
    console.log(`Verified image file: ${filename}`);
  });
});

Then('the images should match the stored baseline images', async function () {
  const results: boolean[] = [];
  
  for (const filename of downloadedImages) {
    const matches = await imageComparator.compareImages(filename);
    results.push(matches);
    console.log(`Image comparison for ${filename}: ${matches ? 'MATCH' : 'MISMATCH'}`);
  }
  
  // All images should match (or baseline should be created)
  const allMatch = results.every(result => result === true);
  expect(allMatch).toBeTruthy();
});

Then('all responses should be successful', async function () {
  expect(concurrentResponses.length).toBeGreaterThan(0);
  for (const response of concurrentResponses) {
    expect(response.status).toBe(200);
  }
  console.log(`All ${concurrentResponses.length} requests returned 200`);
});

Then('the average response time should be less than {int} ms', async function (maxAvgTime: number) {
  const avgResponseTime = responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length;
  expect(avgResponseTime).toBeLessThan(maxAvgTime);
  console.log(`Average response time: ${avgResponseTime.toFixed(2)}ms`);
});
