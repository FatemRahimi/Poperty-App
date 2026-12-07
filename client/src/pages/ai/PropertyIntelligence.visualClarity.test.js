const fs = require('fs');
const path = require('path');

describe('Property Intelligence UI/UX visual clarity presentation', () => {
  const piSrc = fs.readFileSync(
    path.join(__dirname, 'PropertyIntelligence.js'),
    'utf8'
  );
  const reportSrc = fs.readFileSync(
    path.join(__dirname, '../../components/ai/IntelligenceReport.js'),
    'utf8'
  );
  const whatIfSrc = fs.readFileSync(
    path.join(__dirname, '../../components/ai/WhatIfPanel.js'),
    'utf8'
  );
  const formSrc = fs.readFileSync(
    path.join(__dirname, '../../components/ai/FinanceScenarioForm.js'),
    'utf8'
  );
  const hubSrc = fs.readFileSync(path.join(__dirname, 'AiInvestor.js'), 'utf8');
  const navSrc = fs.readFileSync(
    path.join(__dirname, '../../config/aiNavigation.js'),
    'utf8'
  );
  const investmentAnalystSrc = fs.readFileSync(
    path.join(__dirname, 'InvestmentAnalyst.js'),
    'utf8'
  );

  test('landing leads with UK address search as the primary action', () => {
    expect(piSrc).toMatch(/pi-address-first/);
    expect(piSrc).toMatch(/Enter a UK address or postcode, then select the exact property/);
    expect(piSrc).toMatch(/UK address or postcode/);
    expect(piSrc).toMatch(/pi-progress/);
    expect(piSrc).toMatch(/advisorAssessmentTitle/);
    expect(piSrc).toMatch(/journeyProgressStates/);
    expect(piSrc).not.toMatch(/How Property Intelligence works/);
    expect(piSrc).not.toMatch(/pi-landing-intro/);
    expect(piSrc).not.toMatch(/recent-uk-lookups/);
  });

  test('selected property and Analyse CTA remain dominant labels', () => {
    expect(piSrc).toMatch(/Selected property/);
    expect(piSrc).toMatch(/Analyse Property/);
  });

  test('results hierarchy is decision-first with actionable missing inputs', () => {
    expect(reportSrc).toMatch(/Property decision/);
    expect(reportSrc).toMatch(/Key signals/);
    expect(reportSrc).toMatch(/Improve this assessment/);
    expect(reportSrc).toMatch(/Add \{row\.label\}/);
    expect(reportSrc).not.toMatch(/>Missing underwriting input</);
    const letPanel = fs.readFileSync(
      path.join(__dirname, '../../components/ai/LetInvestResultsPanel.js'),
      'utf8'
    );
    expect(letPanel).toMatch(/Key economics/);
    expect(letPanel.indexOf('Key economics')).toBeLessThan(letPanel.indexOf('Risks, limitations'));
    expect(letPanel.indexOf('Risks, limitations')).toBeLessThan(letPanel.indexOf('Why this assessment'));
  });

  test('What-if is visually separated as scenario exploration', () => {
    expect(whatIfSrc).toMatch(/whatif-current-vs-scenario/);
    expect(whatIfSrc).toMatch(/Current assessment/);
    expect(whatIfSrc).toMatch(/What-if scenario/);
    expect(whatIfSrc).toMatch(/Scenario rent input/);
  });

  test('LET finance sections keep progressive blank semantics', () => {
    expect(formSrc).toMatch(/Deal & rent/);
    expect(formSrc).toMatch(/Operating costs/);
    expect(formSrc).toMatch(/Financing/);
    expect(formSrc).toMatch(/Blank means unknown — not zero/);
    expect(formSrc).toMatch(/let-underwriting-unlock-guide/);
  });

  test('AI hub and nav keep Property Intelligence entry; Investment Analyst stays numbers-only', () => {
    expect(hubSrc).toMatch(/\/ai-services\/property-intelligence\?decisionJob=LET_INVEST/);
    expect(hubSrc).toMatch(/Analyse Property/);
    expect(navSrc).toMatch(/AI_SECONDARY_TOOLS/);
    expect(navSrc).toMatch(/label: 'AI Investor'/);
    expect(navSrc).toMatch(/\/ai-services\/investment-analyst/);
    expect(navSrc).not.toMatch(/group: 'More tools'/);
    expect(investmentAnalystSrc).toMatch(/Numbers-only calculator/);
    expect(investmentAnalystSrc).toMatch(/not a property-specific intelligence workflow/);
    expect(investmentAnalystSrc).toMatch(/Property Intelligence/);
  });
});
