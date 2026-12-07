import React from 'react';
import { Link } from 'react-router-dom';
import {
  FaArrowRight,
  FaBalanceScale,
  FaBriefcase,
  FaHome,
  FaSearchLocation,
} from 'react-icons/fa';
import { HiSparkles } from 'react-icons/hi';
import './AiInvestor.css';

export const INVESTOR_ENTRIES = Object.freeze([
  {
    id: 'find',
    title: 'Find Property with AI',
    description: 'Describe your ideal investment property and let AI find matching properties.',
    action: 'Start AI search',
    to: '/ai-services/investor/find-property',
    icon: HiSparkles,
    featured: true,
  },
  {
    id: 'discover',
    title: 'Discover Opportunities',
    description: 'Discover promising locations and residential investment opportunities based on your capital and objectives.',
    to: '/ai-services/investor/discover',
    icon: FaSearchLocation,
  },
  {
    id: 'compare',
    title: 'Compare Strategies',
    description: 'Compare, evaluate and investigate residential property investment strategies.',
    to: '/ai-services/investor/compare',
    icon: FaBalanceScale,
  },
  {
    id: 'analyse',
    title: 'Analyse Property',
    description: 'Investigate the financial potential, market evidence and risks of a specific property.',
    to: '/ai-services/property-intelligence?decisionJob=LET_INVEST',
    icon: FaHome,
  },
  {
    id: 'business',
    title: 'Start Property Business',
    description: 'Explore business opportunities within the residential property industry.',
    to: '/ai-services/investor/property-business',
    icon: FaBriefcase,
  },
]);

function EntryCard({ entry }) {
  const Icon = entry.icon;
  return (
    <Link
      to={entry.to}
      className={`aii-card${entry.featured ? ' aii-card--featured' : ''}`}
      data-testid={`ai-investor-${entry.id}`}
    >
      <span className="aii-card-icon" aria-hidden>
        <Icon />
      </span>
      <span className="aii-card-body">
        <span className="aii-card-title">{entry.title}</span>
        <span className="aii-card-text">{entry.description}</span>
        {entry.action ? <span className="aii-card-action">{entry.action}</span> : null}
      </span>
      <FaArrowRight className="aii-card-arrow" aria-hidden />
    </Link>
  );
}

export default function AiInvestor() {
  const [featured, ...secondary] = INVESTOR_ENTRIES;
  return (
    <div className="aii" data-testid="ai-investor">
      <header className="aii-header">
        <h1>AI Investor</h1>
        <p>Explore, evaluate and discover residential property investments.</p>
      </header>
      <EntryCard entry={featured} />
      <div className="aii-grid">
        {secondary.map((entry) => (
          <EntryCard key={entry.id} entry={entry} />
        ))}
      </div>
      <p className="aii-footer">Evidence-led property intelligence.</p>
    </div>
  );
}
