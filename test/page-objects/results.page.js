import { $ } from '@wdio/globals'

import { Page } from '#page-objects/page'

/**
 * A page that lists records: the search page and the work items page. Both
 * show "{n} {records}" as their results heading only when the backend
 * answered, and the results table only when there are records
 * (routes/search/index.njk, routes/work-items/index.njk).
 */
class ResultsPage extends Page {
  get resultsHeading() {
    return $('[data-testid="results-heading"]')
  }

  get resultsTable() {
    return $('[data-testid="results"]')
  }

  /**
   * How many records the backend says there are, from the results heading.
   * A heading that doesn't start with a number is a page this suite doesn't
   * understand, so it throws rather than guess.
   *
   * @returns {Promise<number>}
   */
  async resultCount() {
    const heading = await this.resultsHeading.getText()
    const count = /^(\d+)\b/.exec(heading.trim())
    if (!count) {
      throw new Error(
        `Expected the results heading to start with the number of records; it is "${heading}"`
      )
    }
    return Number(count[1])
  }
}

export { ResultsPage }
