# Execution tracker

Execution status only. Accepted roadmap stays in `docs/PROJECT_MASTER_STATE.md`. Durable decisions stay in `docs/PRODUCT_DECISIONS.md`. Do not mark an item DONE from a narrative. Update a task only after the named tests or browser checks have been run and the result recorded here.

Last verified update: 2026-12-07

## Product vision (reference, not a rewrite)

Accepted product: **Model B — UK Property Decision Intelligence Platform.**

Core journey: UK Market → City → Area → Development → Exact Property → Financial / Investment Decision.

Journeys that remain in long-term scope:

1. Buy a Home
2. Invest in Property
3. Property Professional

Interaction model: Guided Tools + Automatic Intelligence + Embedded AI Copilot. AI explains deterministic evidence. It does not invent facts, valuations, returns, or conclusions.

## Verified baseline

| Item | Value |
|---|---|
| Repository | `FatemRahimi/Poperty-App` |
| Remote | `https://github.com/FatemRahimi/Poperty-App.git` |
| Canonical checkout | `E:\laptop mac\New folder\property-main (1)` |
| Branch | `temp-branch` |
| HEAD | tip of `temp-branch` after the 2026-12-07 checkpoint push |
| Upstream | `origin/temp-branch` after that push |
| Staged | none |
| Working tree | CRLF-only local line-ending noise on previously committed paths; no meaningful content left uncommitted except this tracker update |

Meaningful dirty-tree work from EX-001, growth safety, exact-property UX, AI workspace presentation, and FE-02 was committed on 2026-12-07 in dependency groups on `temp-branch`. Do not reset, clean, or check out older Brownfield SHAs to “simplify” the tree.

A separate checkout at `E:\New folder\property-main (1)` is not this baseline.

### Commit checkpoint — 2026-12-07

Pushed commit group on `temp-branch` (oldest → newest before this tracker commit):

| SHA | Summary |
|---|---|
| `0ba575176648037a7dbca3c07fe53eb4857bf567` | docs: agent governance, FE design spec, Decision 020 |
| `49d56e6cd1cae3ee95d9a23799a40c010e408340` | fix(server): trust local CA for outbound HTTPS fetch |
| `f2828f03f57c944058905916218cac039a8a508f` | feat(server): authenticated official area evidence API |
| `0fad552022dbbf481b528d607c99e55318cd528e` | fix(server): withhold defaulted growth / observed series |
| `4c0ea15cdda6b319ad613cb448d60119a4222bb8` | fix(server): practice fixture isolation and listing links |
| `0eff10e1e0cc90677c2317492c893e82ad4343b0` | feat(client): exact-property workspace, growth notice, area panel |
| `a6de6198a694f0f5d288a210ae1578360cb3a9f4` | feat(client): FE-02 AI Investor five-card landing |
| `2c37838a553e4447fea5e95f46c3f57181c647e3` | docs: record execution tracker checkpoint |

FE-02 product-owner approval remains **pending**. Do not start FE-03, unbuilt investor workspaces, or EX-002 from this checkpoint.

#### Tests re-run before commit (2026-12-07)

| Command | Result |
|---|---|
| `node tests/officialAreaEvidenceRead.test.js` | 5 passed |
| `node tests/defaultedGrowthSafety.test.js` | 7 passed |
| `node tests/practiceInventoryIsolation.test.js` | 4 passed |
| `node tests/propertyIntelligenceSubjectAnalyseAccess.test.js` | 10 passed |
| `node tests/canonicalIntelligencePath.test.js` | passed |
| `node tests/analyseEnrichmentReuse.test.js` | passed |
| `node tests/landlordPersonalDecisionReport.test.js` | passed |
| Client targeted Jest (`AiInvestor`, area panel, growth notice, `piJourneyProgress`, PI visual/contrast/goal/flow, ExactPropertyPicker, financeUiFreeze) | 11 suites, 83 passed |

Not run in this commit session: full client suite, full server suite, production build, browser re-check.

