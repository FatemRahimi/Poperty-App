import React from 'react';
import { render, screen } from '@testing-library/react';
import InvestmentGrowthNotice from './InvestmentGrowthNotice';

describe('Investment growth notice', () => {
  test('missing growth stays unknown and defaulted growth is not performance', () => {
    render(
      <InvestmentGrowthNotice
        metrics={{
          observedGrowth: { state: 'UNKNOWN', value: null, evidenceClass: 'UNKNOWN' },
          growthEvidence: { presented: false, notFact: true, evidenceClass: 'ASSUMPTION' },
          futureValue: null,
          equityGain: 0,
          totalCashFlow: 0,
          equityMultiple: 1,
        }}
        scenarios={{ available: false, evidenceClass: 'UNKNOWN', notFact: true }}
      />
    );
    const note = screen.getByTestId('investment-growth-evidence');
    expect(note).toHaveTextContent('Observed historical growth: UNKNOWN');
    expect(note).toHaveTextContent('Missing growth is not zero');
    expect(note).toHaveTextContent('Default appreciation and holding period are not shown as price growth');
    expect(note).toHaveTextContent('Hypothetical scenarios were not generated');
    expect(screen.queryByTestId('investment-future-value')).not.toBeInTheDocument();
    expect(note).not.toHaveTextContent('Equity gain');
    expect(note).not.toHaveTextContent('Equity multiple');
    expect(note).not.toHaveTextContent('0%');
  });

  test('a supplied appreciation scenario stays labelled as an assumption', () => {
    render(
      <InvestmentGrowthNotice
        metrics={{
          observedGrowth: { state: 'UNKNOWN', value: null, evidenceClass: 'UNKNOWN' },
          growthEvidence: { presented: true, notFact: true, evidenceClass: 'ASSUMPTION' },
          futureValue: 220000,
        }}
        scenarios={{ evidenceClass: 'SCENARIO', notFact: true, notObservedEvidence: true }}
      />
    );
    const note = screen.getByTestId('investment-growth-evidence');
    expect(note).toHaveTextContent('UNKNOWN');
    expect(screen.getByTestId('investment-future-value-class')).toHaveTextContent('ASSUMPTION');
    expect(screen.getByTestId('investment-future-value')).toHaveTextContent('£220,000');
    expect(screen.getByTestId('investment-future-value')).toHaveTextContent('not observed historical performance');
    expect(note).toHaveTextContent('Hypothetical scenario outputs are not observed historical performance');
    expect(note).not.toHaveTextContent('Equity gain');
  });

  test('observed historical growth stays distinct from a scenario', () => {
    render(
      <InvestmentGrowthNotice
        metrics={{
          observedGrowth: {
            state: 'OBSERVED',
            value: 3.2,
            evidenceClass: 'OBSERVED',
            source: 'UKHPI local authority series',
            period: '2024',
          },
          growthEvidence: { presented: true, notFact: true, evidenceClass: 'ASSUMPTION' },
        }}
      />
    );
    const note = screen.getByTestId('investment-growth-evidence');
    expect(note).toHaveTextContent('Observed historical growth: 3.2%');
    expect(note).toHaveTextContent('UKHPI local authority series');
    expect(note).toHaveTextContent('not a future-value scenario');
    expect(note).toHaveTextContent('not observed historical performance');
  });

  test('renders nothing when growth evidence is absent', () => {
    const { container } = render(<InvestmentGrowthNotice metrics={{ grossYield: 5 }} />);
    expect(container).toBeEmptyDOMElement();
  });
});
