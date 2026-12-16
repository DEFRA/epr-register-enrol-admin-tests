import { $ } from '@wdio/globals'

import { Page } from '#page-objects/page'

/**
 * A record's page: a Legacy accreditation application, an Operator journey
 * record or migration conflict, a payment or a work item. Each shows the
 * record's stored document once its backend has answered.
 */
class RecordPage extends Page {
  get document() {
    return $('[data-testid="document"]')
  }
}

export default new RecordPage()
