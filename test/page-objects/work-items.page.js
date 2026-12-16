import { $ } from '@wdio/globals'

import { Page } from '#page-objects/page'

/** The work items page (/work-items, routes/work-items/index.njk). */
class WorkItemsPage extends Page {
  // "{n} work items": shown only when management-be answered.
  get resultsHeading() {
    return $('[data-testid="results-heading"]')
  }

  // The results table: rendered only when there are work items to list.
  get resultsTable() {
    return $('[data-testid="results"]')
  }

  get firstWorkItemLink() {
    return $('[data-testid="results"] [data-testid="work-item-id"]')
  }

  open() {
    return super.open('/work-items')
  }
}

export default new WorkItemsPage()
