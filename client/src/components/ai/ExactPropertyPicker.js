import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { sanitizePropertyTypeDisplay } from '../../Utils/propertyFactsDisplay';
import {
  platformMatchEvidenceLabel,
  externalMatchEvidenceLabel,
  discoveryBuildingLine,
  isShellDiscoveryRow,
  filterDiscoveryCandidates,
  filterPlatformCandidates,
  formatDiscoveryOptionLabel,
} from '../../Utils/exactPropertyPickerDisplay';
import './ExactPropertyPicker.css';

/** Address-first label for platform listings — never UPRN-first. */
export function platformAddressLabel(property) {
  if (!property) return 'Property';
  return (
    property.address_display
    || property.title
    || [property.address_line1, property.city, property.postcode].filter(Boolean).join(', ')
    || `Property #${property.id}`
  );
}

/** Unit / flat hint when present as distinct text from the main address. */
export function unitHintFromAddress(address, title) {
  const text = String(address || title || '');
  const m = text.match(/\b((?:flat|apartment|apt|unit|studio|maisonette|penthouse)\s+[^\s,]+)/i);
  return m ? m[1] : null;
}

export function knownPropertyType(value) {
  return sanitizePropertyTypeDisplay(value);
}

/**
 * Compact searchable address dropdown — filter → keyboard → select.
 * No autocomplete vendor; no invented flats or speculative attributes.
 */