## Capability status

Statuses were checked against this working tree on 2026-11-20. Unit tests are not an end-to-end product. No completion percentage is claimed.

| Capability | Status | Evidence and limit |
|---|---|---|
| Data ingestion, licensing, provenance | PARTIAL | UKHPI and HMLR import code and content-addressed Brownfield artifact import exist. Decision 017 forbids a national import into `propertydb` or any non-disposable database. Licensing remains source-specific. |
| Official market statistics | IMPLEMENTED / not production-verified | Phase 1C is closed in the master state (`e14cb5d`). Live production PostgreSQL for this data was not re-checked in this session. |
| Area, economic, and geographic intelligence | PARTIAL | Composer is connected to Property Intelligence through `GET /api/ai/intelligence/area-evidence` and `OfficialAreaEvidencePanel`. `PostcodeIntelligencePanel` stays separate. On 2026-12-01 the live crosswalk table had 0 rows, and the signed-in panel showed Unknown rather than zero. |
| Planning and development intelligence | PARTIAL | Brownfield phases 3A–3I plus 3K safety are in HEAD. Provider LAD is not site location (Decisions 018–019). National artifact is not in a durable database. Not wired into the area profile. |
| Opportunity discovery | NOT IMPLEMENTED | Decision 008. No discovery engine. Forbidden score keys exist on the area-profile contract. |
| Property identity, listings, exact-property analysis | IMPLEMENTED | Existing Property Intelligence chain. Do not rebuild it (Decision 007). Browser journey was not run in this session. |
| Invest journey (`LET_INVEST`) | PARTIAL | Hub goal and decision job exist. Let-results render tests passed (13). Server growth gate passed (7). Not a live user session. |
| Buy a Home (`BUY`) | PARTIAL | Hub and job exist. SDLT and cash-to-complete are not implemented. Parked as the GTM wedge in `docs/architecture/roadmap.md`, not removed from long-term scope. |
| Sell | PARTIAL | Job exists. Not the current wedge. |
| Property Professional | NOT IMPLEMENTED | Hub states that a free-form advisor and commercial workflows are unavailable. |
| Mortgage, ownership costs, investment maths | PARTIAL | NOI, cash flow, and DSCR unlock from supplied inputs. `financialEngine.js` defaults appreciation to 0% and holding period to 5 years. `withholdDefaultedGrowth` strips defaulted future value on the Property Intelligence and investment-controller paths. |
| Tax / SDLT | NOT IMPLEMENTED | Decision 010. No SDLT rules engine in server code. |
| Risk, evidence relationships, dossiers | IMPLEMENTED / not re-verified here | Accepted v1 commits in the master state. Not re-run as a suite on 2026-11-20. |
| Data science / ML | BLOCKED for calibration | Deterministic engines exist. Outcome calibration stays blocked until real sale pairs exist (`INSUFFICIENT_REAL_OUTCOMES`). |
| Frontend navigation and maps | PARTIAL | Primary nav is Home, cases, and account. Leaflet is on the listing property view, not a decision-journey map. |
| Embedded AI | PARTIAL | OpenAI explanation paths exist with output guards. Hub does not offer a free-form advisor. |
| Security, migrations, deployment | PARTIAL | `/api/ready` is read-only and bounded (11 tests passed). On 2026-12-01 the development API returned HTTP 200 from `GET /api/ready` with database up and no missing listing or Brownfield objects. That used the configured development database. It is not a production-clone proof. Production pool sets `rejectUnauthorized: false`. Root `Dockerfile` serves the client build with nginx and does not run the API. |
| Automated and browser testing | PARTIAL | Focused EX-001 tests passed, including 18 client suites after the panel placement fix. Full `server` suite was not run. A signed-in exact-property check was completed on 2026-12-01. The Invest finance browser path is still EX-002. |

## Tests executed on 2026-11-20

