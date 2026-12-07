import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';

jest.mock('../../services/aiCreditState', () => ({
  displayAiCredits: () => 'Unlimited',
  isUnlimitedPlan: () => true,
  refreshAiCredits: jest.fn(() => Promise.resolve()),
  subscribeAiCredits: (listener) => {
    listener({ plan: { unlimited: true }, subscription: { credits_remaining: -1 } });
    return () => {};
  },
}));

jest.mock('../../context/AuthContext', () => ({
  useAuth: () => ({
    isAuthenticated: true,
    validateToken: jest.fn(async () => ({ id: 1 })),
    logout: jest.fn(),
  }),
}));

jest.mock('../../components/ai/AiWorkspaceLayout', () => ({
  __esModule: true,
  useAiPageMeta: jest.fn(),
  default: ({ children, title, subtitle }) => (
  <div data-testid="layout">
    <h1>{title}</h1>
    {subtitle ? <p>{subtitle}</p> : null}
    {children}
  </div>
  ),
}));

jest.mock('../../components/ai/LegalTitleEvidencePanel', () => () => null);

jest.mock('../../services/aiService', () => ({
  searchIntelligenceProperties: jest.fn(),
  lookupIntelligenceProperties: jest.fn(),
  fetchOfficialAreaEvidence: jest.fn().mockResolvedValue({ evidence: null }),
  resolveIntelligenceSubject: jest.fn(),
  fetchSubjectPreview: jest.fn(),
  fetchSubjectAnalysisHistory: jest.fn(),
  fetchPropertyPreview: jest.fn(),
  fetchPropertyAnalysisHistory: jest.fn(),
  fetchRecentSubjectLookups: jest.fn(),
  analyseSubjectIntelligence: jest.fn(),
  analysePropertyIntelligence: jest.fn(),
  getSubjectPropertyAttributes: jest.fn(),
  putSubjectPropertyAttributes: jest.fn(),
  unlinkIntelligenceSubject: jest.fn(),
  fetchPropertyAnalysisById: jest.fn(),
  fetchLegalEvidence: jest.fn(),
}));

import {
  searchIntelligenceProperties,
  lookupIntelligenceProperties,
  resolveIntelligenceSubject,
  fetchSubjectAnalysisHistory,
  fetchPropertyPreview,
  fetchPropertyAnalysisHistory,
  fetchRecentSubjectLookups,
  analysePropertyIntelligence,
  getSubjectPropertyAttributes,
} from '../../services/aiService';
import PropertyIntelligence from './PropertyIntelligence';

const AREA_INTELLIGENCE = {
  success: true,
  postcode: 'SW2 3BD',
  title: 'SW2 3BD — Property Market Intelligence',
  dataSources: ['HM_Land_Registry'],
  confidence: { level: 'Medium', summary: 'Area evidence only' },
  snapshot: {
    typicalValue: {
      available: true,
      value: 450000,
      label: 'Typical sold price (area)',
      source: 'HM_Land_Registry',
    },
    typicalRent: { available: true, value: 1800, label: 'Median asking rent (marketplace)' },
    indicativeAreaYield: { available: true, grossYieldPercent: 4.8, label: 'Indicative area yield' },
    confidence: { level: 'Medium', summary: 'Area evidence only' },
  },
  sales: { available: false },
  rental: { available: false },
  investment: { available: false },
};

const PLATFORM_LISTING = {
  id: 42,
  title: 'City loft',
  address_display: 'Flat 2, 10 Marks Street, Birmingham B1 2UJ',
  city: 'Birmingham',
  property_type: 'Flat',
  price: 275000,
  source: 'marketplace',
};

const NON_LISTING_MATCH = {
  uprn: '100023336789',
  address: '12 Acacia Avenue, London SW2 3BD',
  classificationCodeDesc: 'Terraced',
  matchConfidence: 'high',
};

const NON_LISTING_PREVIEW = {
  address_display: '12 Acacia Avenue, London SW2 3BD',
  property_type: 'house',
  uprn: '100023336789',
  source: 'external_lookup',
};

const OTHER_NON_LISTING_MATCH = {
  uprn: '200045556789',
  address: '8 Maple Close, London SW2 3BD',
  classificationCodeDesc: 'Terraced',
  matchConfidence: 'high',
};

function renderPI() {
  return render(
    <MemoryRouter>
      <PropertyIntelligence />
    </MemoryRouter>
  );
}

async function searchUk(query) {
  const input = screen.getByRole('textbox', { name: 'UK address or postcode' });
  fireEvent.change(input, { target: { value: query } });
  await userEvent.click(screen.getByRole('button', { name: /^Search$/i }));
}

