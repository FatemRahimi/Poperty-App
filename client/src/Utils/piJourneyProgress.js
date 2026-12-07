/** Advisor-consistent page title; preserves job-specific wording. */
export function advisorAssessmentTitle(decisionJob) {
  if (decisionJob === 'BUY') return 'Buy assessment';
  if (decisionJob === 'SELL') return 'Sell assessment';
  if (decisionJob === 'LET_INVEST') return 'Let / Invest assessment';
  return 'Property assessment';
}

/**
 * Display-only journey progress. Results is never current/complete without a report.
 * States: complete | current | upcoming
 */
export function journeyProgressStates({ hasExactPropertySubject, report }) {
  if (report) {
    return {
      goal: 'complete',
      property: 'complete',
      finances: 'complete',
      results: 'current',
    };
  }
  if (hasExactPropertySubject) {
    return {
      goal: 'complete',
      property: 'complete',
      finances: 'current',
      results: 'upcoming',
    };
  }
  return {
    goal: 'complete',
    property: 'current',
    finances: 'upcoming',
    results: 'upcoming',
  };
}

export const JOURNEY_STEPS = [
  { id: 'goal', label: 'Goal' },
  { id: 'property', label: 'Exact property' },
  { id: 'finances', label: 'Finances' },
  { id: 'results', label: 'Results' },
];
