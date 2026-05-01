import { Page, Locator } from '@playwright/test';

export class RegistrationPage {
  constructor(private readonly page: Page) {
    // IDs confirmed via live DOM inspection on qa-assessment.pages.dev
    this.firstNameInput = page.locator('#firstName');
    this.lastNameInput = page.locator('#lastName');
    this.emailInput = page.locator('#email');
    this.passwordInput = page.locator('#password');
    this.confirmPasswordInput = page.locator('#confirmPassword');

    // The submit element is <input type="submit">, not <button>
    this.submitBtn = page.locator('input[type="submit"]');

    this.genderMale = page.locator('#male');
    this.genderFemale = page.locator('#female');
    this.genderPreferNotToSay = page.locator('#preferNotToSay');
    this.dobInput = page.locator('#dob');
    this.phoneInput = page.locator('#phone');
    this.addressInput = page.locator('#address');
    this.linkedInInput = page.locator('#linkedIn');
    this.githubInput = page.locator('#github');

    this.form = page.locator('form');
  }

  // ── Required fields ───────────────────────────────────────────────────────
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly confirmPasswordInput: Locator;
  readonly submitBtn: Locator;
  readonly form: Locator;

  // ── Optional fields ───────────────────────────────────────────────────────
  readonly genderMale: Locator;
  readonly genderFemale: Locator;
  readonly genderPreferNotToSay: Locator;
  readonly dobInput: Locator;
  readonly phoneInput: Locator;
  readonly addressInput: Locator;
  readonly linkedInInput: Locator;
  readonly githubInput: Locator;

  async goto() {
    await this.page.goto('/');
  }

  async fillFirstName(name: string) {
    await this.firstNameInput.fill(name);
  }

  async fillLastName(name: string) {
    await this.lastNameInput.fill(name);
  }

  async fillEmail(email: string) {
    await this.emailInput.fill(email);
  }

  async fillPassword(password: string) {
    await this.passwordInput.fill(password);
  }

  async confirmPassword(password: string) {
    await this.confirmPasswordInput.fill(password);
  }

  async submit() {
    await this.submitBtn.click();
  }

  /**
   * Checks whether a specific field fails HTML5 native validation.
   * The form uses built-in browser constraints (required, type="email", etc.)
   * rather than custom error elements in the DOM.
   *
   * @param locator - The field locator to check
   * @returns true if the field is invalid according to the browser constraint API
   */
  async isFieldInvalid(locator: Locator): Promise<boolean> {
    return await locator.evaluate(
      (el: HTMLInputElement) => !el.validity.valid
    );
  }

  /**
   * Returns the browser validation message for a given field.
   * Useful to assert on the exact native error text.
   */
  async getValidationMessage(locator: Locator): Promise<string> {
    return await locator.evaluate(
      (el: HTMLInputElement) => el.validationMessage
    );
  }

  /**
   * Checks whether the form can be submitted (all constraints satisfied).
   * Relies on the <form> element's checkValidity() method.
   */
  async isFormValid(): Promise<boolean> {
    return await this.page.evaluate(() => {
      const form = document.querySelector('form');
      return form ? form.checkValidity() : false;
    });
  }

  async isFormReset(): Promise<boolean> {
    const first = await this.firstNameInput.inputValue();
    const last = await this.lastNameInput.inputValue();
    const email = await this.emailInput.inputValue();
    return first === '' && last === '' && email === '';
  }

  async fillAndSubmit(opts: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    confirmPassword: string;
  }) {
    await this.fillFirstName(opts.firstName);
    await this.fillLastName(opts.lastName);
    await this.fillEmail(opts.email);
    await this.fillPassword(opts.password);
    await this.confirmPassword(opts.confirmPassword);
    await this.submit();
  }
}
