import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import fs from 'fs';
import path from 'path';
import AiInvestor, { INVESTOR_ENTRIES } from './AiInvestor';
import AiInvestorCapability from './AiInvestorCapability';

function LocationProbe() {
  const location = useLocation();
  return <div data-testid="location">{`${location.pathname}${location.search}`}</div>;
}

function renderAt(entry) {
  return render(
    <MemoryRouter initialEntries={[entry]}>
      <Routes>
        <Route path="/ai-services" element={<AiInvestor />} />
        <Route path="/ai-services/investor" element={<Navigate to="/ai-services" replace />} />
        <Route path="/ai-services/investor/:capability" element={<AiInvestorCapability />} />
        <Route path="/ai-services/property-intelligence" element={<LocationProbe />} />
      </Routes>
    </MemoryRouter>
  );
}

describe('AI Investor landing', () => {
  test('shows exactly the five approved entry points and no chatbot', () => {
    renderAt('/ai-services');
    expect(screen.getByRole('heading', { level: 1, name: 'AI Investor' })).toBeInTheDocument();
    expect(screen.getByText('Explore, evaluate and discover residential property investments.')).toBeInTheDocument();
    expect(screen.getAllByRole('link')).toHaveLength(5);
    expect(screen.getByTestId('ai-investor-find')).toHaveTextContent('Find Property with AI');
    expect(screen.getByTestId('ai-investor-find')).toHaveTextContent('Start AI search');
    expect(screen.getByTestId('ai-investor-discover')).toHaveTextContent('Discover Opportunities');
    expect(screen.getByTestId('ai-investor-compare')).toHaveTextContent('Compare Strategies');
    expect(screen.getByTestId('ai-investor-analyse')).toHaveTextContent('Analyse Property');
    expect(screen.getByTestId('ai-investor-business')).toHaveTextContent('Start Property Business');
    expect(screen.getByText('Evidence-led property intelligence.')).toBeInTheDocument();
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    expect(screen.queryByRole('form')).not.toBeInTheDocument();
    expect(screen.queryByText(/score/i)).not.toBeInTheDocument();
  });

  test('Analyse Property opens the existing exact-property workspace', async () => {
    renderAt('/ai-services');
    await userEvent.click(screen.getByTestId('ai-investor-analyse'));
    expect(screen.getByTestId('location')).toHaveTextContent(
      '/ai-services/property-intelligence?decisionJob=LET_INVEST'
    );
  });

  test.each([
    ['find', 'Find Property with AI', /no listings are suggested or invented/i],
    ['discover', 'Discover Opportunities', /no location is ranked, scored or recommended/i],
    ['compare', 'Compare Strategies', /no return is estimated/i],
    ['business', 'Start Property Business', /nothing on this page assesses feasibility/i],
  ])('%s opens an honest unavailable destination', async (id, title, limitation) => {
    renderAt('/ai-services');
    await userEvent.click(screen.getByTestId(`ai-investor-${id}`));
    expect(screen.getByRole('heading', { level: 1, name: title })).toBeInTheDocument();
    expect(screen.getByTestId('ai-investor-unavailable')).toHaveTextContent('Not available yet');
    expect(screen.getByTestId('ai-investor-unavailable')).toHaveTextContent(limitation);
  });

  test('the old investor URL and unknown capabilities return to the landing page', () => {
    const { unmount } = renderAt('/ai-services/investor');
    expect(screen.getByTestId('ai-investor')).toBeInTheDocument();
    unmount();
    renderAt('/ai-services/investor/not-a-capability');
    expect(screen.getByTestId('ai-investor')).toBeInTheDocument();
  });

  test('routes and navigation keep one AI Investor entry and existing workflows', () => {
    const appSrc = fs.readFileSync(path.join(__dirname, '../../App.js'), 'utf8');
    const navSrc = fs.readFileSync(path.join(__dirname, '../../config/aiNavigation.js'), 'utf8');
    expect(appSrc).toMatch(/<Route index element=\{<AiInvestor \/>\} \/>/);
    expect(appSrc).not.toMatch(/AiHub/);
    expect(appSrc).toMatch(/path="property-intelligence"/);
    expect(appSrc).toMatch(/path="history"/);
    expect(navSrc).toMatch(/label: 'AI Investor'/);
    expect(navSrc).toMatch(/label: 'AI Home Buyer'/);
    expect(navSrc).not.toMatch(/to: '\/ai-services\/investor'/);
    expect(INVESTOR_ENTRIES.filter((entry) => entry.featured)).toHaveLength(1);
  });
});
