import {
  advisorAssessmentTitle,
  journeyProgressStates,
} from './piJourneyProgress';

describe('Property Intelligence journey progress (Phase 1)', () => {
  test('advisor titles stay job-specific', () => {
    expect(advisorAssessmentTitle('LET_INVEST')).toBe('Let / Invest assessment');
    expect(advisorAssessmentTitle('BUY')).toBe('Buy assessment');
    expect(advisorAssessmentTitle('SELL')).toBe('Sell assessment');
    expect(advisorAssessmentTitle(null)).toBe('Property assessment');
  });

  test('Results is never current or complete before a report exists', () => {
    const search = journeyProgressStates({ hasExactPropertySubject: false, report: null });
    expect(search.property).toBe('current');
    expect(search.finances).toBe('upcoming');
    expect(search.results).toBe('upcoming');

    const finance = journeyProgressStates({ hasExactPropertySubject: true, report: null });
    expect(finance.property).toBe('complete');
    expect(finance.finances).toBe('current');
    expect(finance.results).toBe('upcoming');
  });

  test('Results becomes current only when a report exists', () => {
    const results = journeyProgressStates({
      hasExactPropertySubject: true,
      report: { decisionJob: 'LET_INVEST' },
    });
    expect(results.goal).toBe('complete');
    expect(results.property).toBe('complete');
    expect(results.finances).toBe('complete');
    expect(results.results).toBe('current');
  });
});