| Command | Result |
|---|---|
| `node tests/defaultedGrowthSafety.test.js` | 7 passed |
| `node tests/officialAreaEvidenceProfile.test.js` | 14 passed |
| `node tests/postgresOperationalReadiness.test.js` | 11 passed |
| `node tests/brownfieldSchemaReadiness.test.js` | 6 passed |
| `npx react-scripts test --watchAll=false --testPathPattern="InvestmentGrowthNotice\|piJourneyProgress"` | 2 suites, 7 tests passed |
| `npx react-scripts test --watchAll=false --testPathPattern="IntelligenceReport.letResults"` | 13 passed, including “growth notice is visible without opening the collapsed finance section” |

Not run: full server suite, full client suite, live PostgreSQL, national import, browser.

## Confirmed blockers and risks

1. The core journey stops at exact property. Official area evidence is not reachable from the product UI. Development evidence is not site location and is not in the profile.
2. Two area presentations exist: the official composer, and `PostcodeIntelligencePanel` fed from the property-intelligence engine. They must not be merged into one score.
3. Default appreciation is 0% in `financialEngine.js`. The guard holds on the paths covered by `defaultedGrowthSafety.test.js`. The secondary Investment Analyst page can still show an investment score out of 100.
4. Production TLS verification is disabled when `NODE_ENV=production`.
5. Deployment artifact does not ship the API.
6. National Brownfield import into `propertydb` remains forbidden. The disposable `/api/ready` proof of 8 Nov 2026 was dropped with the test databases and was not repeated.
7. Real-user LET_INVEST GTM results are still pending (`docs/architecture/decisions/let-invest-limited-gtm-validation.md`).
8. The dirty working tree must be preserved. `server/server.js` still has an unstaged `trustLocalCa` deletion that earlier Phase 3K commits refused to include.

## Roadmap contradictions (not applied)

`PROJECT_MASTER_STATE.md` still says the next intended step is Phase 2, and its Brownfield narrative stops at Phase 3I. The code already contains the Phase 2 composer and Brownfield 3A–3K safety. `docs/architecture/roadmap.md` still says the execute-next item is LET_INVEST real-user GTM and that BUY/SELL stay parked as the wedge.

This tracker does not edit either document.

### PROPOSED ROADMAP CHANGE

Evidence at the time of the proposal: official area profile exists and is tested, but no route or panel calls it; Let/Invest exact-property tests already pass on the dirty tree; GTM results are still pending; Decisions 017–019 still forbid a national import into a non-disposable database. Update 2026-12-01: the working tree now has the route and panel. Authenticated browser evidence is still missing, so item 1 is not closed.

Proposed execution order:

1. Surface the existing official area profile as labelled context on the current exact-property workspace.
2. Keep Let/Invest exact-property behaviour as the first usable beta. Do not rebuild it.
3. Run the already-written GTM protocol after that beta path is browser-checked. Do not treat missing GTM users as a reason to invent scores.
4. Defer national Brownfield import, SDLT, Professional workspace, and Opportunity Discovery until the area context and the Let/Invest beta check are evidenced.

Effect: Phase 2’s written “next” step becomes a thin product attachment of code that already exists, instead of a new research phase. GTM remains the product-validation gate and is not deleted.

Counterargument: the September roadmap says not to add capability before real-user results. Attaching a read-only official profile can distract from GTM. The tradeoff is accepted only because the profile is already built, forbids scores, and the current UI never shows it. If the attachment cannot stay read-only, stop.

Tradeoff: Buy a Home and Property Professional stay in section C. They are not dropped.

## Critical path

### A. First usable beta

An authenticated user chooses Invest, selects an exact UK residential property, supplies or withholds finance inputs, and sees yield plus withheld default growth, unknowns, and official area context that is not a recommendation.

Already present: hub goals, `LET_INVEST` job, finance unlock, growth guard, let-results tests, and the official area panel on the signed-in exact-property page. Missing for the beta path: one browser pass that withholds finance and then supplies it.

