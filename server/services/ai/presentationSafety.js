/**
 * Presentation gates. Financial formulas are not modified here.
 * Defaulted price growth is withheld. Scenario blocks are labelled assumptions.
 */

function suppliedSource(row) {
  if (!row) return false;
  return row.source === 'user_supplied' || row.source === 'property_data' || row.source === 'provider';
}

function growthInputsSupplied(metrics) {
  const assumptions = metrics?.assumptionCoverage?.assumptions || {};
  return {
    appreciationSupplied: suppliedSource(assumptions.expectedAppreciation),
    holdingSupplied: suppliedSource(assumptions.holdingPeriod),
  };
}

function observedGrowthEvidence(metrics) {
  const row = metrics?.observedHistoricalGrowth;
  const value = Number(row?.value);
  const source = typeof row?.source === 'string' ? row.source.trim() : '';
  if (
    row
    && row.state === 'OBSERVED'
    && row.evidenceClass === 'OBSERVED'
    && source
    && Number.isFinite(value)
  ) {
    return {
      state: 'OBSERVED',
      value,
      evidenceClass: 'OBSERVED',
      notFact: false,
      source,
      period: row.period || null,
      reason: 'Observed historical growth is separate from any appreciation scenario.',
    };
  }
  return {
    state: 'UNKNOWN',
    value: null,
    evidenceClass: 'UNKNOWN',
    notFact: true,
    reason: 'No observed historical price-growth series is attached. Missing growth is unknown, not zero.',
  };
}

function withObservedGrowth(metrics, next) {
  return {
    ...next,
    observedGrowth: observedGrowthEvidence(metrics),
  };
}

function withholdDefaultedGrowth(metrics) {
  if (!metrics || typeof metrics !== 'object') return metrics;
  const { appreciationSupplied, holdingSupplied } = growthInputsSupplied(metrics);
  if (appreciationSupplied && holdingSupplied) {
    return withObservedGrowth(metrics, {
      ...metrics,
      growthEvidence: {
        presented: true,
        evidenceClass: 'ASSUMPTION',
        notFact: true,
        reason: 'Appreciation and holding period were supplied. The resulting future value is a scenario assumption, not observed historical performance.',
      },
    });
  }
  return withObservedGrowth(metrics, {
    ...metrics,
    futureValue: null,
    equityGain: null,
    totalCashFlow: null,
    equityMultiple: null,
    growthEvidence: {
      presented: false,
      state: 'not_evidence',
      evidenceClass: 'ASSUMPTION',
      notFact: true,
      reason: 'Price growth is not decision evidence because appreciation or holding period was not supplied. Defaults of 0% and 5 years are not facts.',
    },
  });
}

function labelScenarioBlock(scenarios) {
  if (!scenarios || typeof scenarios !== 'object') return scenarios;
  if (scenarios.available === false) {
    return { ...scenarios, evidenceClass: 'UNKNOWN', notFact: true };
  }
  const labelled = { ...scenarios, evidenceClass: 'SCENARIO', notFact: true, notObservedEvidence: true };
  ['conservative', 'base', 'optimistic'].forEach((key) => {
    if (labelled[key] && typeof labelled[key] === 'object') {
      labelled[key] = {
        ...labelled[key],
        evidenceClass: 'SCENARIO',
        notFact: true,
      };
    }
  });
  return labelled;
}

function withholdScenarioGrowth(row, { appreciationSupplied, holdingSupplied }) {
  if (!row || typeof row !== 'object') return row;
  const next = { ...row, evidenceClass: 'SCENARIO', notFact: true };
  if (!appreciationSupplied || !holdingSupplied) {
    next.futureValue = null;
    next.equityGain = null;
    next.futureValueWithheld = {
      presented: false,
      evidenceClass: 'ASSUMPTION',
      reason: 'Future value is withheld because appreciation or holding period was not supplied.',
    };
  }
  return next;
}

function presentInvestmentGrowth(investment) {
  if (!investment || typeof investment !== 'object' || investment.partial) return investment;
  const next = { ...investment };
  if (next.metrics) next.metrics = withholdDefaultedGrowth(next.metrics);
  if (next.scenarios) {
    const flags = growthInputsSupplied(next.metrics);
    const scenarios = { ...next.scenarios };
    if (scenarios.available !== false) {
      ['conservative', 'base', 'optimistic'].forEach((key) => {
        if (scenarios[key] && typeof scenarios[key] === 'object') {
          scenarios[key] = withholdScenarioGrowth(scenarios[key], flags);
        }
      });
    }
    next.scenarios = labelScenarioBlock(scenarios);
  }
  return next;
}

module.exports = {
  withholdDefaultedGrowth,
  labelScenarioBlock,
  withholdScenarioGrowth,
  growthInputsSupplied,
  presentInvestmentGrowth,
};
