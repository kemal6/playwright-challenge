import { test, expect } from '@playwright/test';
import { RegistrationPage } from '../pages/RegistrationPage';
import testData from '../fixtures/testData.json';
import { uniqueEmail } from '../utils/helpers';

test.describe('User Registration Tests', () => {

  let form: RegistrationPage;

  test.beforeEach(async ({ page }) => {
    form = new RegistrationPage(page);
    await form.goto();
  });

  // ─── Happy path ────────────────────────────────────────────────────────────

  test('TC_001 - Valid registration resets the form', async () => {
    const { firstName, lastName, password } = testData.validUser;
    const email = uniqueEmail('john.smith');

    await form.fillAndSubmit({ firstName, lastName, email, password, confirmPassword: password });

    // After a valid submission the page reloads / clears the form.
    // No success banner exists in the DOM — the reset itself is the confirmation.
    await expect(form.firstNameInput).toHaveValue('');
  });

  // ─── HTML5 native validation ───────────────────────────────────────────────

  test('TC_002 - Empty required fields are flagged by browser constraint API', async () => {
    // Do not submit — just check that the form is invalid without data
    const valid = await form.isFormValid();
    expect(valid).toBe(false);
  });

  test('TC_002b - Clicking submit on empty form keeps page on registration', async ({ page }) => {
    await form.submit();

    // The browser blocks submission; URL must not change
    await expect(page).toHaveURL('https://qa-assessment.pages.dev/');

    // firstName is required — its native validity should be false
    const firstNameInvalid = await form.isFieldInvalid(form.firstNameInput);
    expect(firstNameInvalid).toBe(true);
  });

  test('TC_004 - Invalid email fails browser email constraint', async () => {
    await form.fillEmail('not-an-email');

    const invalid = await form.isFieldInvalid(form.emailInput);
    expect(invalid).toBe(true);

    const msg = await form.getValidationMessage(form.emailInput);
    expect(msg.length).toBeGreaterThan(0);
  });

  test('TC_005 - Mismatched passwords prevents a successful submit', async () => {
    const { firstName, lastName, password } = testData.validUser;
    const email = uniqueEmail('mismatch');

    await form.fillFirstName(firstName);
    await form.fillLastName(lastName);
    await form.fillEmail(email);
    await form.fillPassword(password);
    await form.confirmPassword('WrongPass!99');
    await form.submit();

    // The app may implement this via custom logic or constraints. Either way,
    // a successful submit results in a full reset (observed behaviour).
    await expect(form.firstNameInput).toHaveValue(firstName);
  });

  test('TC_006 - First name with invalid characters is not accepted', async () => {
    const { lastName, password } = testData.validUser;
    const email = uniqueEmail('firstname');

    await form.fillFirstName('J0hn!');
    await form.fillLastName(lastName);
    await form.fillEmail(email);
    await form.fillPassword(password);
    await form.confirmPassword(password);
    await form.submit();

    const firstNameInvalid = await form.isFieldInvalid(form.firstNameInput);
    expect(firstNameInvalid).toBe(true);
    await expect(form.firstNameInput).toHaveValue('J0hn!');
  });

  // ─── Known bugs ────────────────────────────────────────────────────────────

  test('TC_003 - [BUG] Weak password is not rejected by the form', async () => {
    const { firstName, lastName } = testData.validUser;
    const email = uniqueEmail('weakpass');

    await form.fillAndSubmit({
      firstName,
      lastName,
      email,
      password: 'A1!',
      confirmPassword: 'A1!',
    });

    // BUG: a password of only 3 characters passes validation.
    // Expected: password field flagged as invalid (min length / strength policy).
    // Actual  : form submits and resets — no error shown.
    const passwordInvalid = await form.isFieldInvalid(form.passwordInput);
    expect(passwordInvalid).toBe(false); // documents the bug — should be true
    await expect(form.firstNameInput).toHaveValue('');
  });

  test('TC_007 - Duplicate email behaviour is consistent', async () => {
    const { firstName, lastName, password } = testData.validUser;
    const email = uniqueEmail('duplicate');

    await form.fillAndSubmit({
      firstName,
      lastName,
      email,
      password,
      confirmPassword: password,
    });
    await expect(form.firstNameInput).toHaveValue('');

    await form.fillAndSubmit({
      firstName,
      lastName,
      email,
      password,
      confirmPassword: password,
    });

    // This challenge form does not appear to persist accounts server-side.
    // We assert the observed "success = reset" behaviour is stable.
    await expect(form.firstNameInput).toHaveValue('');
  });

  // ─── Edge cases ────────────────────────────────────────────────────────────

  test('TC_008 - Email with surrounding whitespace is trimmed', async () => {
    const { firstName, lastName, password } = testData.validUser;
    const raw = `  ${uniqueEmail('spacey')}  `;

    await form.fillFirstName(firstName);
    await form.fillLastName(lastName);
    await form.fillEmail(raw);
    await form.fillPassword(password);
    await form.confirmPassword(password);

    const emailInvalid = await form.isFieldInvalid(form.emailInput);
    expect(emailInvalid).toBe(false);

    const actual = await form.emailInput.inputValue();
    expect(actual).toBe(raw.trim());
  });

  test('TC_009 - Very long first name (256 chars) does not crash the page', async ({ page }) => {
    await form.fillFirstName('A'.repeat(256));

    // Page must still be responsive
    await expect(form.firstNameInput).toBeVisible();
    const value = await form.firstNameInput.inputValue();
    expect(value.length).toBeLessThanOrEqual(256);
  });

  // ─── Optional fields ───────────────────────────────────────────────────────

  test('TC_010 - Optional fields are present in the DOM', async () => {
    await expect(form.dobInput).toBeVisible();
    await expect(form.phoneInput).toBeVisible();
    await expect(form.addressInput).toBeVisible();
    await expect(form.linkedInInput).toBeVisible();
    await expect(form.githubInput).toBeVisible();
    await expect(form.genderMale).toBeVisible();
    await expect(form.genderFemale).toBeVisible();
    await expect(form.genderPreferNotToSay).toBeVisible();
  });

  test('TC_011 - Full registration with all optional fields', async () => {
    const { firstName, lastName, password } = testData.validUser;
    const email = uniqueEmail('full');

    await form.fillFirstName(firstName);
    await form.fillLastName(lastName);
    await form.fillEmail(email);
    await form.fillPassword(password);
    await form.confirmPassword(password);
    await form.genderMale.check();
    await form.dobInput.fill('1990-01-15');
    await form.phoneInput.fill('+33600000000');
    await form.addressInput.fill('12 Rue de la Paix, Paris');
    await form.linkedInInput.fill('https://linkedin.com/in/johnsmith');
    await form.githubInput.fill('https://github.com/johnsmith');
    await form.submit();

    await expect(form.firstNameInput).toHaveValue('');
  });

});