### B. Public-release readiness

Depends on A, plus: GTM results recorded, API deployment with verified TLS, readiness checked against a non-production clone, no national import into `propertydb`, and the secondary investment-score page either removed from the truth path or labelled as a calculator that does not outrank Property Intelligence.

### C. Longer-term scope (all three journeys remain)

SDLT and cash-to-complete for Buy; Professional workspace; Opportunity Discovery only after market, area, planning, and rent evidence are sufficient; site geography that does not treat provider LAD as site LAD; calibration only after real outcomes exist.

## Ordered tasks

Estimates are engineering hours at 8 hours per day, including integration, debugging, tests, and tracker updates. They are ranges, not release dates.

| ID | Workstream | Remaining work | Reuse | Depends on | Hours | Acceptance |
|---|---|---|---|---|---|---|
| EX-001 | Area context on the exact-property page | VERIFIED 2026-12-01. Signed-in browser check recorded below. Live crosswalk table is empty, so sourced figures were not available. | `getOfficialAreaEvidenceProfile`, contract limitations, existing PI page | None | 16–24 | Met. Unknown stays null and is not shown as zero. No score or recommendation was added. |
| EX-002 | Beta browser proof | One Invest path in the browser: goal, exact property, missing finance, supplied finance. Fix only a break in that path. | Existing PI tests and growth notice | EX-001 | 16–24 | Browser notes recorded here. Defaulted future value not shown as history. |
| EX-003 | GTM evidence | Run the existing participant protocol. No new engine. | `let-invest-limited-gtm-validation.md` | EX-002 and real participants | 8 engineering plus external sessions | Results file filled from real sessions, or an explicit blocker class |
| EX-004 | Secondary score path | Stop `InvestmentResultView` and the Investment Analyst empty state from presenting a /100 score as the product conclusion. | `withholdDefaultedGrowth`, primary report copy | None, but do not block EX-001 | 8–12 | Component test: no “Investment score: n/100” on insufficient evidence |
| EX-010 | Public-release host | Deploy API and client without `rejectUnauthorized: false` as the production default. Prove `/api/ready` against a clone, not by importing national Brownfield into `propertydb`. | `readyRoutes.js`, migrations 035–039 | Hosting decision, EX-002 | 40–80 | Clone returns 200 only when listing and Brownfield schema checks pass |
| EX-020 | Development context | Disposable-database import of the known content-addressed Brownfield artifact and a live read of the Phase 3I producer. | Phase 3K guard, Phase 3I producer | Decision 017, superuser-created disposable DB | 24–40 | `propertydb` object count unchanged. Producer output labelled provider-attributed, not site location. |
| EX-030 | Buy journey | Dated SDLT / cash-to-complete from user-declared buyer status. | Decision 010, BUY job | A published rule set and tests | 80–120 | Missing status stays unknown. No timeless flat tax. |
| EX-040 | Professional journey | A guided professional workspace on the same evidence engines. | Exact-property layer | EX-002 | 80–160 | No second truth path and no free-form fact creation |
| EX-050 | Opportunity discovery | Strategy-to-evidence discovery without area scores. | Area profile, market analytics, later EX-020 | EX-001, EX-020, sufficient rent evidence | 120–200 | No rank, winner, or forecast field |

## EX-001 verification — 2026-12-01

Status: **VERIFIED** on 2026-12-01 for the acceptance criteria. The live official geography crosswalk has no imported rows, so the signed-in page correctly shows unresolved geography instead of a sourced statistic.

The existing composer is unchanged. A read adapter projects its result. `GET /api/ai/intelligence/area-evidence` requires the same bearer authentication as the other intelligence reads. The exact-property page requests it when a lookup or selected property has a postcode, and renders `OfficialAreaEvidencePanel` beside, not inside, `PostcodeIntelligencePanel`.

Representative fixture: postcode `B1 2UJ`, usual resident population `1171466`, unimported tenure family `displayState: UNKNOWN` and `value: null`.

