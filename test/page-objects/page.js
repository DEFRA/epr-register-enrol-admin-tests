import { browser, $ } from '@wdio/globals'

/**
 * What every Admin UI page has: its heading, the signed-in user in the
 * header, and the banner a page shows when a backend it reads doesn't answer.
 */
class Page {
  get pageHeading() {
    return $('h1')
  }

  // layouts/page.njk: "Signed in as {{ user.name or user.email }}".
  get signedInUser() {
    return $('[data-testid="signed-in-user"]')
  }

  // The "… is unavailable right now" notification banner
  // (partials/unavailable/macros.njk, and the search and work items pages').
  get unavailableBanner() {
    return $('[data-testid="unavailable"]')
  }

  open(path) {
    return browser.url(path)
  }

  /**
   * The path of the page the browser is on, once it is the one given: a
   * sign-in ends with redirects through the Entra stub, so it waits for them.
   *
   * @param {string} path
   */
  async waitForPath(path) {
    await browser.waitUntil(
      async () => new URL(await browser.getUrl()).pathname === path,
      { timeoutMsg: `expected to land on ${path}` }
    )
  }
}

export { Page }
