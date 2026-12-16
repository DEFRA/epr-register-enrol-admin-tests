import { $ } from '@wdio/globals'

import { Page } from '#page-objects/page'

/**
 * The Entra stub's login form (epr-register-enrol-entra-stub,
 * src/server/views/authorize.njk), which the Admin UI sends the browser to
 * in dev and test.
 */
class EntraStubSignInPage extends Page {
  get email() {
    return $('#username')
  }

  get password() {
    return $('#password')
  }

  get loginButton() {
    return $('button.govuk-button--start[type="submit"]')
  }

  /**
   * @param {{ email: string, password: string }} user
   */
  async signInAs({ email, password }) {
    // The browser has just been redirected here from the Admin UI.
    await this.email.waitForDisplayed()
    await this.email.setValue(email)
    await this.password.setValue(password)
    await this.loginButton.click()
  }
}

export default new EntraStubSignInPage()
