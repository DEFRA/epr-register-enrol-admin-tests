import { expect } from '@wdio/globals'

import SearchPage, { RECORD_TYPES } from '#page-objects/search.page'
import WorkItemsPage from '#page-objects/work-items.page'
import { checkAccessibility } from '#support/accessibility'
import { openFirstRecord, openFirstWorkItem } from '#support/open-first-record'
import { signInAs } from '#support/sign-in'
import { SUPPORT_USER } from '#support/users'

/**
 * RA-889: automated accessibility checks on the Admin UI's key pages, run
 * with the smoke test. Axe checks each page once it has loaded; every
 * violation it finds is listed in the Allure report, and a serious or
 * critical one fails the test, naming the violation.
 *
 * As the smoke test, it relies on no particular records existing: it checks
 * the first record of whatever each search returns.
 */
describe('Admin UI accessibility @smoketest', () => {
  before(async () => {
    await signInAs(SUPPORT_USER)
    await SearchPage.waitForPath('/search')
  })

  // AC01: the search page. Every record type, as each shows its own filters
  // and results table.
  describe('The search page', () => {
    for (const recordType of RECORD_TYPES) {
      it(`has no serious or critical accessibility violations searching ${recordType.text} @smoketest`, async () => {
        await SearchPage.open(recordType)
        // The results heading shows once the backend has answered and the
        // page has rendered its results.
        await expect(SearchPage.resultsHeading).toBeDisplayed()

        await checkAccessibility(`the search page (${recordType.text})`)
      })
    }
  })

  // AC01: a record page. The first record of every record type whose search
  // returns any, as each type's record page shows different details; a type
  // with none is skipped. It fails if no type returned any record, as then
  // no record page was checked.
  describe('A record page', () => {
    const opened = []

    for (const recordType of RECORD_TYPES) {
      it(`has no serious or critical accessibility violations on the first ${recordType.text} record, when the search returns any @smoketest`, async function () {
        if (!(await openFirstRecord(recordType))) {
          this.skip()
        }
        opened.push(recordType.text)

        await checkAccessibility(`the ${recordType.text} record page`)
      })
    }

    it('opened at least one record to check @smoketest', () => {
      expect(opened).not.toHaveLength(0)
    })

    it('has no serious or critical accessibility violations on the first work item, when there is any @smoketest', async function () {
      if (!(await openFirstWorkItem())) {
        this.skip()
      }

      await checkAccessibility('the work item page')
    })
  })

  // AC01: the work items page.
  describe('The work items page', () => {
    it('has no serious or critical accessibility violations @smoketest', async () => {
      await WorkItemsPage.open()
      // As for the search page: shown once management-be has answered.
      await expect(WorkItemsPage.resultsHeading).toBeDisplayed()

      await checkAccessibility('the work items page')
    })
  })
})