### Files changed for EX-001

- `server/services/market/officialAreaEvidenceRead.js`
- `server/controllers/officialAreaEvidenceController.js`
- `server/routes/aiRoutes.js`
- `server/tests/officialAreaEvidenceRead.test.js`
- `client/src/services/aiService.js`
- `client/src/components/ai/OfficialAreaEvidencePanel.js`
- `client/src/components/ai/OfficialAreaEvidencePanel.css`
- `client/src/components/ai/OfficialAreaEvidencePanel.test.js`
- `client/src/pages/ai/PropertyIntelligence.js`
- Mock-only additions in the Property Intelligence page tests that render the page: `goalEntry`, `exactUnitDiscovery`, `jobSelectorFlow`, `uprnDiscovery`, `letWorkspace`, `resultsViewport`, `evidenceLegalPlacement`

Not changed: financial formulas, growth guards, Brownfield import, Decisions 017–019. `server/server.js` again calls the existing `trustLocalCa()` at startup. `server/config/trustLocalCa.js` now also installs that certificate through `tls.setDefaultCACertificates` so `fetch()` verifies against the same roots. Certificate verification is not disabled.

### Tests executed and results

| Command | Result |
|---|---|
| `node tests/officialAreaEvidenceRead.test.js` | 5 passed |
| `node tests/officialAreaEvidenceProfile.test.js` | 14 passed |
| `node tests/defaultedGrowthSafety.test.js` | 7 passed |
| Client `OfficialAreaEvidencePanel`, `IntelligenceReport.letResults`, `InvestmentGrowthNotice`, and the Property Intelligence page suites listed above | 11 suites, 53 passed |
| Client `PropertyIntelligence` test files | 17 suites, 89 passed |
| `npm run build` in `client` | Compiled successfully |
| Client `PropertyIntelligence` and `OfficialAreaEvidencePanel` tests after the workspace placement fix | 18 suites, 92 passed |

### Browser — 2026-12-01 authenticated attempt

Services left running: client at `http://localhost:3000`, API at `http://localhost:5050`, PostgreSQL already listening on port 5432. `GET /api/ready` returned HTTP 200: `ok: true`, database `up`, listing `missing: []`, brownfield `missing: []`. API boot did not log a schema migration apply.

`http://localhost:3000/ai-services/property-intelligence` redirected to `http://localhost:3000/login`. The sign-in form showed Email, Password, Sign in, and Continue with Google. No credentials were entered. The official area panel was not shown. The login page recorded no `/api/` resource requests and no failed resource entries. Desktop and mobile checks of the panel were not possible.

Unauthenticated `GET /api/ai/intelligence/area-evidence?postcode=B1%202UJ` returned HTTP 401 `{"success":false,"message":"Authentication required. Please log in to use AI Property Services."}`.

No documented development password exists in the repository docs or README. There is no development authentication bypass. The configured admin email is not a user row. `setup-admin` was not run. No password, token, or account identifier was used or recorded.

### Google OAuth token exchange — 2026-12-01

Confirmed root cause: Avast Web/Mail Shield re-signs outbound HTTPS. Node’s default trust store then rejects `oauth2.googleapis.com` with `UNABLE_TO_VERIFY_LEAF_SIGNATURE` while passport-oauth2 is requesting the access token. The certificate issuer is `Avast Web/Mail Shield Root`. DNS resolves to Google addresses, no HTTP(S) proxy is set, and `NODE_TLS_REJECT_UNAUTHORIZED` is unset. Client ID shape, secret presence, and callback `http://localhost:5050/api/auth/google/callback` are consistent. The PostgreSQL pool was not the cause: development uses `ssl: false`, and the production `rejectUnauthorized: false` setting is not applied in this environment.

