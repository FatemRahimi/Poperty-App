import React from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import './AiInvestor.css';

export const INVESTOR_CAPABILITIES = Object.freeze({
  'find-property': {
    title: 'Find Property with AI',
    purpose: 'Describe the property you want in plain language, and see matching properties from authorised sources with an explanation of each match.',
    limitation: 'AI property search is not connected yet. Nothing is searched from this page, and no listings are suggested or invented.',
  },
  discover: {
    title: 'Discover Opportunities',
    purpose: 'Investigate locations and opportunities against your capital, objectives, constraints and verified evidence.',
    limitation: 'Opportunity discovery is not connected yet. Official geography has not been imported, so no location is ranked, scored or recommended.',
  },
  compare: {
    title: 'Compare Strategies',
    purpose: 'Compare residential investment strategies on consistent assumptions, with missing data and uncertainty stated.',
    limitation: 'Strategy comparison is not connected yet. No strategy is ranked and no return is estimated on this page.',
  },
  'property-business': {
    title: 'Start Property Business',
    purpose: 'Explore residential property business models, subject to commercial, legal and operational feasibility.',
    limitation: 'Business exploration is not connected yet. Nothing on this page assesses feasibility.',
  },
});

export default function AiInvestorCapability() {
  const { capability } = useParams();
  const entry = INVESTOR_CAPABILITIES[capability];
  if (!entry) return <Navigate to="/ai-services" replace />;
  return (
    <div className="aii aii-capability" data-testid="ai-investor-capability">
      <Link to="/ai-services" className="aii-back">AI Investor</Link>
      <header className="aii-header">
        <h1>{entry.title}</h1>
        <p>{entry.purpose}</p>
      </header>
      <div className="aii-status" role="status" data-testid="ai-investor-unavailable">
        <strong>Not available yet</strong>
        <p>{entry.limitation}</p>
      </div>
      <p className="aii-capability-next">
        You can analyse a specific property now.{' '}
        <Link to="/ai-services/property-intelligence?decisionJob=LET_INVEST">Analyse Property</Link>
      </p>
    </div>
  );
}