export default function ExactPropertyPicker({
  postcodeLabel,
  internal = [],
  externalMatches = [],
  selectedId,
  selectedUprn,
  loadingPreviewId,
  resolvingExternal,
  namedUnitUnconfirmed = false,
  potentiallyTruncated = false,
  onSelectInternal,
  onSelectExternal,
}) {
  const listboxId = useId();
  const filterInputRef = useRef(null);
  const [addressFilter, setAddressFilter] = useState('');
  const [open, setOpen] = useState(true);
  const [activeIndex, setActiveIndex] = useState(-1);

  const hasInternal = internal.length > 0;
  const hasExternal = externalMatches.length > 0;

  const filteredExternal = useMemo(
    () => filterDiscoveryCandidates(externalMatches, addressFilter),
    [externalMatches, addressFilter]
  );
  const filteredInternal = useMemo(
    () => filterPlatformCandidates(internal, addressFilter),
    [internal, addressFilter]
  );

  const unitRows = filteredExternal.filter((m) => m.kind !== 'shell');
  const shellRows = filteredExternal.filter((m) => m.kind === 'shell');
  const ukOptions = useMemo(() => [...unitRows, ...shellRows], [unitRows, shellRows]);
  const filterActive = Boolean(String(addressFilter || '').trim());
  const totalCount = externalMatches.length + internal.length;
  const visibleUkCount = ukOptions.length;

  useEffect(() => {
    setOpen(true);
    setActiveIndex(-1);
  }, [externalMatches, internal]);

  useEffect(() => {
    setActiveIndex(-1);
  }, [addressFilter]);

  if (!hasInternal && !hasExternal) return null;

  const selectUkAt = (index) => {
    const match = ukOptions[index];
    if (!match || resolvingExternal) return;
    onSelectExternal(match);
    setOpen(false);
    setActiveIndex(-1);
  };

  const onFilterKeyDown = (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      setOpen(false);
      setActiveIndex(-1);
      return;
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (!open) setOpen(true);
      if (!ukOptions.length) return;
      setActiveIndex((prev) => (prev + 1) % ukOptions.length);
      return;
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (!open) setOpen(true);
      if (!ukOptions.length) return;
      setActiveIndex((prev) => (prev <= 0 ? ukOptions.length - 1 : prev - 1));
      return;
    }
    if (event.key === 'Enter') {
      if (open && activeIndex >= 0 && ukOptions[activeIndex]) {
        event.preventDefault();
        selectUkAt(activeIndex);
      }
      return;
    }
    if (event.key === 'Home' && open && ukOptions.length) {
      event.preventDefault();
      setActiveIndex(0);
      return;
    }
    if (event.key === 'End' && open && ukOptions.length) {
      event.preventDefault();
      setActiveIndex(ukOptions.length - 1);
    }
  };

  const activeOption = activeIndex >= 0 ? ukOptions[activeIndex] : null;
  const activeId = activeOption ? `epp-option-${activeOption.uprn}` : undefined;

  return (
    <section
      className="epp-root epp-root--dropdown"
      data-testid="exact-property-picker"
      aria-labelledby="epp-heading"
    >
      <header className="epp-header">
        <h2 id="epp-heading" className="epp-heading">
          Select the property
          {postcodeLabel ? (
            <span className="epp-heading-postcode"> in {postcodeLabel}</span>
          ) : null}
        </h2>
        <p className="epp-support">
          Choose one address from the list. Nothing is selected automatically.
        </p>
        {namedUnitUnconfirmed ? (
          <p className="epp-named-unit-warning" data-testid="epp-named-unit-warning">
            The named unit was not confirmed. A building or shell is not that named flat —
            select a returned address below.
          </p>
        ) : null}
        {potentiallyTruncated ? (
          <p className="epp-truncation-note" data-testid="epp-truncation-note">
            Address list may be incomplete. The provider returned its maximum number of
            results — this postcode is not claimed complete.
          </p>
        ) : null}
      </header>

      <p className="epp-select-prompt" data-testid="epp-select-exact-property">
        Select the exact property. Nothing is chosen until you pick a returned address.
      </p>

      <div className="epp-combobox" data-testid="epp-address-filter">
        <label className="epp-filter-label" htmlFor="epp-address-filter-input">
          Filter addresses
        </label>
        <div className="epp-combobox-field">
          <input
            ref={filterInputRef}
            id="epp-address-filter-input"
            type="search"
            role="combobox"
            className="epp-filter-input"
            value={addressFilter}
            onChange={(e) => {
              setAddressFilter(e.target.value);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            onKeyDown={onFilterKeyDown}
            placeholder="Flat, building number or street…"
            autoComplete="off"
            spellCheck={false}
            aria-expanded={open}
            aria-controls={listboxId}
            aria-autocomplete="list"
            aria-activedescendant={activeId}
            data-testid="epp-address-filter-input"
          />
          <button
            type="button"
            className="epp-combobox-toggle"
            aria-label={open ? 'Close address list' : 'Open address list'}
            aria-expanded={open}
            aria-controls={listboxId}
            onClick={() => setOpen((value) => !value)}
            data-testid="epp-dropdown-toggle"
          >
            {open ? 'Hide' : 'Show'}
          </button>
        </div>
        <p className="epp-filter-meta" data-testid="epp-filter-meta" aria-live="polite">
          {filterActive
            ? `Showing ${visibleUkCount} of ${externalMatches.length} UK addresses`
            : `${totalCount} returned match${totalCount === 1 ? '' : 'es'} — not selected automatically`}
        </p>

        {open && (
          <div className="epp-dropdown" data-testid="epp-dropdown">
            <div
              className="epp-group epp-group--primary"
              data-testid="epp-uk-address-group"
            >
              <p className="epp-group-title" id={`${listboxId}-label`}>
                UK address / unit matches
              </p>
              {ukOptions.length > 0 ? (
                <ul
                  id={listboxId}
                  className="epp-list"
                  role="listbox"
                  aria-labelledby={`${listboxId}-label`}
                >
                  {ukOptions.map((match, index) => {
                    const shell = isShellDiscoveryRow(match);
                    const label = formatDiscoveryOptionLabel(match);
                    const building = discoveryBuildingLine(match);
                    const selected = Boolean(
                      selectedUprn && String(selectedUprn) === String(match.uprn)
                    );
                    const active = index === activeIndex;
                    const type = knownPropertyType(
                      shell
                        ? null
                        : (match.classificationCodeDesc || match.propertyType || match.property_type)
                    );
                    return (
                      <li key={`epp-ext-${match.uprn}`} role="none">
                        <button
                          type="button"
                          id={`epp-option-${match.uprn}`}
                          role="option"
                          aria-selected={selected || active}
                          className={`epp-row epp-row--external ${shell ? 'epp-row--shell' : ''} ${selected ? 'epp-row--selected' : ''} ${active ? 'epp-row--active' : ''}`}
                          onClick={() => selectUkAt(index)}
                          onMouseEnter={() => setActiveIndex(index)}
                          disabled={resolvingExternal}
                          data-testid={`epp-uk-${match.uprn}`}
                          data-uprn={match.uprn}
                          data-kind={match.kind || 'address'}
                        >
                          <span className="epp-row-body">
                            <span className="epp-address">{label}</span>
                            {building && building !== label ? (
                              <span className="epp-secondary">{building}</span>
                            ) : null}
                            <span className="epp-origin">
                              {shell ? (
                                <span className="epp-shell-badge">Building / shell</span>
                              ) : (
                                externalMatchEvidenceLabel(match)
                              )}
                              {type && !shell ? ` · ${type}` : ''}
                            </span>
                            {match.uprn != null && match.uprn !== '' && (
                              <span className="epp-uprn-secondary" data-testid="epp-uprn-secondary">
                                Ref {match.uprn}
                              </span>
                            )}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="epp-filter-empty" data-testid="epp-filter-empty-units">
                  {filterActive
                    ? 'No UK address or unit matches for this filter. Try another flat, building or street.'
                    : 'No UK address or unit matches in this result set.'}
                </p>
              )}
            </div>

            {shellRows.length > 0 && (
              <p className="epp-shell-note" data-testid="epp-building-shell-group">
                Building / shell rows are marked separately — a shell is not a named flat.
              </p>
            )}
          </div>
        )}
      </div>

      {hasInternal && (
        <details
          className="epp-group epp-group--secondary"
          data-testid="epp-platform-group"
        >
          <summary className="epp-group-summary">
            Platform listings
            <span className="epp-group-summary-meta">
              {filteredInternal.length}
              {filterActive ? ` of ${internal.length}` : ''} · secondary path
            </span>
          </summary>
          <p className="epp-secondary-note">
            Property matches below are marketplace listings used as evidence. They are not a
            substitute for an exact UK address when one is available.
          </p>
          {filteredInternal.length > 0 ? (
            <ul className="epp-list epp-list--platform" role="listbox" aria-label="Platform listings">
              {filteredInternal.map((p) => {
                const address = platformAddressLabel(p);
                const unit = unitHintFromAddress(p.address_display, p.title);
                const type = knownPropertyType(p.property_type);
                const origin = platformMatchEvidenceLabel(p);
                const selected = selectedId === p.id;
                const loading = loadingPreviewId === p.id;
                return (
                  <li key={`epp-int-${p.id}`} role="none">
                    <button
                      type="button"
                      role="option"
                      aria-selected={selected}
                      className={`epp-row ${selected ? 'epp-row--selected' : ''}`}
                      onClick={() => onSelectInternal(p.id)}
                      disabled={loading || resolvingExternal}
                      data-testid={`epp-platform-${p.id}`}
                    >
                      <span className="epp-row-body">
                        <span className="epp-address">{address}</span>
                        {(unit || type) && (
                          <span className="epp-secondary">
                            {[unit && unit !== address ? unit : null, type]
                              .filter(Boolean)
                              .join(' · ')}
                          </span>
                        )}
                        <span className="epp-origin">{origin}</span>
                        {loading ? (
                          <span className="epp-status">Loading…</span>
                        ) : selected ? (
                          <span className="epp-status">Selected</span>
                        ) : null}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="epp-filter-empty" data-testid="epp-filter-empty-platform">
              No platform listings match this filter.
            </p>
          )}
        </details>
      )}

      <p className="epp-flat-hint" data-testid="epp-flat-hint">
        Can&apos;t see the exact property? Filter by flat, building or street — or search again
        with the full address.
      </p>
    </section>
  );
}
