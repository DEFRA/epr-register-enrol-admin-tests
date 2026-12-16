import { browser } from '@wdio/globals'

import EntraStubSignInPage from '#page-objects/entra-stub-sign-in.page'
import SignInPage from '#page-objects/sign-in.page'

/**
 * Signs in to the Admin UI through the Entra stub, in a new browser session:
 * the stub keeps its own session, so without one it would sign the last user
 * in again without asking.
 *
 * @param {{ email: string, password: string }} user
 */
export async function signInAs(user) {
  await browser.reloadSession()
  await SignInPage.open()
  await SignInPage.startButton.click()
  await EntraStubSignInPage.signInAs(user)
}
