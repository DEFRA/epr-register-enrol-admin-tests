import AxeBuilder from '@axe-core/webdriverio'
import { addAttachment, endStep, startStep } from '@wdio/allure-reporter'
import { browser } from '@wdio/globals'

/**
 * Runs axe on the page the browser is on, lists every violation it finds in
 * the Allure report, and fails if any is serious or critical (RA-889). As the
 * Waste Recording Admin UI's suite does (epr-re-ex-admin-frontend-tests,
 * test/support/accessibility.js), but the failure names each violation.
 *
 * Call it only once the page has loaded: axe checks whatever is in the DOM.
 *
 * @param {string} pageName - the page, as the failure and the report name it
 */
export async function checkAccessibility(pageName) {
  const results = await new AxeBuilder({ client: browser }).analyze()
  const violations = violationsOf(results, pageName)

  await reportViolations(violations, pageName, results.url)

  const failing = violations.filter(failsTheTest)
  if (failing.length > 0) {
    throw new Error(failureMessage(failing, pageName, results.url))
  }
}

// Only a serious or critical violation fails the test (the ticket's
// threshold). Axe's two lower impacts are listed in the report and pass.
const PASSING_IMPACTS = ['minor', 'moderate']

/**
 * A violation fails the test unless axe says it is minor or moderate. So a
 * violation with no impact (axe's types allow null or none), or one other
 * than axe's four, fails it too: this suite can't show such a violation
 * isn't serious, so it doesn't pass it as if it weren't.
 */
function failsTheTest(violation) {
  return !PASSING_IMPACTS.includes(violation.impact)
}

/**
 * The violations from axe's results, after checking they have the fields
 * this suite reports: a result it doesn't understand is a failure, never a
 * page with no violations.
 */
function violationsOf(results, pageName) {
  if (!Array.isArray(results?.violations) || typeof results.url !== 'string') {
    throw new Error(
      `axe returned no list of violations, or no URL, for ${pageName}; its result has: ${Object.keys(results ?? {}).join(', ')}`
    )
  }
  for (const violation of results.violations) {
    const understood =
      typeof violation?.id === 'string' &&
      typeof violation.help === 'string' &&
      typeof violation.description === 'string' &&
      typeof violation.helpUrl === 'string' &&
      Array.isArray(violation.tags) &&
      Array.isArray(violation.nodes) &&
      violation.nodes.length > 0 &&
      violation.nodes.every(
        (node) => typeof node?.html === 'string' && Array.isArray(node.target)
      )
    if (!understood) {
      throw new Error(
        `axe returned a violation without its id, help, description, help URL, tags or elements for ${pageName}: ${JSON.stringify(violation)}`
      )
    }
  }
  return results.violations
}

/**
 * One Allure step per page, and in it one step per violation, at any
 * impact, with its details as HTML and as JSON. A serious or critical
 * violation's step is "failed", as it fails the test. A minor or moderate
 * one's is "passed": it doesn't fail the test, and Allure's other statuses
 * would say something false about it ("broken" is an error in the test
 * itself, "skipped" a check not run). Its title still names it a violation
 * and its impact.
 */
async function reportViolations(violations, pageName, url) {
  await startStep(
    `Accessibility of ${pageName} (${url}): ${violations.length} violation(s)`
  )
  for (const violation of violations) {
    const fails = failsTheTest(violation)
    await startStep(
      `${fails ? 'Violation, fails the test' : 'Violation, does not fail the test'}: ${violation.id} (impact: ${violation.impact})`
    )
    await addAttachment('Violation', violationHtml(violation), 'text/html')
    await addAttachment(
      'Violation (JSON)',
      JSON.stringify(violation, null, 2),
      'application/json'
    )
    await endStep(fails ? 'failed' : 'passed')
  }
  await endStep(violations.some(failsTheTest) ? 'failed' : 'passed')
}

function violationHtml(violation) {
  const elements = violation.nodes
    .map((node) => `<li><pre>${escapeHtml(node.html)}</pre></li>`)
    .join('')
  return `<ul>
  <li><b>Rule:</b> ${escapeHtml(violation.id)}</li>
  <li><b>Impact:</b> ${escapeHtml(String(violation.impact))}</li>
  <li><b>Help:</b> ${escapeHtml(violation.help)}</li>
  <li><b>Description:</b> ${escapeHtml(violation.description)}</li>
  <li><b>Elements (${violation.nodes.length}):</b><ul>${elements}</ul></li>
  <li><b>Help URL:</b> <a href="${escapeHtml(violation.helpUrl)}" target="_blank">${escapeHtml(violation.helpUrl)}</a></li>
  <li><b>Tags:</b> ${escapeHtml(violation.tags.join(', '))}</li>
</ul>`
}

const HTML_ESCAPES = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
}

// Every one of them, wherever it is: axe's texts and the page's own HTML go
// into the attachment as text, never as markup.
function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (symbol) => HTML_ESCAPES[symbol])
}

/**
 * Says what failed, so the CI log alone is enough: each failing violation's
 * rule, impact, help text and the elements it found.
 */
function failureMessage(failing, pageName, url) {
  const lines = failing.map(
    (violation) =>
      `- ${violation.id} (impact: ${violation.impact}): ${violation.help}; ` +
      `${violation.nodes.length} element(s): ${violation.nodes
        .map((node) => JSON.stringify(node.target))
        .join(', ')} (${violation.helpUrl})`
  )
  return [
    `${failing.length} accessibility violation(s) on ${pageName} (${url}) that are serious, critical or of no impact axe documents:`,
    ...lines
  ].join('\n')
}
