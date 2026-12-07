/**
 * Defaulted price growth must not be presented as observed performance.
 */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { calculateInvestmentMetrics, buildDetailedScenarios, buildScenarios } = require('../services/ai/financialEngine');
const {
  withholdDefaultedGrowth,
  presentInvestmentGrowth,
} = require('../services/ai/presentationSafety');

const base = { purchasePrice: 200000, expectedRent: 1000 };

function run(name, fn) {
  try {
    fn();
    console.log(`✓ ${name}`);
  } catch (error) {
    console.error(`✗ ${name}`);
    console.error(error);
    process.exitCode = 1;
  }
}

run('missing appreciation stays unknown and does not become zero growth', () => {
  const raw = calculateInvestmentMetrics(base);
  assert.ok(raw.futureValue != null);
  const guarded = withholdDefaultedGrowth(raw);
  assert.strictEqual(guarded.futureValue, null);
  assert.strictEqual(guarded.equityGain, null);
  assert.strictEqual(guarded.totalCashFlow, null);
  assert.strictEqual(guarded.equityMultiple, null);
  assert.strictEqual(guarded.observedGrowth.state, 'UNKNOWN');
  assert.strictEqual(guarded.observedGrowth.value, null);
  assert.strictEqual(guarded.growthEvidence.presented, false);
  assert.notStrictEqual(guarded.grossYield, null);
  assert.strictEqual(guarded.grossYield, raw.grossYield);
});

run('supplied appreciation remains a labelled assumption, not observed history', () => {
  const guarded = withholdDefaultedGrowth(calculateInvestmentMetrics({
    ...base,
    expectedAppreciation: 2,
    holdingPeriod: 5,
  }));
  assert.ok(guarded.futureValue != null);
  assert.notStrictEqual(guarded.futureValue, 200000);
  assert.strictEqual(guarded.growthEvidence.presented, true);
  assert.strictEqual(guarded.growthEvidence.notFact, true);
  assert.strictEqual(guarded.growthEvidence.evidenceClass, 'ASSUMPTION');
  assert.strictEqual(guarded.observedGrowth.state, 'UNKNOWN');
  assert.ok(/not observed historical performance/i.test(guarded.growthEvidence.reason));
});

run('an explicit observed series stays distinct from the scenario future value', () => {
  const raw = calculateInvestmentMetrics({
    ...base,
    expectedAppreciation: 2,
    holdingPeriod: 5,
  });
  raw.observedHistoricalGrowth = {
    state: 'OBSERVED',
    evidenceClass: 'OBSERVED',
    value: 3.2,
    source: 'UKHPI local authority series',
    period: '2024',
  };
  const guarded = withholdDefaultedGrowth(raw);
  assert.strictEqual(guarded.observedGrowth.state, 'OBSERVED');
  assert.strictEqual(guarded.observedGrowth.value, 3.2);
  assert.strictEqual(guarded.observedGrowth.evidenceClass, 'OBSERVED');
  assert.notStrictEqual(guarded.observedGrowth.value, guarded.futureValue);
  assert.strictEqual(guarded.growthEvidence.evidenceClass, 'ASSUMPTION');
});

run('a scenario appreciation number cannot be relabelled as observed history', () => {
  const raw = calculateInvestmentMetrics({
    ...base,
    expectedAppreciation: 2,
    holdingPeriod: 5,
  });
  raw.observedHistoricalGrowth = {
    state: 'OBSERVED',
    evidenceClass: 'ASSUMPTION',
    value: raw.futureValue,
    source: 'expectedAppreciation',
  };
  const guarded = withholdDefaultedGrowth(raw);
  assert.strictEqual(guarded.observedGrowth.state, 'UNKNOWN');
  assert.strictEqual(guarded.observedGrowth.value, null);
});

run('property-intelligence scenarios withhold defaulted future value and keep yield', () => {
  const metrics = calculateInvestmentMetrics(base);
  const guarded = presentInvestmentGrowth({
    metrics,
    scenarios: buildDetailedScenarios(base),
  });
  assert.strictEqual(guarded.metrics.futureValue, null);
  assert.strictEqual(guarded.metrics.grossYield, metrics.grossYield);
  assert.strictEqual(guarded.scenarios.evidenceClass, 'SCENARIO');
  assert.strictEqual(guarded.scenarios.notObservedEvidence, true);
  ['conservative', 'base', 'optimistic'].forEach((key) => {
    assert.strictEqual(guarded.scenarios[key].futureValue, null);
    assert.strictEqual(guarded.scenarios[key].notFact, true);
    assert.strictEqual(guarded.scenarios[key].yield, buildDetailedScenarios(base)[key].yield);
  });
});

run('supplied scenario future value stays available and is not called observed', () => {
  const input = { ...base, expectedAppreciation: 2, holdingPeriod: 5 };
  const guarded = presentInvestmentGrowth({
    metrics: calculateInvestmentMetrics(input),
    scenarios: buildScenarios(input),
  });
  assert.ok(guarded.scenarios.base.futureValue != null);
  assert.strictEqual(guarded.scenarios.base.evidenceClass, 'SCENARIO');
  assert.strictEqual(guarded.scenarios.notFact, true);
  assert.strictEqual(guarded.metrics.observedGrowth.state, 'UNKNOWN');
});

run('the property intelligence engine applies the growth gate', () => {
  const engine = fs.readFileSync(
    path.join(__dirname, '../services/ai/propertyIntelligenceEngine.js'),
    'utf8'
  );
  assert.ok(engine.includes('presentInvestmentGrowth(investment)'));
  assert.ok(!engine.includes('listingUprn: preview.property?.uprn'));
});

if (process.exitCode) {
  process.exit(process.exitCode);
}
console.log('defaultedGrowthSafety.test.js — all passed');
