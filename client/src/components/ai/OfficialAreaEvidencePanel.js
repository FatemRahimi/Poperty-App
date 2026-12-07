import React from 'react';
import './OfficialAreaEvidencePanel.css';

export function officialAreaPostcode({ lookupResult = null, preview = null } = {}) {
  const candidate = lookupResult?.normalizedSearch?.postcode
    || lookupResult?.postcodeIntelligence?.postcode
    || preview?.postcode
    || preview?.zip_code
    || '';
  const text = String(candidate || '').trim();
  return text || null;
}

function FamilyCard({ family }) {
  const unknown = family.displayState === 'UNKNOWN';
  return (
    <article className="oae-family" data-testid={`official-area-family-${family.id}`}>
      <header className="oae-family-head">
        <h3>{family.label}</h3>
        <span className={unknown ? 'oae-state oae-state-unknown' : 'oae-state'}>
          {unknown ? 'Unknown' : family.displayState === 'PARTIAL' ? 'Partial' : 'Available'}
        </span>
      </header>
      <p className="oae-statement">{family.statement}</p>
      {!unknown && (
        <dl className="oae-meta">
          {family.source && (
            <div>
              <dt>Source</dt>
              <dd>{family.source}</dd>
            </div>
          )}
          {family.geography && (
            <div>
              <dt>Geography</dt>
              <dd>{family.geography}</dd>
            </div>
          )}
          {family.referencePeriod && (
            <div>
              <dt>Reference period</dt>
              <dd>{family.referencePeriod}</dd>
            </div>
          )}
          {family.freshness && (
            <div>
              <dt>Freshness</dt>
              <dd>{family.freshness}</dd>
            </div>
          )}
        </dl>
      )}
    </article>
  );
}

export default function OfficialAreaEvidencePanel({
  evidence = null,
  loading = false,
  error = '',
}) {
  return (
    <section
      className="oae-panel"
      data-testid="official-area-evidence"
      aria-label="Official area evidence"
    >
      <h2>Official area evidence</h2>
      <p className="oae-limit">
        Official statistics for the area around this property. This is context, not a score,
        ranking, rental-demand measure, forecast, or investment recommendation.
      </p>
      {loading && <p role="status">Loading official area evidence…</p>}
      {!loading && error && <p className="oae-error" role="alert">{error}</p>}
      {!loading && !error && !evidence && (
        <p role="status">Official area evidence is not available for this search.</p>
      )}
      {!loading && !error && evidence && !evidence.geographyResolved && (
        <p data-testid="official-area-geography-missing">
          Geography was not resolved. Area statistics were not invented for this postcode.
        </p>
      )}
      {!loading && !error && evidence?.subject?.postcode && (
        <p className="oae-subject" data-testid="official-area-subject">
          Postcode {evidence.subject.postcode}
          {evidence.subject.localAuthorityCode ? ` · Local authority ${evidence.subject.localAuthorityCode}` : ''}
          {evidence.subject.ukhpiGeographyCode ? ` · UKHPI geography ${evidence.subject.ukhpiGeographyCode}` : ''}
        </p>
      )}
      {!loading && !error && Array.isArray(evidence?.families) && (
        <div className="oae-families">
          {evidence.families.map((family) => (
            <FamilyCard key={family.id} family={family} />
          ))}
        </div>
      )}
    </section>
  );
}