The working tree had removed the existing `trustLocalCa()` call from `server/server.js`. That call adds the gitignored local scanning certificate to Node’s public roots. It does not disable certificate verification. Restoring it makes the same TLS connection `authorized: true`. An empty POST to `https://oauth2.googleapis.com/token` then returns HTTP 400 instead of a socket error. The API was restarted and logged `Local HTTPS scanning certificate trusted for outbound requests`. `GET /api/ready` returned HTTP 200. `GET /api/auth/google?redirectTo=/ai-services/property-intelligence` redirects to `accounts.google.com` with the localhost callback and the property-intelligence return path. The Google sign-in page loaded. The consent step is still manual, so a completed login is not yet recorded.

### Signed-in browser check — 2026-12-01

The existing Google session was used. No token was printed and no authentication control was bypassed. Property #155, 30 Bordesley Street, Birmingham, B5 5PH, was selected on `/ai-services/property-intelligence`.

`GET /api/ai/intelligence/area-evidence` returned HTTP 200. `official_geography_crosswalk` has 0 rows. The response for B5 5PH had `geographyResolved: false`, subject postcode `B5 5PH`, no local-authority or UKHPI code, and one family, `geography`, with `displayState: UNKNOWN`, `value: null`, and the statement that the evidence is missing or not imported and is not zero. No forbidden score, rank, recommendation, forecast, or rental-demand field was present. The same response shape was returned for B1 2UJ.

The panel is visible on the exact-property workspace after Property details and before the Let / Invest assessment. It repeats the B5 5PH postcode, says geography was not resolved, and does not invent an authority. Source and reference period are omitted because they are not available. Desktop at 1280×900 shows one evidence card. Mobile at 390×844 shows that card in a single column. The property header, property details, and Let / Invest block remain. That block says missing inputs stay not assessed and never zero. No investment score and no future-value figure were shown. Analyse was not run.

Browser calls to preview, history, area evidence, and legal evidence returned HTTP 200. No page exception was recorded. The search-stage copy of the panel remains beside `PostcodeIntelligencePanel`; the selected-property and results views now keep their own copy, because the search section unmounts once a property or report is open.

### Authentication and TLS

Google token exchange failed with `UNABLE_TO_VERIFY_LEAF_SIGNATURE` because Avast Web/Mail Shield re-signs HTTPS and the startup call to `trustLocalCa()` had been removed. Restoring that call fixed the `https` module. Node `fetch()` does not use `https.globalAgent`, so PropertyData requests still failed with the same code until `tls.setDefaultCACertificates` was given the public roots plus the local scanner certificate. After that, empty requests to `oauth2.googleapis.com` and `api.propertydata.co.uk` returned HTTP 400 rather than a certificate error. `NODE_TLS_REJECT_UNAUTHORIZED` is unset. Verification stays enabled.

Remaining limitations: trusting the Avast root means that scanner can observe this machine’s outbound HTTPS, including provider calls. The production database pool still sets `rejectUnauthorized: false` when `NODE_ENV=production`; this development process does not. `AuthContext` still writes the bearer token to the browser console. That logging was already present and was not changed.

### Remaining product limitation

- A sourced population, deprivation, tenure, or market figure cannot appear until the official area tables are imported. The signed-in page does not turn that gap into zero.
- The panel does not replace `PostcodeIntelligencePanel`.
- Historical index change, when sufficient, is labelled as derived UKHPI movement, not a forecast. That state was not present in the live store.

## Owner-approved frontend adjustment — 2026-12-01

The product owner approved a frontend transformation toward a simpler AI-first experience. This does not change the UK Property Decision Intelligence Platform vision, the three journeys, or the evidence rules. EX-002 remains required and was not started. Official geography is still unavailable because `official_geography_crosswalk` has 0 rows. The investor screen says so and does not invent statistics.

Design specification: `docs/FRONTEND_DESIGN_SPEC.md`.

