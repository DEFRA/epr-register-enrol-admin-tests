import { expect } from '@wdio/globals'

import RecordPage from '#page-objects/record.page'
import SearchPage from '#page-objects/search.page'
import WorkItemsPage from '#page-objects/work-items.page'

/**
 * Opens the first result of a search of every record of the type, and waits
 * for its record page to load.
 *
 * @param {{ value: string }} recordType
 * @returns {Promise<boolean>} false, with nothing opened, only when the
 *   backend says there are no records of the type
 */
export async function openFirstRecord(recordType) {
  await SearchPage.open(recordType)
  return openFirstResult(SearchPage, SearchPage.firstResultLink)
}

/**
 * Opens the first work item on the work items page, and waits for its page
 * to load.
 *
 * @returns {Promise<boolean>} false, with nothing opened, only when
 *   management-be says there are no work items
 */
export async function openFirstWorkItem() {
  await WorkItemsPage.open()
  return openFirstResult(WorkItemsPage, WorkItemsPage.firstWorkItemLink)
}

async function openFirstResult(resultsPage, firstLink) {
  await expect(resultsPage.resultsHeading).toBeDisplayed()

  // No records only when the backend says so. Any records, and the table
  // must list them with a link to the first: a missing table or link is a
  // fault, not "no records".
  if ((await resultsPage.resultCount()) === 0) {
    return false
  }
  await expect(resultsPage.resultsTable).toExist()
  await expect(firstLink).toExist()
  await firstLink.click()

  // The click doesn't wait for the record page, so wait for its document:
  // anything checked before then would be checked on the results page.
  await expect(RecordPage.document).toBeDisplayed()
  return true
}
