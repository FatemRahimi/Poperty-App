/**
 * User-facing copy for Property Intelligence lookup / resolve errors.
 * Strips provider, env, and stack jargon.
 */
export function sanitizeIntelligenceError(raw, { kind = 'lookup' } = {}) {
  const text = String(raw || '').trim();
  const lower = text.toLowerCase();

  if (!text) {
    return kind === 'resolve'
      ? 'We could not confirm that UK address. Try another match or a fuller address.'
      : 'UK property search failed. Try again in a moment.';
  }

  if (/insufficient.?credit|no credits|credit.?balance/i.test(text)) {
    return text;
  }

  if (/session expired|please log in|unauthori[sz]ed|authentication/i.test(text)) {
    return text.includes('log') ? text : 'Session expired. Please log in again.';
  }

  if (
    /\.env\b|api[_ ]?key|propertydata|stack trace|resolver|endpoint|econnrefused|etimedout/i.test(
      lower
    )
  ) {
    return kind === 'resolve'
      ? 'UK address confirmation is temporarily unavailable. Try again shortly.'
      : 'UK address lookup is temporarily unavailable. Try again shortly.';
  }

  return text;
}

export function selectedPropertyOriginLabel({ isExternal, relationship, source } = {}) {
  if (isExternal || relationship === 'external_lookup' || relationship === 'external_linked_listing') {
    return 'UK address match';
  }
  if (relationship === 'owner' || source === 'my_listing') {
    return 'Listing evidence available';
  }
  return 'Listing evidence available';
}

/** Secondary relationship hint — never the primary property identity. */
export function selectedPropertyRelationshipHint({ relationship, source } = {}) {
  if (relationship === 'owner' || source === 'my_listing') {
    return 'You manage a listing for this property';
  }
  if (relationship === 'external_linked_listing') {
    return 'Also linked to a platform listing';
  }
  return null;
}

/**
 * DISPLAY-ONLY: remove repeated address fragments (e.g. "45, Fleet Street, 45 Fleet Street").
 * Does not alter canonical identity, UPRN, or stored payloads.
 */
export function dedupeAddressDisplay(address) {
  const text = String(address || '').trim();
  if (!text) return '';
  const parts = text.split(',').map((part) => part.trim()).filter(Boolean);
  const result = [];
  const seen = new Set();
  for (const part of parts) {
    const norm = part.toLowerCase().replace(/\s+/g, ' ');
    if (seen.has(norm)) continue;
    let isMergedPriorPair = false;
    for (let i = 0; i < result.length - 1; i += 1) {
      const combo = `${result[i]} ${result[i + 1]}`.toLowerCase().replace(/\s+/g, ' ');
      if (combo === norm) {
        isMergedPriorPair = true;
        break;
      }
    }
    if (isMergedPriorPair) continue;
    result.push(part);
    seen.add(norm);
  }
  return result.join(', ');
}

export function displaySelectedAddress(preview) {
  if (!preview) return '';
  const raw =
    preview.address_display
    || preview.title
    || [preview.address_line1, preview.city, preview.postcode].filter(Boolean).join(', ')
    || '';
  return dedupeAddressDisplay(raw) || 'Selected property';
}

/** Picker-row evidence chip: property match first, listing only as evidence. */
export function platformMatchEvidenceLabel(property) {
  if (!property) return 'Property match';
  if (
    property.matchMethod === 'postcode'
    || property.matchMethod === 'postcode_area'
    || property.matchMethod === 'postcode_address'
  ) {
    return 'Same postcode listing · not an exact address match';
  }
  return 'Property match · listing evidence';
}

export function externalMatchEvidenceLabel(match) {
  if (match?.kind === 'shell') return 'Building / shell';
  if (match?.kind === 'unit') return 'UK address / unit match';
  return 'UK address match';
}

export function discoveryPrimaryLine(match) {
  const secondary = String(match?.addressParts?.secondary || match?.secondary || '').trim();
  if (secondary) return secondary;
  return match?.address || '';
}

export function discoveryBuildingLine(match) {
  const parts = match?.addressParts || {};
  const primary = String(parts.primary || match?.primary || '').trim();
  const street = String(parts.street || match?.street || '').trim();
  const building = [primary, street].filter(Boolean).join(' ');
  const postcode = String(parts.postcode || match?.postcode || '').trim();
  if (match?.kind === 'shell') {
    return [building || match.address, postcode].filter(Boolean).join(', ');
  }
  if (String(match?.addressParts?.secondary || match?.secondary || '').trim() && building) {
    return [building, postcode].filter(Boolean).join(', ');
  }
  return postcode;
}

export function isShellDiscoveryRow(match) {
  return match?.kind === 'shell';
}

