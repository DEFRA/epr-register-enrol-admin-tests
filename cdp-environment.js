/**
 * The CDP environments this suite runs against, from the CDP Portal: dev and
 * test, where the Admin UI signs in through the Entra stub (RA-888). Ext-test
 * signs in through the Defra Dev tenant and prod through Defra's own, so the
 * suite can't sign in there, and both are out of scope.
 */
export const SUPPORTED_ENVIRONMENTS = ['dev', 'test']

/**
 * The Admin UI's URL in the CDP environment the Portal runs the suite in,
 * from the ENVIRONMENT variable the Portal sets. Refuses to start without one
 * of the supported environments, rather than running against somewhere else.
 *
 * @param {string | undefined} environment
 * @returns {string}
 */
export function adminBaseUrl(environment) {
  if (!SUPPORTED_ENVIRONMENTS.includes(environment)) {
    throw new Error(
      `ENVIRONMENT must be one of ${SUPPORTED_ENVIRONMENTS.join(', ')}, the CDP environments the Admin UI signs in through the Entra stub in; it is ${environment === undefined ? 'not set' : `"${environment}"`}`
    )
  }
  return `https://epr-register-enrol-admin.${environment}.cdp-int.defra.cloud`
}
