import React from 'react';
import { render, screen } from '@testing-library/react';
import OfficialAreaEvidencePanel from './OfficialAreaEvidencePanel';

const available = {
  schemaVersion: 'areaEvidenceProfile.v1',
  status: 'PARTIAL',
  reason: null,
  generatedAt: '2026-10-20T12:00:00.000Z',
  geographyResolved: true,
  subject: {
    postcode: 'B1 2UJ',
    localAuthorityCode: 'E08000025',
    ukhpiGeographyCode: 'E08000025',
    countryCode: 'E92000001',
  },
  limitations: ['This profile is area evidence context.'],
  families: [
    {
      id: 'geography',
      label: 'Geography',
      displayState: 'SUFFICIENT',
      value: null,
      statement: 'Local authority E08000025. UKHPI geography E08000025. These codes are different identities.',
      source: 'official geography crosswalk',
      geography: 'E08000025',
      referencePeriod: null,
      freshness: '2024-02',
    },
    {
      id: 'population',
      label: 'Population',
      displayState: 'SUFFICIENT',
      value: 1171466,
      statement: 'Usual resident population: 1171466.',
      source: 'ONS',
      geography: 'Birmingham',
      referencePeriod: '2024-06-30',
      freshness: 'MYE_MID_2024',
    },
    {
      id: 'housing.tenure',
      label: 'Housing tenure',
      displayState: 'UNKNOWN',
      value: null,
      statement: 'Unknown. This evidence is missing or not imported, and is not zero.',
      source: null,
      geography: null,
      referencePeriod: null,
      freshness: null,
    },
  ],
};

describe('Official area evidence panel', () => {
  test('renders available evidence and keeps an unimported family unknown', () => {
    render(<OfficialAreaEvidencePanel evidence={available} />);
    expect(screen.getByTestId('official-area-subject')).toHaveTextContent('B1 2UJ');
    expect(screen.getByTestId('official-area-subject')).toHaveTextContent('E08000025');
    expect(screen.getByTestId('official-area-family-population')).toHaveTextContent('1171466');
    expect(screen.getByTestId('official-area-family-population')).toHaveTextContent('ONS');
    expect(screen.getByTestId('official-area-family-population')).toHaveTextContent('2024-06-30');
    const tenure = screen.getByTestId('official-area-family-housing.tenure');
    expect(tenure).toHaveTextContent('Unknown');
    expect(tenure).toHaveTextContent('not zero');
    expect(tenure).not.toHaveTextContent(/\b0\b/);
    expect(screen.getByTestId('official-area-evidence')).not.toHaveTextContent(/investment score/i);
    expect(screen.getByTestId('official-area-evidence')).not.toHaveTextContent(/rental demand/i);
  });

  test('partial evidence does not crash and missing geography is explicit', () => {
    const { rerender } = render(
      <OfficialAreaEvidencePanel
        evidence={{
          ...available,
          families: [available.families[2]],
        }}
      />
    );
    expect(screen.getByTestId('official-area-family-housing.tenure')).toBeInTheDocument();

    rerender(
      <OfficialAreaEvidencePanel
        evidence={{
          status: 'UNAVAILABLE',
          geographyResolved: false,
          subject: { postcode: null, localAuthorityCode: null, ukhpiGeographyCode: null, countryCode: null },
          families: [
            {
              id: 'geography',
              label: 'Geography',
              displayState: 'UNKNOWN',
              value: null,
              statement: 'Unknown. This evidence is missing or not imported, and is not zero.',
            },
          ],
        }}
      />
    );
    expect(screen.getByTestId('official-area-geography-missing')).toHaveTextContent('Geography was not resolved');
    expect(screen.getByTestId('official-area-family-geography')).toHaveTextContent('Unknown');
  });

  test('loading and error states stay visible', () => {
    const { rerender } = render(<OfficialAreaEvidencePanel loading />);
    expect(screen.getByRole('status')).toHaveTextContent(/Loading official area evidence/i);
    rerender(<OfficialAreaEvidencePanel error="Official area evidence could not be loaded." />);
    expect(screen.getByRole('alert')).toHaveTextContent(/could not be loaded/i);
  });
});