/** Haystack for client-side filter — real provider fields only; no fabricated tokens. */
export function discoveryCandidateSearchText(match) {
  if (!match || typeof match !== 'object') return '';
  const parts = match.addressParts && typeof match.addressParts === 'object' ? match.addressParts : {};
  return [
    match.address,
    match.secondary,
    match.primary,
    match.street,
    match.town,
    match.district,
    match.postcode,
    parts.secondary,
    parts.primary,
    parts.street,
    parts.town,
    parts.district,
    parts.postcode,
    match.uprn,
    match.classificationCodeDesc,
    match.kind,
  ]
    .filter((v) => v != null && String(v).trim() !== '')
    .join(' ')
    .toLowerCase();
}

function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Word-ish match so "2" does not hit postcode fragments like B1 2UJ. */
function haystackHasToken(hay, token) {
  if (!token) return true;
  const escaped = escapeRegExp(token);
  return new RegExp(`(?:^|[^a-z0-9])${escaped}(?:[^a-z0-9]|$)`, 'i').test(hay);
}

/**
 * Filter real discovery rows by flat / building / street tokens.
 * Does not invent, reorder for auto-select, or drop UPRN identity.
 */
export function filterDiscoveryCandidates(matches, filterQuery) {
  const list = Array.isArray(matches) ? matches : [];
  const q = String(filterQuery || '').trim().toLowerCase();
  if (!q) return list;
  const tokens = q.split(/\s+/).filter(Boolean);
  if (!tokens.length) return list;
  return list.filter((row) => {
    const hay = discoveryCandidateSearchText(row);
    if (hay.includes(q)) return true;
    return tokens.every((token) => haystackHasToken(hay, token));
  });
}

export function platformCandidateSearchText(property) {
  if (!property || typeof property !== 'object') return '';
  return [
    property.address_display,
    property.title,
    property.address_line1,
    property.city,
    property.postcode,
    property.zip_code,
    property.property_type,
    property.id,
  ]
    .filter((v) => v != null && String(v).trim() !== '')
    .join(' ')
    .toLowerCase();
}

export function filterPlatformCandidates(properties, filterQuery) {
  const list = Array.isArray(properties) ? properties : [];
  const q = String(filterQuery || '').trim().toLowerCase();
  if (!q) return list;
  const tokens = q.split(/\s+/).filter(Boolean);
  if (!tokens.length) return list;
  return list.filter((row) => {
    const hay = platformCandidateSearchText(row);
    if (hay.includes(q)) return true;
    return tokens.every((token) => haystackHasToken(hay, token));
  });
}

/** Extract a UK postcode from free text. Returns spaced outward code or null. */
export function extractUkPostcode(text) {
  const raw = String(text || '').toUpperCase();
  const match = raw.match(/\b([A-Z]{1,2}\d[A-Z\d]?)\s*(\d[A-Z]{2})\b/);
  if (!match) return null;
  return `${match[1]} ${match[2]}`;
}

export function isUkPostcodeOnlyQuery(query) {
  const postcode = extractUkPostcode(query);
  if (!postcode) return false;
  const compactQ = String(query || '')
    .toUpperCase()
    .replace(/[\s,]+/g, '');
  const compactPc = postcode.replace(/\s+/g, '');
  return Boolean(compactQ) && compactQ === compactPc;
}

/**
 * Offer an explicit postcode-wide /uprns search only when a fuller address returned
 * no UK candidates. Never auto-runs; never invents a postcode.
 */
export function shouldOfferPostcodeWideFallback({ query, lookupResult } = {}) {
  if (!lookupResult || typeof lookupResult !== 'object') return false;
  if (lookupResult.external?.available === false) return false;
  if (lookupResult.external?.postcodeOnly === true) return false;
  if (isUkPostcodeOnlyQuery(query)) return false;
  const matches = lookupResult.external?.matches;
  if (Array.isArray(matches) && matches.length > 0) return false;
  const postcode =
    lookupResult.normalizedSearch?.postcode
    || extractUkPostcode(query)
    || null;
  return Boolean(postcode);
}

export function postcodeWideFallbackPostcode({ query, lookupResult } = {}) {
  return (
    lookupResult?.normalizedSearch?.postcode
    || extractUkPostcode(query)
    || null
  );
}

/** Compact one-line label for dropdown rows — address first, never UPRN-first. */
export function formatDiscoveryOptionLabel(match) {
  if (!match) return '';
  const full = String(match.address || '').trim();
  if (full) return full;
  const secondary = String(match.addressParts?.secondary || match.secondary || '').trim();
  const building = discoveryBuildingLine(match);
  return [secondary, building].filter(Boolean).join(', ') || `Address ${match.uprn || ''}`.trim();
}
