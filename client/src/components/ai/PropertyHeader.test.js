import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import PropertyHeader from './PropertyHeader';

describe('PropertyHeader — confirmed subject', () => {
  test('Selected property is primary identity; listing evidence is secondary', () => {
    render(
      <PropertyHeader
        address="266 Hospital Street, Birmingham"
        propertyType="Office"
        originLabel="Listing evidence available"
        relationshipHint="You manage a listing for this property"
        uprn="12345"
        onChangeProperty={jest.fn()}
      />
    );
    expect(screen.getByTestId('property-header-kicker')).toHaveTextContent('Selected property');
    expect(screen.getByTestId('property-header-address')).toHaveTextContent('266 Hospital Street');
    expect(screen.getByTestId('property-header-meta')).toHaveTextContent(/Office/);
    expect(screen.getByTestId('property-header-meta')).toHaveTextContent(/Ref 12345/);
    expect(screen.getByTestId('property-header-origin')).toHaveTextContent(/Listing evidence available/);
    expect(screen.queryByText('Your listing')).not.toBeInTheDocument();
  });

  test('Change property is available', async () => {
    const onChange = jest.fn();
    render(
      <PropertyHeader address="12 Example Road" onChangeProperty={onChange} />
    );
    await userEvent.click(screen.getByTestId('change-property'));
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  test('compact summary includes type, floor area, ref, and unknown labels', () => {
    const { rerender } = render(
      <PropertyHeader
        address="Flat 10, Camomile House 2"
        propertyType="Flat"
        floorArea="62 m²"
        uprn="10002333695"
        compact
        onChangeProperty={jest.fn()}
      />
    );
    expect(screen.getByTestId('property-header-meta')).toHaveTextContent(/Flat/);
    expect(screen.getByTestId('property-header-meta')).toHaveTextContent(/62 m²/);
    expect(screen.getByTestId('property-header-meta')).toHaveTextContent(/Ref 10002333695/);

    rerender(
      <PropertyHeader
        address="Flat 10, Camomile House 2"
        compact
        onChangeProperty={jest.fn()}
      />
    );
    expect(screen.getByTestId('property-header-meta')).toHaveTextContent(/Unknown type/);
    expect(screen.getByTestId('property-header-meta')).toHaveTextContent(/Floor area unknown/);
  });
});
