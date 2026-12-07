/**
 * EX-001 — official area evidence read projection.
 * No live database. Run: node tests/officialAreaEvidenceRead.test.js
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const { getOfficialAreaEvidenceProfile } = require('../services/market/officialAreaEvidenceProfile');
const {
  presentOfficialAreaEvidence,
  readOfficialAreaEvidence,
} = require('../services/market/officialAreaEvidenceRead');
const { createOfficialAreaEvidenceHandler } = require('../controllers/officialAreaEvidenceController');
const { FORBIDDEN_PROFILE_INFERENCE_KEYS } = require('../architecture/officialAreaEvidenceProfileContract');
const { createMemoryGeographyStore } = require('../services/market/geographyCrosswalkStore');
const { ingestGeographyCsv } = require('../services/market/ingestGeographyCrosswalk');
const { createMemoryUkhpiStore } = require('../services/market/ukhpiStore');
const { createMemoryOfficialSaleStore } = require('../services/market/officialSaleTransactionRepository');
const { ingestIod2025Lad } = require('../services/market/ingestIod2025Lad');
const { ingestOnsMyeLadPopulation } = require('../services/market/ingestOnsMyeLadPopulation');
const { ingestCensus2021Ts054Tenure } = require('../services/market/ingestCensus2021Ts054Tenure');
const { createMemoryCensus2021Ts054TenureStore } = require('../services/market/census2021Ts054TenureStore');

const GEO_HEADER = 'postcode,countrycode,countryname,localauthoritycode,localauthorityname,ukhpigeographycode,ukhpigeographyname';
const IOD_FIXTURE = fs.readFileSync(path.join(__dirname, 'fixtures/iod2025-file10-imd-min.csv'), 'utf8');
const POP_FIXTURE = fs.readFileSync(path.join(__dirname, 'fixtures/ons-mye-ltla-population-min.csv'), 'utf8');
const TENURE_FIXTURE = fs.readFileSync(path.join(__dirname, 'fixtures/census2021-ts054-tenure-min.csv'), 'utf8');

let passed = 0;

function test(name, fn) {
  return Promise.resolve()
    .then(fn)
    .then(() => {
      passed += 1;
      console.log(`ok ${name}`);
    })
    .catch((error) => {
      console.error(`FAIL ${name}`);
      console.error(error);
      process.exitCode = 1;
    });
}

async function stores() {
  const geographyStore = createMemoryGeographyStore();
  await ingestGeographyCsv(
    [GEO_HEADER, 'B1 2UJ,E92000001,England,E08000025,Birmingham,E08000025,Birmingham'].join('\n'),
    { store: geographyStore, releaseLabel: '2024-02' }
  );
  const ukhpiStore = createMemoryUkhpiStore();
  const saleStore = createMemoryOfficialSaleStore();
  const iodStore = (await ingestIod2025Lad({ csvText: IOD_FIXTURE })).store;
  const populationStore = (await ingestOnsMyeLadPopulation({ csvText: POP_FIXTURE })).store;
  const tenureStore = (await ingestCensus2021Ts054Tenure({ csvText: TENURE_FIXTURE })).store;
  return { geographyStore, ukhpiStore, saleStore, populationStore, iodStore, tenureStore };
}

function family(evidence, id) {
  return evidence.families.find((item) => item.id === id);
}

function assertNoForbidden(evidence) {
  const blob = JSON.stringify(evidence);
  FORBIDDEN_PROFILE_INFERENCE_KEYS.forEach((key) => {
    assert.strictEqual(new RegExp(`"${key}"`).test(blob), false, key);
  });
}

(async () => {
  await test('an unimported tenure family is UNKNOWN and not zero', async () => {
    const bound = await stores();
    const evidence = await readOfficialAreaEvidence({
      postcode: 'B1 2UJ',
      stores: { ...bound, tenureStore: createMemoryCensus2021Ts054TenureStore() },
      asOf: '2026-06-15',
      generatedAt: '2026-10-20T12:00:00.000Z',
    });
    const tenure = family(evidence, 'housing.tenure');
    const population = family(evidence, 'population');
    assert.strictEqual(tenure.displayState, 'UNKNOWN');
    assert.strictEqual(tenure.value, null);
    assert.match(tenure.statement, /not zero/i);
    assert.doesNotMatch(tenure.statement, /\b0\b/);
    assert.strictEqual(population.displayState, 'SUFFICIENT');
    assert.strictEqual(population.value, 1171466);
    assert.match(population.statement, /1171466/);
    assert.strictEqual(population.source != null, true);
    assertNoForbidden(evidence);
  });

  await test('missing geography does not compose family values', async () => {
    const evidence = presentOfficialAreaEvidence(await getOfficialAreaEvidenceProfile({
      postcode: null,
      generatedAt: '2026-10-20T12:00:00.000Z',
    }));
    assert.strictEqual(evidence.geographyResolved, false);
    assert.strictEqual(evidence.families.length > 0, true);
    evidence.families.forEach((item) => {
      assert.strictEqual(item.displayState, 'UNKNOWN');
      assert.strictEqual(item.value, null);
    });
    assertNoForbidden(evidence);
  });

  await test('a resolved profile keeps geography codes distinct', async () => {
    const evidence = await readOfficialAreaEvidence({
      postcode: 'b1 2uj',
      stores: await stores(),
      asOf: '2026-06-15',
      generatedAt: '2026-10-20T12:00:00.000Z',
    });
    assert.strictEqual(evidence.subject.localAuthorityCode, 'E08000025');
    assert.strictEqual(evidence.subject.ukhpiGeographyCode, 'E08000025');
    const geography = family(evidence, 'geography');
    assert.match(geography.statement, /different identities/i);
    assert.strictEqual(evidence.limitations.length > 0, true);
  });

  await test('the handler rejects a missing postcode and hides read failures', async () => {
    const handler = createOfficialAreaEvidenceHandler({
      read: async () => {
        throw new Error('postgres://secret@propertydb/password');
      },
    });
    const missing = await new Promise((resolve) => {
      const res = {
        status(code) { this.code = code; return this; },
        json(body) { resolve({ code: this.code, body }); },
      };
      handler({ query: {} }, res);
    });
    assert.strictEqual(missing.code, 400);
    assert.strictEqual(missing.body.code, 'postcode_required');

    const failed = await new Promise((resolve) => {
      const res = {
        status(code) { this.code = code; return this; },
        json(body) { resolve({ code: this.code, body }); },
      };
      handler({ query: { postcode: 'B1 2UJ' } }, res);
    });
    assert.strictEqual(failed.code, 503);
    assert.strictEqual(failed.body.code, 'area_evidence_unavailable');
    assert.strictEqual(JSON.stringify(failed.body).includes('propertydb'), false);
    assert.strictEqual(JSON.stringify(failed.body).includes('password'), false);
  });

  await test('the intelligence route registers the read behind authentication', () => {
    const routes = fs.readFileSync(path.join(__dirname, '../routes/aiRoutes.js'), 'utf8');
    assert.match(routes, /intelligence\/area-evidence',\s*authenticateAI,\s*officialAreaEvidenceHandler/);
  });

  if (process.exitCode) {
    console.error(`officialAreaEvidenceRead: ${passed} passed, with failures`);
    process.exit(process.exitCode);
  }
  console.log(`officialAreaEvidenceRead: ${passed} passed`);
})();
