import React from 'react';
import { render, screen } from '@testing-library/react';
import fs from 'fs';
import path from 'path';
import IntelligenceReport from './IntelligenceReport';

/**
 * LET results contract against the current IntelligenceReport → LetInvestResultsPanel wiring.
 * Does not remount the orphan LetInvestPropertyCase component.
 * Overlaps with IntelligenceReport.letResults.test.js are avoided; this file keeps
 * residual behavioral checks (zero-as-unassessed, BUY/SELL branch, PI page gates, ordering).
 */

jest.mock('../../services/aiService', () => ({
  getSubjectPropertyAttributes: jest.fn(async () => ({ success: true, attributes: {} })),
  putSubjectPropertyAttributes: jest.fn(async () => ({ success: true, attributes: {} })),
}));

function letReport(extra = {}) {
  return {
    analysisDate: '2026-08-25T12:00:00.000Z',
    property: { title: '2 bed terrace', address: '14 Example Street', property_type: 'Flat' },
    confidence: { level: 'Low' },
    decisionJob: 'LET_INVEST',
    residentialDecisionContext: { decisionJob: 'LET_INVEST' },
    personalDecision: {
      profile: 'landlord',
      available: true,
      score: 58,
      explanation: {
        overall: 'The letting case depends on rent evidence and a missing service charge.',
      },
    },
    decisionWorkspace: {
      decisionJob: 'LET_INVEST',
      copy: {
        headline: 'You are assessing this property to LET / INVEST',
        notAdvice: 'This is not financial, investment, or legal advice.',
      },
      keyIntelligence: [],
      unresolved: [],
      findings: [],
      nextActions: [],
      missingUnderwritingInputs: { items: [] },
      ...(extra.workspace || {}),
    },
    decisionIntelligence: extra.decisionIntelligence,
    investment: extra.investment,
    financeRequest: extra.financeRequest,
    marketIntelligence: extra.marketIntelligence,
    legalTitleDomain: extra.legalTitleDomain,
  };
}