| ID | Scope | Status |
|---|---|---|
| FE-01 | Shared tokens and application shell | Implemented 2026-12-01. Awaiting visual approval. |
| FE-02 | AI Investor five-card landing page at `/ai-services` | Replaced 2026-12-06 by the owner-approved design. Implemented and browser-verified. Awaiting product-owner approval. |
| FE-03 | Home, authentication, and dashboard | Not started |
| FE-04 | Remaining AI workspaces and property pages | Not started |
| FE-05 | Reports, history, account, and secondary pages | Not started |
| FE-06 | Whole-app responsive and regression verification | Not started |

### Files changed for FE-01 and FE-02

- `client/src/styles/tokens.css`
- `client/src/index.js`
- `client/src/config/aiNavigation.js`
- `client/src/components/ai/AiWorkspaceLayout.js`
- `client/src/components/ai/AiWorkspaceLayout.css`
- `client/src/App.js`
- `client/src/pages/ai/AiInvestor.js`
- `client/src/pages/ai/AiInvestor.css`
- `client/src/pages/ai/AiInvestor.test.js`
- Navigation assertions in `AiHub.goalEntry.test.js` and `PropertyIntelligence.visualClarity.test.js`

Preserved: authentication, exact-property analysis, buy and sell jobs, saved history, pricing, public property search, and the direct URLs for valuation, rent, portfolio, listing writer, buyer match, and activity. No backend engine was changed.

### Verification

| Check | Result |
|---|---|
| `AiInvestor` and `AiHub.goalEntry` tests | 2 suites, 11 passed |
| Shell and visual-clarity tests | Passed before the final spacing adjustment |
| `npm run build` in `client` | Compiled successfully. Main JS 266.81 kB gzip, CSS 98.05 kB gzip |
| Desktop 1440×900 and 1280×800 | AI Investor shows the question, input, send button, and four suggestions. No property, finance, or evidence forms. No horizontal overflow. |
| Mobile 390×844 | Suggestions stack. Menu opens a drawer with the same six destinations. No horizontal overflow. |
| Find investment areas | States that area ranking is not available and geography is not imported. |
| Analyse a property | Leaves the investor screen. Unsigned session is sent to the existing sign-in page. |
| Failed page resources | None recorded on the investor screen. |

The 2026-12-01 chat-style investor screen above was superseded on 2026-12-06.

### FE-02 landing page and route cleanup — 2026-12-06

The owner-approved five-card page now lives at `/ai-services`. Product scope and future capability definitions are recorded as Decision 020 in `docs/PRODUCT_DECISIONS.md`. The client runs on port 3002.

Removed as competing entry points: `AiHub.js`, `AiHub.css`, `AiHub.goalEntry.test.js`, the chat-style `AiInvestor` screen, and the unused `AiServicesLanding.js` and `AiServicesLanding.css`. The duplicate Home sidebar item was removed, and AI Investor now points to `/ai-services`. `/ai-services/investor` redirects to `/ai-services`.

| Card | Destination | State |
|---|---|---|
| Find Property with AI | `/ai-services/investor/find-property` | Not available yet |
| Discover Opportunities | `/ai-services/investor/discover` | Not available yet |
| Compare Strategies | `/ai-services/investor/compare` | Not available yet |
| Analyse Property | `/ai-services/property-intelligence?decisionJob=LET_INVEST` | Working. Signed-out users go to sign-in. |
| Start Property Business | `/ai-services/investor/property-business` | Not available yet |

Files changed: `client/src/App.js`, `client/src/config/aiNavigation.js`, `client/src/styles/tokens.css`, `client/src/components/ai/AiWorkspaceLayout.css`, `client/src/pages/ai/AiInvestor.js`, `AiInvestor.css`, `AiInvestor.test.js`, new `AiInvestorCapability.js`, a comment in `PropertyIntelligence.js`, test sources `PropertyIntelligence.visualClarity.test.js`, `PropertyIntelligence.searchInputContrast.test.js`, `financeUiFreeze.test.js`, and `server/tests/propertyIntelligenceSubjectAnalyseAccess.test.js`. No backend code, endpoint, migration, or dependency was added.

