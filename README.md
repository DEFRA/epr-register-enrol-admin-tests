# epr-register-enrol-admin-tests

Smoke tests for the EPR Register Admin UI,
[epr-register-enrol-admin](https://github.com/DEFRA/epr-register-enrol-admin)
(RA-888). The Admin UI is read-only and the services it calls have their own
journey suites, so this is a light smoke test, not a journey suite. It proves
that:

- the service is up and signing in through the Entra stub works, with the
  user's name in the header;
- both backends it reads answer: every record type's search
  (epr-register-enrol-backend) and the work items page
  (epr-register-enrol-management-be) load with no "unavailable" banner, which
  also catches a wrong `BACKEND_URL`, `MANAGEMENT_API_URL` or shared secret
  after a deploy;
- a record opens: the first result of every record type whose search returns
  any, and the first work item;
- a user with no role sees the "You do not have access" page;
- the key pages have no serious or critical accessibility violations (RA-889):
  axe checks the search page for every record type, the first record of every
  record type whose search returns any, the first work item and the work items
  page. Every violation it finds, at any impact, is listed in the Allure
  report; a serious or critical one fails the test and the failure names it.

It relies on no particular records existing: it opens whatever each search
returns, skips a record type with none, and fails only if no record type
returned any result at all.

Every test, the accessibility checks included, carries the `@smoketest` tag.
The suite was created in the CDP Portal from the
[CDP journey test template](https://github.com/DEFRA/cdp-node-journey-test-suite-template)
and is modelled on the Waste Recording Admin UI's
[smoke tests](https://github.com/DEFRA/epr-re-ex-admin-frontend-tests).

- [Layout](#layout)
- [Requirements](#requirements)
- [Running from the CDP Portal](#running-from-the-cdp-portal)
  - [After each deploy to test](#after-each-deploy-to-test)
- [Running against the compose stack](#running-against-the-compose-stack)
- [Running against a local Admin UI](#running-against-a-local-admin-ui)
- [On GitHub](#on-github)
- [Licence](#licence)

## Layout

| Path                              | What it is                                                                                                                        |
| --------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `test/specs/smoketests.e2e.js`    | The smoke tests                                                                                                                   |
| `test/specs/accessibility.e2e.js` | The accessibility checks, with `@axe-core/webdriverio`                                                                            |
| `test/page-objects/`              | One page object per Admin UI or Entra stub page, with its selectors                                                               |
| `test/support/`                   | The Entra stub users the suite signs in as, signing in, opening a search's first record, and the axe check with its Allure report |
| `cdp-environment.js`              | The CDP environments the suite runs in, and the Admin UI's URL in each                                                            |
| `wdio.conf.js`                    | The CDP Portal run                                                                                                                |
| `wdio.github.conf.js`             | The run against the compose stack                                                                                                 |
| `wdio.local.conf.js`              | The run against an Admin UI on `localhost:3000`, in a browser on your machine                                                     |
| `wdio.browserstack.conf.js`       | The CDP Portal run on BrowserStack (`npm run test:browserstack`)                                                                  |
| `compose.yml`, `docker/config`    | The compose stack                                                                                                                 |
| `run-journey-tests/`              | The GitHub Action that starts the stack and runs the suite, used by this repo's workflows                                         |

The search page's record types are listed in `test/page-objects/search.page.js`,
as the Admin UI's `RECORD_TYPES` lists them. A test checks that the page offers
exactly those, so a record type added to the Admin UI fails the smoke test
until it is added there too.

## Requirements

[Node.js](http://nodejs.org/) at the version in [.nvmrc](.nvmrc), and Docker
for the compose stack.

```bash
nvm use
npm install
```

## Running from the CDP Portal

The suite runs from the CDP Portal, under Test Suites, against **dev** and
**test**: the environments where the Admin UI signs in through the Entra stub.
The Portal sets `ENVIRONMENT`, and the suite tests
`https://epr-register-enrol-admin.<ENVIRONMENT>.cdp-int.defra.cloud`. It
refuses to start with any other `ENVIRONMENT`, or none: ext-test and prod
sign in through real Entra ID tenants, so the suite can't sign in there.

A merge to `main` publishes a new image of the suite (`publish.yml`); the
Portal runs the latest one. The Dockerfile's entrypoint runs `npm test` and
publishes the Allure report to the Portal, and the run fails when any test
does.

### After each deploy to test

The suite runs on its own after each Admin UI deploy to **test** (RA-890).
When a deployment of epr-register-enrol-admin to test completes, the Portal
starts a run of the suite against it, shown as started by "Auto test runner".
A deployment that fails starts no run. No profile is needed: every test
carries `@smoketest`, and the entrypoint's `npm test` runs them all. Runs
against dev are started by hand.

This is set in the Portal under Services > epr-register-enrol-admin >
Automations > Test runs
(`/services/epr-register-enrol-admin/automations/test-runs`), as an entry for
the test suite `epr-register-enrol-admin-tests` in the environment `test`.

A failing run in test posts to the Slack channel
`#epr-register-enrol-team-alerts-non-prod`. This is set in the Portal under
Test suites > epr-register-enrol-admin-tests > Notifications
(`/test-suites/epr-register-enrol-admin-tests/notifications`), as a rule for
the `testfailed` event, in the environment `test`, posting to that channel.

Every run, started by hand or by a deploy, is listed on the suite's Portal
page,
<https://portal.cdp-int.defra.cloud/test-suites/epr-register-enrol-admin-tests>,
and each run links its Allure report. The newest run there has the latest
report.

## Running against the compose stack

`compose.yml` starts the Admin UI, the Entra stub, epr-register-enrol-backend
and epr-register-enrol-management-be from their published images, with Mongo,
Redis and a Chrome browser. Every service runs with its CDP test settings, each
backend checks the Admin UI's shared secret, and the data is what CDP test
seeds: the backend's fixed test accreditations and management-be's `e2e-`
test organisations' work items. See the comment at the top of `compose.yml`.

```bash
docker compose up -d --wait
npm run test:github
docker compose down -v
```

To run a service at another image tag, set `ADMIN_UI`, `ENTRA_STUB`, `BACKEND`
or `MANAGEMENT_BE`. If port 4444 is taken, publish the browser on another port
and point the tests at it:

```bash
SELENIUM_PORT=4447 docker compose up -d --wait
CHROMEDRIVER_PORT=4447 npm run test:github
```

The browser runs inside the stack and reaches the Admin UI and the stub by
their service names, so the stack is for running the suite, not for browsing.

## Running against a local Admin UI

With the Admin UI running on `localhost:3000` and the stub on `localhost:3010`
(epr-register-enrol-admin's own `compose.yml`), run the suite in Chrome on your
machine:

```bash
npm run test:local         # headless
npm run test:local:debug   # with a browser window, and no test timeout
```

The search and work item tests need the Admin UI's backends running and
answering too.

## On GitHub

- **Check Pull Request** (`check-pull-request.yml`) checks formatting and lint,
  and runs the suite against the compose stack. A pull request here runs
  against each of epr-register-enrol-admin, epr-register-enrol-backend and
  epr-register-enrol-management-be built from its branch of the same name,
  when there is one, and its published image otherwise.
- **Run Journey Tests** (`journey-tests.yml`) runs the suite against the
  compose stack on demand, with every service's published image.
- **Publish** (`publish.yml`) builds and publishes the suite's image for the
  CDP Portal on a merge to `main`.

## Licence

THIS INFORMATION IS LICENSED UNDER THE CONDITIONS OF THE OPEN GOVERNMENT LICENCE found at:

<http://www.nationalarchives.gov.uk/doc/open-government-licence/version/3>

The following attribution statement MUST be cited in your products and applications when using this information.

> Contains public sector information licensed under the Open Government licence v3

### About the licence

The Open Government Licence (OGL) was developed by the Controller of Her Majesty's Stationery Office (HMSO) to enable
information providers in the public sector to license the use and re-use of their information under a common open
licence.

It is designed to encourage use and re-use of information freely and flexibly, with only a few conditions.
