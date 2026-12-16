/**
 * The Entra stub's users the suite signs in as (epr-register-enrol-entra-stub,
 * README "Users"). They are the stub's own fixed test users, the same in
 * every environment the stub runs in; every one's password is "pass".
 */
export const SUPPORT_USER = {
  email: 'support.readonly@test.gov.uk',
  password: 'pass',
  // The name the stub's id_token gives, which the Admin UI's header shows.
  name: 'Support User'
}

// No app role, so the Admin UI must refuse them.
export const NO_ROLE_USER = {
  email: 'no.role@test.gov.uk',
  password: 'pass'
}
