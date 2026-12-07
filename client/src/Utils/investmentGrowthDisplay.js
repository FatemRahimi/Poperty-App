/**
 * Copy for investment growth. Observed history and scenario assumptions stay separate.
 * A missing series is Unknown. It is never described as 0% performance.
 */
export function describeInvestmentGrowth(metrics, scenarios) {
  if (!metrics || typeof metrics !== 'object') return '';
  const observed = metrics.observedGrowth;
  const growth = metrics.growthEvidence;
  if (!observed && !growth && !scenarios) return '';

  const parts = [];
  if (observed?.state === 'OBSERVED' && observed.value != null && observed.evidenceClass === 'OBSERVED') {
    const period = observed.period ? ` (${observed.period})` : '';
    parts.push(
      `Observed historical growth: ${observed.value}%${period}. Source: ${observed.source}. This is not a future-value scenario.`
    );
  } else {
    parts.push('Observed historical growth: UNKNOWN. Missing growth is not zero.');
  }

  if (growth?.presented && growth.notFact) {
    parts.push('ASSUMPTION: future value uses the supplied appreciation and holding period. It is not observed historical performance.');
  } else if (growth && growth.presented === false) {
    parts.push('Default appreciation and holding period are not shown as price growth.');
  }

  if (scenarios?.available === false) {
    parts.push('Hypothetical scenarios were not generated from missing growth assumptions.');
  } else if (scenarios && (scenarios.evidenceClass === 'SCENARIO' || scenarios.notObservedEvidence)) {
    parts.push('Hypothetical scenario outputs are not observed historical performance.');
  }

  return parts.join(' ');
}