describe('Property Intelligence — LET_INVEST-first exact-property flow', () => {
  beforeAll(() => {
    window.HTMLElement.prototype.scrollIntoView = jest.fn();
  });

  beforeEach(() => {
    jest.clearAllMocks();
    searchIntelligenceProperties.mockResolvedValue({ properties: [] });
    fetchRecentSubjectLookups.mockResolvedValue({ subjects: [] });
    fetchSubjectAnalysisHistory.mockResolvedValue({ history: [] });
    fetchPropertyAnalysisHistory.mockResolvedValue({ history: [] });
    getSubjectPropertyAttributes.mockResolvedValue({ success: true, attributes: {} });
  });

  test('postcode alone does not unlock finances or Analyse', async () => {
    lookupIntelligenceProperties.mockResolvedValue({
      success: true,
      internal: [],
      external: { available: true, matches: [] },
      postcodeIntelligence: AREA_INTELLIGENCE,
    });
    renderPI();
    await searchUk('SW2 3BD');
    expect(await screen.findByTestId('area-context-fold')).toBeInTheDocument();
    expect(screen.getByTestId('area-context-panel')).toBeInTheDocument();
    expect(screen.getByTestId('area-typical-sold-price')).toHaveTextContent('Typical local sold price');
    expect(screen.queryByTestId('decision-job-selector')).not.toBeInTheDocument();
    expect(screen.queryByTestId('let-invest-job-chip')).not.toBeInTheDocument();
    expect(screen.queryByTestId('analyse-property-cta')).not.toBeInTheDocument();
    expect(screen.queryByTestId('selected-property-confirmation')).not.toBeInTheDocument();
    expect(screen.queryByTestId('finance-scenario-form')).not.toBeInTheDocument();
  });

  test('postcode matches still require explicit exact-property selection', async () => {
    lookupIntelligenceProperties.mockResolvedValue({
      success: true,
      internal: [],
      external: { available: true, matches: [NON_LISTING_MATCH] },
      postcodeIntelligence: AREA_INTELLIGENCE,
    });
    renderPI();
    await searchUk('SW2 3BD');
    expect(await screen.findByTestId('exact-property-picker')).toBeInTheDocument();
    expect(screen.getByTestId('area-context-fold')).toBeInTheDocument();
    expect(screen.queryByTestId('let-invest-job-chip')).not.toBeInTheDocument();
    expect(resolveIntelligenceSubject).not.toHaveBeenCalled();
  });

  test('exact platform subject defaults to LET_INVEST without BUY/SELL selection', async () => {
    searchIntelligenceProperties.mockImplementation(async (_q, tab) => {
      if (tab === 'browse') return { properties: [PLATFORM_LISTING] };
      return { properties: [] };
    });
    fetchPropertyPreview.mockResolvedValue({
      property: {
        id: 42,
        address_display: PLATFORM_LISTING.address_display,
        property_type: 'Flat',
        bedrooms: 2,
        price: 275000,
      },
      accessContext: {
        relationship: 'public',
        accessLevel: 'market_intelligence',
        propertyId: 42,
      },
    });
    lookupIntelligenceProperties.mockResolvedValue({
      success: true,
      internal: [],
      external: { available: true, matches: [] },
      postcodeIntelligence: null,
    });
    renderPI();
    await userEvent.type(screen.getByRole('textbox', { name: /UK address or postcode/i }), 'B1 2UJ');
    await userEvent.click(screen.getByRole('button', { name: /^Search$/i }));
    await userEvent.click(await screen.findByTestId('browse-listings-optional'));
    const listingBtn = await screen.findByRole('button', { name: /City loft/i });
    await userEvent.click(listingBtn);
    expect(await screen.findByTestId('let-invest-job-chip')).toBeInTheDocument();
    expect(screen.getByTestId('property-header-kicker')).toHaveTextContent('Selected property');
    expect(screen.getByTestId('property-facts-summary')).toHaveTextContent(/Property details/i);
    expect(screen.getByTestId('property-facts-more')).toBeInTheDocument();
    expect(screen.queryByTestId('decision-job-BUY')).not.toBeInTheDocument();
    expect(screen.queryByTestId('decision-job-SELL')).not.toBeInTheDocument();
    expect(await screen.findByTestId('finance-scenario-form')).toBeInTheDocument();
    expect(screen.getByTestId('analyse-property-cta')).toBeEnabled();
    expect(fetchPropertyPreview).toHaveBeenCalledWith(42);
  });

  test('exact non-listing resolved subject defaults to LET and does not require a platform listing', async () => {
    lookupIntelligenceProperties.mockResolvedValue({
      success: true,
      internal: [],
      external: { available: true, matches: [NON_LISTING_MATCH] },
      postcodeIntelligence: AREA_INTELLIGENCE,
    });
    resolveIntelligenceSubject.mockResolvedValue({
      property: NON_LISTING_PREVIEW,
      linkedListing: null,
      accessContext: {
        subjectId: 501,
        relationship: 'external_lookup',
        accessLevel: 'market_intelligence',
        uprn: NON_LISTING_MATCH.uprn,
        linkedPropertyId: null,
        propertyId: null,
      },
      subject: { id: 501 },
    });
    renderPI();
    await searchUk('12 Acacia Avenue, London SW2 3BD');
    await userEvent.click(await screen.findByTestId(`epp-uk-${NON_LISTING_MATCH.uprn}`));
    expect(await screen.findByTestId('let-invest-job-chip')).toBeInTheDocument();
    expect(screen.getByTestId('property-header-address')).toHaveTextContent('12 Acacia Avenue');
    expect(screen.getByTestId('finance-scenario-form')).toBeInTheDocument();
    expect(screen.getByTestId('analyse-property-cta')).toBeEnabled();
    expect(screen.queryByText(/View listing/i)).not.toBeInTheDocument();
    expect(resolveIntelligenceSubject).toHaveBeenCalledWith({
      uprn: NON_LISTING_MATCH.uprn,
      address: NON_LISTING_MATCH.address,
      matchConfidence: NON_LISTING_MATCH.matchConfidence,
    });
    expect(analysePropertyIntelligence).not.toHaveBeenCalled();
  });

  test('Change property clears workspace; next subject gets a fresh LET default', async () => {
    lookupIntelligenceProperties.mockResolvedValue({
      success: true,
      internal: [],
      external: { available: true, matches: [NON_LISTING_MATCH, OTHER_NON_LISTING_MATCH] },
    });
    resolveIntelligenceSubject
      .mockResolvedValueOnce({
        property: NON_LISTING_PREVIEW,
        linkedListing: null,
        accessContext: {
          subjectId: 501,
          relationship: 'external_lookup',
          accessLevel: 'market_intelligence',
          uprn: NON_LISTING_MATCH.uprn,
          linkedPropertyId: null,
          propertyId: null,
        },
        subject: { id: 501 },
      })
      .mockResolvedValueOnce({
        property: {
          address_display: OTHER_NON_LISTING_MATCH.address,
          property_type: 'house',
          uprn: OTHER_NON_LISTING_MATCH.uprn,
          source: 'external_lookup',
        },
        linkedListing: null,
        accessContext: {
          subjectId: 777,
          relationship: 'external_lookup',
          accessLevel: 'market_intelligence',
          uprn: OTHER_NON_LISTING_MATCH.uprn,
          linkedPropertyId: null,
          propertyId: null,
        },
        subject: { id: 777 },
      });
    renderPI();
    await searchUk('SW2 3BD');
    await userEvent.click(await screen.findByTestId(`epp-uk-${NON_LISTING_MATCH.uprn}`));
    expect(await screen.findByTestId('finance-scenario-form')).toBeInTheDocument();
    await userEvent.click(screen.getByTestId('change-property'));
    expect(screen.queryByTestId('let-invest-job-chip')).not.toBeInTheDocument();
    expect(screen.queryByTestId('finance-scenario-form')).not.toBeInTheDocument();
    await searchUk('SW2 3BD');
    await userEvent.click(await screen.findByTestId(`epp-uk-${OTHER_NON_LISTING_MATCH.uprn}`));
    expect(await screen.findByTestId('let-invest-job-chip')).toBeInTheDocument();
    expect(screen.getByTestId('finance-scenario-form')).toBeInTheDocument();
    expect(screen.getByTestId('property-header-address')).toHaveTextContent('8 Maple Close');
  });

  test('does not create a fake listing or fake property facts for a non-listing subject', async () => {
    lookupIntelligenceProperties.mockResolvedValue({
      success: true,
      internal: [],
      external: { available: true, matches: [NON_LISTING_MATCH] },
    });
    resolveIntelligenceSubject.mockResolvedValue({
      property: {
        ...NON_LISTING_PREVIEW,
        bedrooms: null,
        bathrooms: null,
        price: null,
        monthly_rent: null,
      },
      linkedListing: null,
      accessContext: {
        subjectId: 501,
        relationship: 'external_lookup',
        accessLevel: 'market_intelligence',
        uprn: NON_LISTING_MATCH.uprn,
        linkedPropertyId: null,
        propertyId: null,
      },
      subject: { id: 501 },
    });
    renderPI();
    await searchUk('12 Acacia Avenue, London SW2 3BD');
    await userEvent.click(await screen.findByTestId(`epp-uk-${NON_LISTING_MATCH.uprn}`));
    await screen.findByTestId('let-invest-job-chip');
    expect(resolveIntelligenceSubject).toHaveBeenCalledTimes(1);
    expect(analysePropertyIntelligence).not.toHaveBeenCalled();
    expect(screen.queryByTestId('property-fact-value-bedrooms')).toHaveTextContent('Unknown');
    expect(screen.queryByText(/Also on our platform/i)).not.toBeInTheDocument();
    await waitFor(() => {
      expect(getSubjectPropertyAttributes).toHaveBeenCalledWith(501);
    });
  });
});
