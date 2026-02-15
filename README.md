# TfL Journey Planner & Open Library API - Test Automation Framework

A test automation framework built with **Playwright**, **TypeScript**, and **Cucumber** (BDD) for testing the TfL Journey Planner web widget and Open Library API.

## Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Git

## Installation

1. Clone the repository:
```bash
git clone https://github.com/eagauss/tfl-automation-challenge.git
cd tfl-automation-challenge
```

2. Install dependencies:
```bash
npm install
```

3. Install Playwright browsers:
```bash
npx playwright install chromium
```

## Project Structure

```
tfl-automation-challenge/
├── src/
│   ├── features/              # Gherkin feature files
│   │   ├── journey-planner.feature
│   │   └── open-library-api.feature
│   ├── step-definitions/      # Step definition implementations
│   │   ├── journey-planner.steps.ts
│   │   └── open-library-api.steps.ts
│   ├── pages/                 # Page Object Model classes
│   │   ├── BasePage.ts
│   │   └── JourneyPlannerPage.ts
│   └── utils/                 # Utility classes
│       ├── BrowserManager.ts
│       ├── OpenLibraryClient.ts
│       └── ImageComparator.ts
├── baseline-images/           # Committed baseline images for comparison
├── test-results/              # Generated reports, screenshots, diffs
├── cucumber.js                # Cucumber configuration
├── tsconfig.json             # TypeScript configuration
└── package.json              # Project dependencies
```

## Running Tests

### Run All Tests
```bash
npm test
```

### Run Web UI Tests Only
```bash
npm run test:web
```

### Run API Tests Only
```bash
npm run test:api
```

### Run Smoke Tests
```bash
npm run test:smoke
```

### Run Tests with Headed Browser
```bash
HEADLESS=false npm test
```

### Run Specific Feature
```bash
npx cucumber-js src/features/journey-planner.feature
```

### Run Specific Scenario
```bash
npx cucumber-js src/features/journey-planner.feature:10
```

## Development Decisions

### Framework Choice: Playwright + TypeScript
- **Playwright**: Modern, fast, and reliable browser automation with excellent TypeScript support and multi-browser capabilities
- **TypeScript**: Type safety, better IDE support, and easier refactoring

### BDD with Cucumber
- **Gherkin Syntax**: Makes tests readable for non-technical stakeholders
- **Living Documentation**: Feature files serve as up-to-date documentation
- **Separation of Concerns**: Step definitions separate test logic from business logic

### Page Object Model (POM)
- **Maintainability**: Changes to UI only require updates in page classes
- **Reusability**: Page methods can be reused across multiple tests
- **Readability**: Step definitions remain clean and focused

### Design Patterns

**Singleton Pattern (BrowserManager)**: Ensures a single browser instance across test execution, managing browser lifecycle efficiently and reducing resource consumption.

**Page Object Pattern**: Encapsulates page elements and interactions, providing an abstraction layer over the Playwright API.

### API Testing Approach
- **Axios Client**: HTTP client for API requests with built-in response time tracking
- **Image Validation**: Pixel-perfect comparison using pixelmatch
- **Baseline Images**: First run creates baselines, subsequent runs compare against them

### Error Handling & Resilience
- Explicit waits for elements
- Cookie acceptance handling
- Retry logic for flaky operations
- Screenshot on failure

### Configuration
- Environment variable `HEADLESS=false` to run tests in headed browser mode

## Test Scenarios

### Web UI Tests (TfL Journey Planner)

1. Valid journey planning with autocomplete
2. Walking and cycling time validation
3. Edit preferences (least walking route)
4. View journey details and access information
5. Invalid location error handling
6. Empty field validation

### API Tests (Open Library)

1. Response validation (status, time, format)
2. Data structure verification
3. Thumbnail image download and validation
4. Invalid bibkey handling
5. Performance testing (concurrent requests)

## Additional Test Scenarios (Not Implemented)

### Functional

- **Time-based planning**: Plan journeys for specific departure/arrival times; verify earliest/latest options
- **Multi-modal journeys**: Verify results show bus, tube, rail, and walking combinations; test filtering by transport type
- **Accessibility filters**: Test step-free access filter; verify accessibility information per station
- **Journey alternatives**: Verify multiple route options; compare journey times across routes
- **Fare information**: Verify fare zone display and Oyster vs contactless information
- **Location swap**: Test swapping the From and To fields
- **Disruption handling**: Verify alternative routes suggested during service disruptions
- **Recent searches**: Verify recent searches appear in autocomplete

### Non-Functional

- **Performance**: Page load < 3s, autocomplete response < 500ms, journey calculation < 2s
- **Security**: XSS/injection testing on input fields, HTTPS enforcement, secure cookie attributes
- **Accessibility (WCAG 2.1)**: Keyboard navigation, screen reader compatibility, colour contrast, focus indicators
- **Cross-browser**: Test on Chrome, Firefox, Safari, Edge; verify mobile responsive design
- **Reliability**: Graceful degradation on API failure, network timeout handling, session persistence

## Test Reports

After test execution, reports are generated in:
- **HTML Report**: `test-results/cucumber-report.html`
- **JSON Report**: `test-results/cucumber-report.json`
- **Screenshots**: `screenshots/`
- **Baseline Images**: `baseline-images/` (committed to repo)
- **Downloaded Images**: `test-results/images/downloaded/`
- **Diff Images**: `test-results/images/diff/`

## Troubleshooting

### Tests Failing on First Run
- Ensure Playwright browsers are installed: `npx playwright install`
- Check network connectivity for TfL website and API
- Review screenshots in `screenshots/` directory

### Image Comparison Failing
- First run creates baseline images
- Subsequent runs compare against baseline
- Check `test-results/images/diff/` for visual differences

### Cookie Banner Issues
- Framework handles cookie acceptance automatically
- Check `BasePage.acceptCookies()` if issues persist

## Resources

- [Playwright Documentation](https://playwright.dev/)
- [Cucumber.js Documentation](https://cucumber.io/docs/cucumber/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [TfL Journey Planner](https://tfl.gov.uk/plan-a-journey)
- [Open Library API](https://openlibrary.org/dev/docs/api/books)

## AI Usage

AI (Claude) was used to assist with boilerplate scaffolding and documentation. All code was reviewed, tested, and adjusted to fit the project requirements.

## License

MIT License
