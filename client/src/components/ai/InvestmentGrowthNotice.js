import React from 'react';
import { describeInvestmentGrowth } from '../../Utils/investmentGrowthDisplay';

function assumptionFutureValue(metrics) {
  const growth = metrics?.growthEvidence;
  if (!growth?.presented || !growth.notFact || growth.evidenceClass !== 'ASSUMPTION') return null;
  const value = Number(metrics.futureValue);
  if (!Number.isFinite(value)) return null;
  return value;
}

export default function InvestmentGrowthNotice({ metrics, scenarios }) {
  const text = describeInvestmentGrowth(metrics, scenarios);
  const futureValue = assumptionFutureValue(metrics);
  if (!text && futureValue == null) return null;
  return (
    <div data-testid="investment-growth-evidence">
      {text ? <p className="pi-muted">{text}</p> : null}
      {futureValue != null ? (
        <p data-testid="investment-future-value">
          <span data-testid="investment-future-value-class">ASSUMPTION</span>
          {' '}Future value £{futureValue.toLocaleString()} — not observed historical performance.
        </p>
      ) : null}
    </div>
  );
}
