import { $ } from '@wdio/globals'

import { Page } from '#page-objects/page'

/** The Admin UI's own sign-in page (routes/auth/sign-in.njk). */
class SignInPage extends Page {
  // "Sign in with Microsoft Entra ID", the page's only start button.
  get startButton() {
    return $('a.govuk-button--start')
  }

  open() {
    return super.open('/auth/sign-in')
  }
}

export default new SignInPage()