Shell fixes found during verification: the body's top margin collapsed through the shell and caused a 56px page scroll, fixed with `display: flow-root`. The Collapse sidebar button had no visible keyboard focus, so a focus ring was added.

| Check | Result |
|---|---|
| Affected client tests | 5 suites, 34 passed |
| Full client suite | 59 of 61 suites passed. 4 failures are in `OnePropertyDossier.test.js` and `LetInvestPropertyCase.test.js`, in property-workspace code not touched by this task. |
| Touched server test | 1 passed |
| Production build | Compiled successfully |
| 1440×900 and 1280×800 | Primary card full width, 2×2 grid, no vertical or horizontal scroll, one `h1`, AI Investor active in the sidebar |
| 390×844 | One column, no horizontal overflow, cards at least 150px tall |
| Keyboard | Tab order is shell, then the five cards in reading order. Each card shows a focus ring and opens with Enter. |
| Unavailable destinations | Each shows "Not available yet" and a specific limitation. No result is simulated. |
| Legacy URL | `/ai-services/investor` redirects to `/ai-services` |
| Console | One pre-existing error: the Bootstrap CDN stylesheet fails its integrity check, most likely because the local HTTPS scanner rewrites it. No error from this page. |

#### Re-verification — 2026-12-07

Checked in the browser against the running client at `http://localhost:3002/ai-services`. No code was changed.

| Check | Result |
|---|---|
| Content at 1440×900, 1280×800, 390×844 | One `h1` "AI Investor", the approved subtitle, exactly five cards and five links in the page body, and the approved footer. No input, text area, select, or form. |
| Legacy UI | No goal list, no "AI Property Advisor" or "What would you like…" text, no chat field, no old landing markup. The sidebar shows AI Investor (active), AI Home Buyer, Properties, Saved Research, and Settings. |
| Layout | 2 columns and no scroll at both desktop sizes. 1 column on mobile. No horizontal overflow at any size. |
| Card navigation (real clicks) | Find Property with AI, Discover Opportunities, Compare Strategies, and Start Property Business each open their own page with the matching title and a "Not available yet" limitation. Signed out, Analyse Property goes to `/login` through the existing protected route. |
| Redirects | `/ai-services/investor` and `/ai-services/investor/unknown` go to `/ai-services`. The back link returns to `/ai-services`. No page errors. |
| `AiInvestor` and `AiWorkspaceLayout` tests | 2 suites passed |

Earlier note (2026-12-07 re-verification): two failing suites (`OnePropertyDossier.test.js`, `LetInvestPropertyCase.test.js`) were attributed to pre-FE-02 exact-property/report work. That report and exact-property work is now in `0eff10e`. Re-run those suites before treating the failures as current. FE-02 itself remains awaiting product-owner approval and does not expand into FE-03.

## Single next task

Product owner inspects `http://localhost:3002/ai-services` and approves or rejects the FE-02 landing page. Do not start FE-03, the four unbuilt investor workspaces, or EX-002 from this note.

## Completed work recorded from this baseline

| Item | Verification |
|---|---|
| Phase 1C official transaction analytics | Master state, commit `e14cb5d` |
| Area profile composer | 14 tests passed 2026-11-20 |
| Defaulted growth gate on the working tree | 7 server tests passed 2026-11-20 |
| Growth notice and journey-progress units | 7 client tests passed 2026-11-20 |
| LET results render, including growth notice | 13 client tests passed 2026-11-20 |
| PostgreSQL readiness endpoint | 11 tests passed 2026-11-20. Live disposable proof of 8 Nov 2026 was not repeated and its databases were dropped. |
| Brownfield schema readiness | 6 tests passed 2026-11-20 |
| EX-001 official area panel | VERIFIED 2026-12-01. Signed-in property #155, postcode B5 5PH, showed the panel as Unknown rather than zero. Area-evidence HTTP 200. Geography crosswalk has 0 rows. Affected client tests: 18 suites, 92 passed. |
