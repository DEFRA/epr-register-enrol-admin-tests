import { expect } from '@wdio/globals'

import AccessDeniedPage from '#page-objects/access-denied.page'
import RecordPage from '#page-objects/record.page'
import SearchPage, { RECORD_TYPES } from '#page-objects/search.page'
import WorkItemsPage from '#page-objects/work-items.page'
import { signInAs } from '#support/sign-in'
import { NO_ROLE_USER, SUPPORT_USER } from '#support/users'

/**
 * RA-888: the Admin UI smoke test. It proves the service is up, sign-in
 * through the Entra stub works and both backends it reads answer
 * (epr-register-enrol-backend for the searches and records,
 * epr-register-enrol-management-be for the work items), which also catches a
 * wrong BACKEND_URL, MANAGEMENT_API_URL or shared secret after a deploy.
 *
 * It relies on no particular records existing: it opens whatever each search
 * returns.
 */
describe('Admin UI smoke tests @smoketest', () => {
  // AC01
  describe('Sign in', () => {
    it('signs in through the Entra stub with the Waste.SupportUser.ReadOnly role and shows the user in the header @smoketest', async () => {
      await signInAs(SUPPORT_USER)

      // The Admin UI lands a signed-in user on the search page.
      await SearchPage.waitForPath('/search')
      await expect(SearchPage.signedInUser).toHaveText(
        `Signed in as ${SUPPORT_USER.name}`
      )
    })
  })

  // AC02. All eight record types the search offers, not only the six the
  // ticket names: Migration conflicts and Payments read
  // epr-register-enrol-backend too (RA-888 scope, agreed 2026-12-16).
  describe('Both backends answer', () => {
    before(async () => {
      await signInAs(SUPPORT_USER)
      await SearchPage.waitForPath('/search')
    })

    it('offers each record type this suite searches, and no other @smoketest', async () => {
      await SearchPage.open(RECORD_TYPES[0])

      expect(await SearchPage.offeredRecordTypes()).toEqual(RECORD_TYPES)
    })

    for (const recordType of RECORD_TYPES) {
      it(`searches ${recordType.text} with no "unavailable" banner @smoketest`, async () => {
        await SearchPage.open(recordType)

        await expect(SearchPage.unavailableBanner).not.toExist()
        await expect(SearchPage.resultsHeading).toBeDisplayed()
      })
    }

    it('lists the work items with no "unavailable" banner @smoketest', async () => {
      await WorkItemsPage.open()

      await expect(WorkItemsPage.unavailableBanner).not.toExist()
      await expect(WorkItemsPage.resultsHeading).toBeDisplayed()
    })
  })

  // AC03. The first result of every record type whose search returns any; a
  // type whose search finds no records is skipped. It fails only if no type
  // returned any result at all (RA-888 scope, agreed 2026-12-16), as then
  // nothing proved a record opens.
  describe('A record opens', () => {
    const opened = []

    before(async () => {
      await signInAs(SUPPORT_USER)
      await SearchPage.waitForPath('/search')
    })

    for (const recordType of RECORD_TYPES) {
      it(`opens the first ${recordType.text} result, when the search returns any, with no "unavailable" banner @smoketest`, async function () {
        await SearchPage.open(recordType)
        await expect(SearchPage.resultsHeading).toBeDisplayed()

        // Skipped only when the backend says there are no records. Any
        // records, and the table must list them with a link to the first: a
        // missing table or link is a fault, not a reason to skip.
        if ((await SearchPage.resultCount()) === 0) {
          this.skip()
        }
        await expect(SearchPage.resultsTable).toExist()
        await expect(SearchPage.firstResultLink).toExist()
        await SearchPage.firstResultLink.click()

        // The document first: it waits for the record page to load. The
        // banner check alone would pass at once on the results page.
        await expect(RecordPage.document).toBeDisplayed()
        await expect(RecordPage.unavailableBanner).not.toExist()
        opened.push(recordType.text)
      })
    }

    it('opened at least one record @smoketest', () => {
      expect(opened).not.toHaveLength(0)
    })

    // Not counted above: a work item is management-be's, not a search
    // result. Opening one proves management-be answers for a single record
    // too, not only for the list.
    it('opens the first work item, when there is any, with no "unavailable" banner @smoketest', async function () {
      await WorkItemsPage.open()
      await expect(WorkItemsPage.resultsHeading).toBeDisplayed()

      // As for a search: skipped only when management-be says there are none.
      if ((await WorkItemsPage.resultCount()) === 0) {
        this.skip()
      }
      await expect(WorkItemsPage.resultsTable).toExist()
      await expect(WorkItemsPage.firstWorkItemLink).toExist()
      await WorkItemsPage.firstWorkItemLink.click()

      // As above: wait for the record page before checking for the banner.
      await expect(RecordPage.document).toBeDisplayed()
      await expect(RecordPage.unavailableBanner).not.toExist()
    })
  })

  // AC04
  describe('Access is denied without the role', () => {
    it('shows the "You do not have access" page to a user with no role @smoketest', async () => {
      await signInAs(NO_ROLE_USER)

      await expect(AccessDeniedPage.pageHeading).toHaveText(
        expect.stringContaining('You do not have access to')
      )
      await expect(AccessDeniedPage.signedInAs).toHaveText(NO_ROLE_USER.email)
    })
  })
})
