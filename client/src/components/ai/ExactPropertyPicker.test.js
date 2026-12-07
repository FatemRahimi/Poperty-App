import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ExactPropertyPicker, {
  platformAddressLabel,
  unitHintFromAddress,
} from './ExactPropertyPicker';
import {
  sanitizeIntelligenceError,
  selectedPropertyOriginLabel,
  selectedPropertyRelationshipHint,
  displaySelectedAddress,
  dedupeAddressDisplay,
  platformMatchEvidenceLabel,
  externalMatchEvidenceLabel,
  filterDiscoveryCandidates,
  shouldOfferPostcodeWideFallback,
  extractUkPostcode,
  isUkPostcodeOnlyQuery,
} from '../../Utils/exactPropertyPickerDisplay';

describe('ExactPropertyPicker', () => {
  const internal = [
    {
      id: 4,
      title: 'City loft',
      address_display: 'Flat 2, 10 Marks Street, Birmingham B1 2UJ',
      property_type: 'Flat',
      source: 'marketplace',
    },
  ];

  const myListing = {
    id: 7,
    title: 'My loft',
    address_display: '266 Hospital Street, Birmingham',
    property_type: 'Office',
    source: 'my_listing',
  };

  const externalMatches = [
    {
      uprn: '1001',
      address: 'Flat 1, 10 Marks Street, Birmingham B1 2UJ',
      classificationCodeDesc: 'Flat',
    },
    {
      uprn: '1002',
      address: 'Flat 2, 10 Marks Street, Birmingham B1 2UJ',
      classificationCodeDesc: 'Flat',
    },
    {
      uprn: '1003',
      address: 'Flat 3, 10 Marks Street, Birmingham B1 2UJ',
    },
  ];

  test('requires explicit selection — does not auto-call handlers on mount', () => {
    const onSelectInternal = jest.fn();
    const onSelectExternal = jest.fn();
    render(
      <ExactPropertyPicker
        internal={internal}
        externalMatches={externalMatches}
        onSelectInternal={onSelectInternal}
        onSelectExternal={onSelectExternal}
      />
    );
    expect(screen.getByTestId('exact-property-picker')).toBeInTheDocument();
    expect(screen.getByText('Select the property')).toBeInTheDocument();
    expect(onSelectInternal).not.toHaveBeenCalled();
    expect(onSelectExternal).not.toHaveBeenCalled();
  });

  test('keeps UK addresses primary and platform listings secondary', () => {
    render(
      <ExactPropertyPicker
        internal={internal}
        externalMatches={externalMatches}
        onSelectInternal={jest.fn()}
        onSelectExternal={jest.fn()}
      />
    );
    const uk = screen.getByTestId('epp-uk-address-group');
    const platform = screen.getByTestId('epp-platform-group');
    expect(uk).toHaveTextContent('UK address / unit matches');
    expect(platform).toHaveTextContent(/Platform listings/i);
    expect(platform.tagName).toBe('DETAILS');
    expect(uk.compareDocumentPosition(platform) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(screen.queryByText(/PropertyData/i)).not.toBeInTheDocument();
  });

  test('filters candidates by flat number without inventing or auto-selecting', async () => {
    const onSelectExternal = jest.fn();
    render(
      <ExactPropertyPicker
        internal={internal}
        externalMatches={externalMatches}
        onSelectInternal={jest.fn()}
        onSelectExternal={onSelectExternal}
      />
    );
    await userEvent.type(screen.getByTestId('epp-address-filter-input'), 'Flat 2');
    expect(screen.queryByTestId('epp-uk-1001')).not.toBeInTheDocument();
    expect(screen.getByTestId('epp-uk-1002')).toBeInTheDocument();
    expect(screen.queryByTestId('epp-uk-1003')).not.toBeInTheDocument();
    expect(screen.getByTestId('epp-filter-meta')).toHaveTextContent(/Showing/i);
    expect(onSelectExternal).not.toHaveBeenCalled();
  });

  test('platform listing is Property match evidence — not Your listing identity', () => {
    render(
      <ExactPropertyPicker
        internal={[myListing]}
        externalMatches={[]}
        onSelectInternal={jest.fn()}
        onSelectExternal={jest.fn()}
      />
    );
    const row = screen.getByTestId('epp-platform-7');
    expect(row.querySelector('.epp-address')).toHaveTextContent(/266 Hospital Street/);
    expect(row).toHaveTextContent(/Property match/);
    expect(row).toHaveTextContent(/listing evidence/i);
    expect(row).not.toHaveTextContent(/^Your listing$/);
    expect(screen.queryByText('Your listing')).not.toBeInTheDocument();
  });

  test('renders multiple external UPRNs as separate selectable rows — no fabricated flats', async () => {
    const onSelectExternal = jest.fn();
    render(
      <ExactPropertyPicker
        internal={[]}
        externalMatches={externalMatches}
        onSelectInternal={jest.fn()}
        onSelectExternal={onSelectExternal}
      />
    );
    expect(screen.getByTestId('epp-uk-1001')).toBeInTheDocument();
    expect(screen.getByTestId('epp-uk-1002')).toBeInTheDocument();
    expect(screen.getByTestId('epp-uk-1003')).toBeInTheDocument();
    expect(screen.queryByTestId('epp-uk-1004')).not.toBeInTheDocument();
    await userEvent.click(screen.getByTestId('epp-uk-1002'));
    expect(onSelectExternal).toHaveBeenCalledTimes(1);
    expect(onSelectExternal.mock.calls[0][0].uprn).toBe('1002');
  });

  test('keeps UPRN secondary and address primary', () => {
    render(
      <ExactPropertyPicker
        internal={[]}
        externalMatches={[externalMatches[0]]}
        onSelectInternal={jest.fn()}
        onSelectExternal={jest.fn()}
      />
    );
    const row = screen.getByTestId('epp-uk-1001');
    const address = row.querySelector('.epp-address');
    const uprn = row.querySelector('[data-testid="epp-uprn-secondary"]');
    expect(address).toHaveTextContent(/Flat 1/);
    expect(uprn).toHaveTextContent('Ref 1001');
    expect(row.textContent.indexOf('Flat 1')).toBeLessThan(row.textContent.indexOf('Ref 1001'));
    expect(screen.queryByText(/^UPRN /)).not.toBeInTheDocument();
    expect(row).toHaveTextContent(externalMatchEvidenceLabel());
  });

  test('does not fabricate bedrooms, bathrooms, value or rent on rows', () => {
    render(
      <ExactPropertyPicker
        internal={internal}
        externalMatches={externalMatches}
        onSelectInternal={jest.fn()}
        onSelectExternal={jest.fn()}
      />
    );
    expect(screen.queryByText(/bedroom/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/bathroom/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/£/)).not.toBeInTheDocument();
    expect(screen.queryByText(/\/mo/i)).not.toBeInTheDocument();
  });

  test('shows filter-or-full-address hint when exact property may be missing', () => {
    render(
      <ExactPropertyPicker
        internal={[]}
        externalMatches={externalMatches}
        onSelectInternal={jest.fn()}
        onSelectExternal={jest.fn()}
      />
    );
    expect(screen.getByTestId('epp-flat-hint')).toHaveTextContent(
      /Can't see the exact property\? Filter by flat, building or street/i
    );
  });

  test('dropdown keeps white surface, bounded list scroll and focus styles', () => {
    const css = require('fs').readFileSync(
      require('path').join(__dirname, 'ExactPropertyPicker.css'),
      'utf8'
    );
    expect(css).toMatch(/overflow-x:\s*hidden/);
    expect(css).toMatch(/overflow-wrap:\s*anywhere/);
    expect(css).toMatch(/max-width:\s*100%/);
    expect(css).toMatch(/\.epp-root--dropdown[\s\S]*width:\s*100%/);
    expect(css).toMatch(/\.epp-root--dropdown[\s\S]*max-width:\s*100%/);
    expect(css).toMatch(/\.epp-dropdown[\s\S]*background:\s*#ffffff/);
    expect(css).toMatch(/\.epp-list[\s\S]*max-height:\s*15\.5rem/);
    expect(css).toMatch(/\.epp-list[\s\S]*overflow-y:\s*auto/);
    expect(css).toMatch(/\.epp-row:focus-visible/);
  });

  test('supports keyboard highlight, Enter select and Escape close', async () => {
    const onSelectExternal = jest.fn();
    render(
      <ExactPropertyPicker
        internal={[]}
        externalMatches={externalMatches}
        onSelectInternal={jest.fn()}
        onSelectExternal={onSelectExternal}
      />
    );
    const input = screen.getByTestId('epp-address-filter-input');
    input.focus();
    fireEvent.keyDown(input, { key: 'ArrowDown' });
    expect(screen.getByTestId('epp-uk-1001')).toHaveClass('epp-row--active');
    fireEvent.keyDown(input, { key: 'ArrowDown' });
    expect(screen.getByTestId('epp-uk-1002')).toHaveClass('epp-row--active');
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(onSelectExternal).toHaveBeenCalledTimes(1);
    expect(onSelectExternal.mock.calls[0][0].uprn).toBe('1002');
    expect(screen.queryByTestId('epp-dropdown')).not.toBeInTheDocument();

    fireEvent.click(screen.getByTestId('epp-dropdown-toggle'));
    expect(screen.getByTestId('epp-dropdown')).toBeInTheDocument();
    fireEvent.keyDown(screen.getByTestId('epp-address-filter-input'), { key: 'Escape' });
    expect(screen.queryByTestId('epp-dropdown')).not.toBeInTheDocument();
  });

  test('platformAddressLabel prefers full address over id', () => {
    expect(
      platformAddressLabel({ id: 9, address_display: '12 High St', title: 'Nice house' })
    ).toBe('12 High St');
    expect(unitHintFromAddress('Flat 3, Tower Block, B1 1AA')).toMatch(/Flat 3/i);
  });

  test('one discovery row does not auto-select', () => {
    const onSelectExternal = jest.fn();
    render(
      <ExactPropertyPicker
        internal={[]}
        externalMatches={[externalMatches[0]]}
        onSelectInternal={jest.fn()}
        onSelectExternal={onSelectExternal}
      />
    );
    expect(screen.getByTestId('epp-filter-meta')).toHaveTextContent(/not selected automatically/i);
    expect(onSelectExternal).not.toHaveBeenCalled();
  });

  test('preserves provider secondary/primary and UPRN as string — no fabricated flats', () => {
    render(
      <ExactPropertyPicker
        internal={[]}
        externalMatches={[
          {
            uprn: '100023351679',
            address: 'FLAT 1, 198, BARCOMBE AVENUE, LONDON, SW2 3BD',
            addressParts: {
              secondary: 'FLAT 1',
              primary: '198',
              street: 'BARCOMBE AVENUE',
              postcode: 'SW2 3BD',
            },
            secondary: 'FLAT 1',
            primary: '198',
            kind: 'unit',
            classificationCode: 'RD06',
            classificationCodeDesc: 'Flat',
          },
          {
            uprn: '100023351680',
            address: 'FLAT 2, 198, BARCOMBE AVENUE, LONDON, SW2 3BD',
            addressParts: {
              secondary: 'FLAT 2',
              primary: '198',
              street: 'BARCOMBE AVENUE',
              postcode: 'SW2 3BD',
            },
            secondary: 'FLAT 2',
            primary: '198',
            kind: 'unit',
          },
        ]}
        onSelectInternal={jest.fn()}
        onSelectExternal={jest.fn()}
      />
    );
    const row = screen.getByTestId('epp-uk-100023351679');
    expect(row.querySelector('.epp-address')).toHaveTextContent('FLAT 1');
    expect(row.querySelector('.epp-secondary')).toHaveTextContent(/198.*BARCOMBE AVENUE/i);
    expect(row).toHaveTextContent('Ref 100023351679');
    expect(screen.queryByText(/Flat B/i)).not.toBeInTheDocument();
    expect(screen.queryByTestId('epp-uk-fabricated')).not.toBeInTheDocument();
  });

  test('shell rows are distinguishable from units and remain selectable as buildings', () => {
    render(
      <ExactPropertyPicker
        internal={[]}
        externalMatches={[
          {
            uprn: '100023351677',
            address: '198, BARCOMBE AVENUE, LONDON, SW2 3BD',
            addressParts: { secondary: null, primary: '198', street: 'BARCOMBE AVENUE', postcode: 'SW2 3BD' },
            kind: 'shell',
            classificationCodeDesc: 'Parent Shell',
          },
          {
            uprn: '100023351679',
            address: 'FLAT 1, 198, BARCOMBE AVENUE, LONDON, SW2 3BD',
            addressParts: { secondary: 'FLAT 1', primary: '198', street: 'BARCOMBE AVENUE' },
            kind: 'unit',
          },
        ]}
        onSelectInternal={jest.fn()}
        onSelectExternal={jest.fn()}
      />
    );
    expect(screen.getByTestId('epp-uk-address-group')).toHaveTextContent('UK address / unit matches');
    expect(screen.getByTestId('epp-building-shell-group')).toHaveTextContent('Building / shell');
    const shell = screen.getByTestId('epp-uk-100023351677');
    expect(shell).toHaveAttribute('data-kind', 'shell');
    expect(shell).toHaveTextContent('Building / shell');
    expect(shell.querySelector('.epp-address')).not.toHaveTextContent(/Flat/i);
    expect(screen.getByTestId('epp-uk-100023351679')).toHaveAttribute('data-kind', 'unit');
  });

  test('named-unit warning and truncation note render without claiming completeness', () => {
    render(
      <ExactPropertyPicker
        internal={[]}
        externalMatches={[
          {
            uprn: '1',
            address: '30, FULHAM PARK GARDENS',
            kind: 'shell',
            classificationCodeDesc: 'Property Shell',
          },
        ]}
        namedUnitUnconfirmed
        potentiallyTruncated
        onSelectInternal={jest.fn()}
        onSelectExternal={jest.fn()}
      />
    );
    expect(screen.getByTestId('epp-named-unit-warning')).toHaveTextContent(/named unit was not confirmed/i);
    expect(screen.getByTestId('epp-truncation-note')).toHaveTextContent(/not claimed complete/i);
    expect(screen.queryByText(/postcode is complete/i)).not.toBeInTheDocument();
  });

  test('same-postcode listings stay in the property-match group with a non-exact label', () => {
    render(
      <ExactPropertyPicker
        internal={[
          {
            id: 88,
            address_display: '88 Colmore Row, Birmingham',
            matchMethod: 'postcode',
            source: 'marketplace',
          },
        ]}
        externalMatches={[
          {
            uprn: '10',
            address: '10 Colmore Row, Birmingham',
            kind: 'address',
          },
        ]}
        onSelectInternal={jest.fn()}
        onSelectExternal={jest.fn()}
      />
    );
    expect(screen.getByTestId('epp-platform-88')).toHaveTextContent(
      /Same postcode listing · not an exact address match/
    );
    expect(screen.getByTestId('epp-uk-10')).toBeInTheDocument();
    expect(screen.getByTestId('epp-uk-address-group')).not.toHaveTextContent('88 Colmore');
  });

});

describe('exactPropertyPickerDisplay helpers', () => {
  test('filterDiscoveryCandidates matches building/street tokens without fabricating rows', () => {
    const rows = [
      {
        uprn: '1',
        address: 'FLAT 1, 10 MARKS STREET, B1 2UJ',
        addressParts: { secondary: 'FLAT 1', primary: '10', street: 'MARKS STREET', postcode: 'B1 2UJ' },
        kind: 'unit',
      },
      {
        uprn: '2',
        address: 'FLAT 9, 22 HIGH STREET, B1 2UJ',
        addressParts: { secondary: 'FLAT 9', primary: '22', street: 'HIGH STREET', postcode: 'B1 2UJ' },
        kind: 'unit',
      },
    ];
    const filtered = filterDiscoveryCandidates(rows, '10 marks');
    expect(filtered).toHaveLength(1);
    expect(filtered[0].uprn).toBe('1');
    expect(filterDiscoveryCandidates(rows, '')).toHaveLength(2);
  });

  test('postcode-wide fallback is offered only after empty full-address UK matches', () => {
    expect(extractUkPostcode('Flat 2, 10 Marks Street, B1 2UJ')).toBe('B1 2UJ');
    expect(isUkPostcodeOnlyQuery('B1 2UJ')).toBe(true);
    expect(isUkPostcodeOnlyQuery('Flat 2, B1 2UJ')).toBe(false);
    expect(shouldOfferPostcodeWideFallback({
      query: 'Flat 99, 10 Marks Street, B1 2UJ',
      lookupResult: {
        external: { available: true, matches: [], postcodeOnly: false },
        normalizedSearch: { postcode: 'B1 2UJ' },
      },
    })).toBe(true);
    expect(shouldOfferPostcodeWideFallback({
      query: 'B1 2UJ',
      lookupResult: {
        external: { available: true, matches: [], postcodeOnly: true },
        normalizedSearch: { postcode: 'B1 2UJ' },
      },
    })).toBe(false);
    expect(shouldOfferPostcodeWideFallback({
      query: 'Flat 1, B1 2UJ',
      lookupResult: {
        external: { available: true, matches: [{ uprn: '1', address: 'Flat 1' }], postcodeOnly: false },
        normalizedSearch: { postcode: 'B1 2UJ' },
      },
    })).toBe(false);
  });

  test('sanitizes provider jargon', () => {
    expect(sanitizeIntelligenceError('PropertyData API key missing in .env')).toMatch(
      /temporarily unavailable/i
    );
    expect(sanitizeIntelligenceError('Session expired. Please log in again.')).toMatch(/Session expired/);
  });

  test('origin labels are evidence — never Your listing as product identity', () => {
    expect(selectedPropertyOriginLabel({ isExternal: true })).toBe('UK address match');
    expect(selectedPropertyOriginLabel({ relationship: 'public' })).toBe('Listing evidence available');
    expect(selectedPropertyOriginLabel({ relationship: 'owner', source: 'my_listing' })).toBe(
      'Listing evidence available'
    );
    expect(selectedPropertyRelationshipHint({ relationship: 'owner' })).toMatch(/manage a listing/i);
    expect(platformMatchEvidenceLabel({ source: 'my_listing' })).toMatch(/Property match/);
    expect(platformMatchEvidenceLabel({ matchMethod: 'postcode_address' })).toMatch(
      /Same postcode listing · not an exact address match/
    );
    expect(displaySelectedAddress({ address_display: '1 Test Rd', title: 'X' })).toBe('1 Test Rd');
  });

  test('dedupeAddressDisplay removes repeated address fragments for display only', () => {
    expect(
      dedupeAddressDisplay(
        '45, Fleet Street, 45 Fleet Street, Birmingham, B74 3QQ, United Kingdom'
      )
    ).toBe('45, Fleet Street, Birmingham, B74 3QQ, United Kingdom');
    expect(
      dedupeAddressDisplay('30, Bordesley Street, 30 Bordesley Street, Birmingham, B5 5PH')
    ).toBe('30, Bordesley Street, Birmingham, B5 5PH');
    expect(
      dedupeAddressDisplay(
        '9, St Clements Road, Nechells, 9 St Clements Road, Nechells, Birmingham, B7 4PT'
      )
    ).toBe('9, St Clements Road, Nechells, Birmingham, B7 4PT');
    expect(dedupeAddressDisplay('Flat 10, Camomile House 2, London, NW9 4GE')).toBe(
      'Flat 10, Camomile House 2, London, NW9 4GE'
    );
    expect(
      displaySelectedAddress({
        address_display: '45, Fleet Street, 45 Fleet Street, Birmingham, B74 3QQ',
      })
    ).toBe('45, Fleet Street, Birmingham, B74 3QQ');
  });
});
