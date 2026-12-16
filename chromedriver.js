/**
 * The port of the chromedriver the suite drives the browser through:
 * CHROMEDRIVER_PORT, or, when it is not set, 4444, the CDP journey test
 * template's default, where the CDP Portal's chromedriver listens and where
 * compose.yml publishes selenium-chrome unless SELENIUM_PORT says otherwise.
 * A value that is set but isn't a port refuses to start, rather than being
 * replaced with the default.
 *
 * @param {string | undefined} value
 * @returns {number}
 */
export function chromedriverPort(value) {
  if (value === undefined) {
    return 4444
  }
  if (!/^[1-9]\d*$/.test(value)) {
    throw new Error(
      `CHROMEDRIVER_PORT must be a positive whole number; it is "${value}"`
    )
  }
  return Number(value)
}
