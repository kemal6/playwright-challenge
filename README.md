# Test Automation Solution — Playwright + TypeScript

End-to-end test suite for the [QA Assessment registration form](https://qa-assessment.pages.dev/), built with **Playwright**, **TypeScript**, and the **Page Object Model** pattern.

---

## 📁 Project structure

```
Test_Automation_Solution/
├── .github/
│   └── workflows/
│       └── playwright.yml      # CI/CD pipeline (GitHub Actions)
├── tests/
│   └── registration.spec.ts    # Test cases TC_001 → TC_009
├── pages/
│   └── RegistrationPage.ts     # Page Object Model
├── fixtures/
│   └── testData.json           # Centralised test data
├── utils/
│   └── helpers.ts              # Shared utility functions
├── playwright.config.ts        # Playwright configuration
└── README.md
```

---

## ⚙️ Installation

```bash
# 1 — Clone the repo
git clone https://github.com/<your-username>/Test_Automation_Solution.git
cd Test_Automation_Solution

# 2 — Install Node dependencies
npm install

# 3 — Install Playwright browsers
npx playwright install
```

---

## ▶️ Running the tests

```bash
# Run all tests (headless, all browsers)
npx playwright test

# Run on a single browser
npx playwright test --project=Chromium

# Run a specific test file
npx playwright test tests/registration.spec.ts

# Run in headed mode (watch the browser)
npx playwright test --headed

# Debug mode (step through with DevTools)
npx playwright test --debug
```

---

## 📊 Viewing the HTML report

```bash
npx playwright show-report
```

The report opens in your browser and shows passed/failed tests, traces, screenshots and videos captured on failure.

---

## 🧪 Test cases covered

| ID | Scenario | Expected result |
|----|----------|----------------|
| TC_001 | Valid registration | Success banner visible |
| TC_002 | All fields empty | Required-field errors shown |
| TC_003 | Weak password `A1!` | **BUG** — form accepts it |
| TC_004 | Invalid email format | Email error visible |
| TC_005 | Passwords do not match | Confirmation error visible |
| TC_006 | Non-alphabetic first name | First-name error visible |
| TC_007 | Already registered email | Duplicate email error visible |
| TC_008 | Email with whitespace | Form trims and accepts it |
| TC_009 | First name > 255 chars | Error or graceful truncation |

---

## 🔁 CI/CD

Tests run automatically on every push and pull request to `main` via GitHub Actions (`.github/workflows/playwright.yml`).

The HTML report is uploaded as a workflow artifact and kept for **14 days**.

---

## 🐛 Known issues

| Ref | Description | Severity |
|-----|-------------|----------|
| TC_003 | Password strength policy is not enforced — passwords as short as `A1!` are accepted | High |

---

## 🛠️ Tech stack

- [Playwright](https://playwright.dev/) — browser automation
- [TypeScript](https://www.typescriptlang.org/) — type safety
- [GitHub Actions](https://docs.github.com/en/actions) — CI/CD