describe('LET / INVEST results panel contract (via IntelligenceReport)', () => {
  test('wires LetInvestResultsPanel — not the orphan property-case article', () => {
    const reportSrc = fs.readFileSync(path.join(__dirname, 'IntelligenceReport.js'), 'utf8');
    expect(reportSrc).toMatch(/import LetInvestResultsPanel from '\.\/LetInvestResultsPanel'/);
    expect(reportSrc).toMatch(/<LetInvestResultsPanel/);
    expect(reportSrc).not.toMatch(/import LetInvestPropertyCase/);
    expect(reportSrc).not.toMatch(/<LetInvestPropertyCase/);
  });

  test('shows LET workspace, explanation and findings without purchase advice language', () => {
    const findings = [1, 2, 3].map((n) => ({
      id: `finding-${n}`,
      title: `Material finding ${n}`,
      explanation: `Explanation ${n}`,
      effect: n % 2 ? 'limiting' : 'supporting',
    }));
    render(
      <IntelligenceReport
        report={letReport({
          decisionIntelligence: { materialFindings: findings },
        })}
      />
    );
    const workspace = screen.getByTestId('decision-workspace');
    expect(screen.queryByTestId('property-case')).not.toBeInTheDocument();
    expect(workspace).toBeInTheDocument();
    expect(screen.getByTestId('decision-context-headline')).toHaveTextContent(
      'You are assessing this property to LET / INVEST'
    );
    expect(screen.getByTestId('landlord-explanation')).toHaveTextContent(
      'The letting case depends on rent evidence and a missing service charge.'
    );
    expect(screen.getByTestId('decision-intelligence-findings')).toHaveTextContent('Material finding 1');
    expect(screen.getByTestId('decision-intelligence-findings')).toHaveTextContent('Material finding 3');
    expect(workspace).not.toHaveTextContent(/good investment|don't buy|\bavoid\b|\bproceed\b/i);
    expect(screen.getByTestId('hero-landlord-fit')).toHaveTextContent('58/100');
  });

  test('assessed economics use workspace metrics; unassessed stay Not assessed and omit fake zeros', () => {
    render(
      <IntelligenceReport
        report={letReport({
          financeRequest: {
            purchasePrice: { scenarioPurchasePrice: 280000 },
            expectedRent: { scenarioInput: 1650 },
          },
          investment: {
            presented: {
              grossYield: { available: true, value: 7.1 },
              noi: { available: true, value: 13610 },
              netYield: { available: false, reason: 'NOI inputs are incomplete.' },
              annualCashFlow: { available: true, value: 2400 },
              dscr: { available: true, value: 1.15 },
            },
          },
          workspace: {
            missingUnderwritingInputs: {
              items: [{
                id: 'underwriting_input_serviceCharge',
                inputKey: 'serviceCharge',
                label: 'Service charge',
                cause: 'MISSING_USER_INPUT',
                detail: 'Service charge was not supplied.',
              }],
            },
          },
        })}
        onFocusUnderwritingInput={jest.fn()}
      />
    );
    const economics = screen.getByTestId('key-intelligence');
    expect(screen.getByTestId('let-basis-scenario_purchase')).toHaveTextContent('£280,000');
    expect(screen.getByTestId('let-basis-scenario_rent')).toHaveTextContent('£1,650');
    expect(screen.getByTestId('workspace-metric-noi')).toHaveTextContent('£13,610');
    expect(screen.getByTestId('workspace-metric-annualCashFlow')).toHaveTextContent('£2,400');
    expect(screen.getByTestId('workspace-metric-dscr')).toHaveTextContent('1.15');
    expect(screen.getByTestId('workspace-metric-netYield')).toHaveTextContent('Not assessed');
    expect(screen.getByTestId('workspace-metric-netYield')).not.toHaveTextContent('£0');
    expect(economics).not.toHaveTextContent('0%');
    expect(screen.getByTestId('underwriting-focus-serviceCharge')).toBeInTheDocument();
  });

  test('an unassessed metric stored as zero is not shown as a number', () => {
    render(
      <IntelligenceReport
        report={letReport({
          investment: {
            presented: {
              noi: { available: false, value: 0, reason: 'NOI inputs are incomplete.' },
              annualCashFlow: { available: false, value: 0 },
              dscr: { available: false, value: 0 },
              grossYield: { available: false, value: 0 },
            },
          },
        })}
      />
    );
    const economics = screen.getByTestId('key-intelligence');
    expect(economics).not.toHaveTextContent('£0');
    expect(economics).not.toHaveTextContent('0%');
    expect(screen.getByTestId('workspace-metric-noi')).toHaveTextContent('Not assessed');
    expect(screen.getByTestId('workspace-metric-dscr')).toHaveTextContent('Not assessed');
    expect(screen.getByTestId('workspace-metric-grossYield')).toHaveTextContent('Not assessed');
  });

  test('area market context stays outside the LET results workspace', () => {
    render(
      <IntelligenceReport
        report={letReport({
          marketIntelligence: {
            marketContext: {
              postcode: 'B1',
              typicalPostcodeValue: { available: true, value: 250000, label: 'Area sold prices' },
            },
            postcodeIntelligence: { success: true, postcode: 'B1', title: 'B1 local market snapshot' },
          },
        })}
        snapshotView
      />
    );
    const workspace = screen.getByTestId('decision-workspace');
    expect(workspace).not.toHaveTextContent('local market snapshot');
    expect(workspace).not.toHaveTextContent('Area sold prices');
    expect(screen.getByTestId('historical-snapshot-banner')).toHaveTextContent(/historical analysis/i);
  });

  test('sensitivity drivers stay in LET why; deep methodology holds What can change this result', () => {
    render(
      <IntelligenceReport
        report={letReport({
          decisionIntelligence: {
            materialFindings: [{ id: 'yield', title: 'Gross yield is assessed', effect: 'supporting' }],
            sensitivityDrivers: [{
              id: 'driver_interestRate',
              inputKey: 'interestRate',
              group: 'finance',
              title: 'Interest rate',
              explanation: 'Interest rate can change cash flow.',
            }],
          },
        })}
      />
    );
    expect(screen.getByTestId('decision-intelligence-drivers')).toHaveTextContent('Interest rate');
    expect(screen.getByTestId('decision-intelligence-drivers')).toHaveTextContent(
      'Interest rate can change cash flow'
    );
    expect(screen.getByTestId('let-why')).toHaveTextContent('What can change this result');
    expect(screen.queryByTestId('decision-matters')).not.toBeInTheDocument();
  });

  test('BUY and SELL do not use the LET results panel', () => {
    const workspace = {
      decisionJob: 'BUY',
      copy: { headline: 'You are assessing this property to BUY' },
      keyIntelligence: [],
      unresolved: [],
      findings: [],
      nextActions: [],
      missingUnderwritingInputs: { items: [] },
    };
    const { rerender } = render(
      <IntelligenceReport
        report={{
          property: { address: 'Buyer Street' },
          residentialDecisionContext: { decisionJob: 'BUY' },
          decisionWorkspace: workspace,
          decisionIntelligence: { applicable: false },
        }}
      />
    );
    expect(screen.queryByTestId('property-case')).not.toBeInTheDocument();
    expect(screen.getByTestId('decision-workspace')).toBeInTheDocument();
    expect(screen.getByTestId('hero-decision-job')).toHaveTextContent('Buy');
    expect(screen.queryByTestId('let-why')).not.toBeInTheDocument();
    expect(screen.queryByTestId('let-limitations')).not.toBeInTheDocument();

    rerender(
      <IntelligenceReport
        report={{
          property: { address: 'Seller Street' },
          residentialDecisionContext: { decisionJob: 'SELL' },
          decisionWorkspace: {
            ...workspace,
            decisionJob: 'SELL',
            copy: { headline: 'You are assessing this property to SELL' },
          },
          personalDecision: { available: false, notASellScore: true },
          decisionIntelligence: { applicable: false },
        }}
      />
    );
    expect(screen.queryByTestId('property-case')).not.toBeInTheDocument();
    expect(screen.getByTestId('hero-decision-job')).toHaveTextContent('Sell');
    expect(screen.getByTestId('sell-no-invented-methodology')).toBeInTheDocument();
  });

  test('credit enforcement and exact-property change remain on the investigation page', () => {
    const src = fs.readFileSync(
      path.join(__dirname, '../../pages/ai/PropertyIntelligence.js'),
      'utf8'
    );
    expect(src).toMatch(/No AI credits remaining/);
    expect(src).toMatch(/aiCredits === 0/);
    expect(src).toMatch(/disabled=\{loading \|\| !canRunAnalysis\}/);
    expect(src).toMatch(/onChangeProperty=\{changeProperty\}/);
    expect(src).toMatch(/<PropertyHeader/);
    expect(src).toMatch(/Confirming the selected UK address/);
    expect(src).toMatch(/Assembling decision workspace/);
  });
});
