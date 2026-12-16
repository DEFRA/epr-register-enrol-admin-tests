import { $, $$ } from '@wdio/globals'

import { Page } from '#page-objects/page'

/**
 * The search page's record types, as the Admin UI's RECORD_TYPES
 * (src/server/common/helpers/record-types.js) lists them: the value its URL
 * takes and the name its "Record type" choice shows. The specs make one test
 * of each, and check the page offers exactly these, so a type added to the
 * Admin UI fails the smoke test until it is added here too.
 */
export const RECORD_TYPES = [
  {
    value: 'legacy-accreditation-applications',
    text: 'Legacy: accreditation applications'
  },
  { value: 'accreditations', text: 'Operator journey: accreditations' },
  { value: 'applications', text: 'Operator journey: applications' },
  { value: 'registrations', text: 'Operator journey: registrations' },
  { value: 'organisations', text: 'Operator journey: organisations' },
  {
    value: 'overseas-sites',
    text: 'Operator journey: overseas reprocessing sites'
  },
  { value: 'migration-conflicts', text: 'Migration conflicts' },
  { value: 'payments', text: 'Payments' }
]

/** The search page (/search, routes/search/index.njk). */
class SearchPage extends Page {
  get recordTypeOptions() {
    return $$('select#type option')
  }

  // "{n} {records}": shown only when the backend answered the search.
  get resultsHeading() {
    return $('[data-testid="results-heading"]')
  }

  // The results table: rendered only when the search returned records.
  get resultsTable() {
    return $('[data-testid="results"]')
  }

  get firstResultLink() {
    return $('[data-testid="results"] [data-testid="record-link"]')
  }

  /**
   * A search of every record of the type, as choosing it shows.
   *
   * @param {{ value: string }} recordType
   */
  open({ value }) {
    return super.open(`/search?type=${encodeURIComponent(value)}`)
  }

  /** The record types the page's "Record type" choice offers. */
  async offeredRecordTypes() {
    return this.recordTypeOptions.map(async (option) => ({
      value: await option.getValue(),
      text: await option.getText()
    }))
  }
}

export default new SearchPage()
