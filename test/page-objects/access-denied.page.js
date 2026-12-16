import { $ } from '@wdio/globals'

import { Page } from '#page-objects/page'

/**
 * What a signed-in user without the Waste.SupportUser.ReadOnly role sees
 * (routes/auth/access-denied.njk).
 */
class AccessDeniedPage extends Page {
  get signedInAs() {
    return $('[data-testid="signed-in-as"]')
  }
}

export default new AccessDeniedPage()
