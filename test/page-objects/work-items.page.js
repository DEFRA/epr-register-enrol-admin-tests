import { $ } from '@wdio/globals'

import { ResultsPage } from '#page-objects/results.page'

/** The work items page (/work-items, routes/work-items/index.njk). */
class WorkItemsPage extends ResultsPage {
  get firstWorkItemLink() {
    return $('[data-testid="results"] [data-testid="work-item-id"]')
  }

  open() {
    return super.open('/work-items')
  }
}

export default new WorkItemsPage()
