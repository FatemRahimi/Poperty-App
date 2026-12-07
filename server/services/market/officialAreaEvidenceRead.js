/**
 * Read path for the existing official area evidence composer.
 * Projects a display envelope. It does not calculate a second evidence model.
 */

const { getOfficialAreaEvidenceProfile } = require('./officialAreaEvidenceProfile');
const {
  FORBIDDEN_PROFILE_INFERENCE_KEYS,
} = require('../../architecture/officialAreaEvidenceProfileContract');

const FAMILY_LABELS = Object.freeze({
  geography: 'Geography',
  market: 'Official market statistics',
  population: 'Population',
  deprivation: 'Deprivation',
  'housing.tenure': 'Housing tenure',
});

function finiteNumber(value) {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

function textOrNull(value) {
  if (value == null) return null;
  const text = String(value).trim();
  return text || null;
}

function defaultStores() {
  return {
    geographyStore: require('./geographyCrosswalkStore').createPostgresGeographyStore(),
    ukhpiStore: require('./ukhpiStore').createPostgresUkhpiStore(),
    saleStore: require('./officialSaleTransactionRepository').createPostgresOfficialSaleStore(),
    populationStore: require('./onsMyeLadPopulationStore').createPostgresOnsMyeLadPopulationStore(),
    iodStore: require('./iod2025LadStore').createPostgresIod2025LadStore(),
    tenureStore: require('./census2021Ts054TenureStore').createPostgresCensus2021Ts054TenureStore(),
  };
}

function isAvailableStatus(status) {
  return status === 'SUFFICIENT' || status === 'PARTIAL';
}

function geographyStatement(family) {
  const subject = family?.subject || {};
  const lad = textOrNull(subject.localAuthorityCode);
  const ukhpi = textOrNull(subject.ukhpiGeographyCode);
  if (!lad && !ukhpi) return 'Geography resolved without a local-authority code.';
  return `Local authority ${lad || 'unknown'}. UKHPI geography ${ukhpi || 'unknown'}. These codes are different identities.`;
}

function populationStatement(family) {
  const count = finiteNumber(family?.metrics?.totalUsualResidentPopulation);
  if (count == null) return 'Population evidence is present, but the usual-resident count was not available.';
  return `Usual resident population: ${count}.`;
}

function deprivationStatement(family) {
  const rank = finiteNumber(family?.metrics?.imdRankOfAverageScore);
  if (rank == null) return 'Deprivation evidence is present, but the IMD rank was not available.';
  return `IMD rank of average score: ${rank}. This is the published index rank, not an investment ranking.`;
}

function tenureStatement(family) {
  const rows = Array.isArray(family?.observations) ? family.observations.length : null;
  const period = textOrNull(family?.subject?.referencePeriod);
  if (!rows) return `Census tenure evidence is present${period ? ` for ${period}` : ''}.`;
  return `Census tenure category rows recorded: ${rows}${period ? ` (${period})` : ''}.`;
}

function marketStatement(family) {
  const parts = [];
  const transactions = family?.transactions;
  const coverage = transactions?.coverage?.state || family?.coverage?.hmlr?.state || null;
  const imported = coverage !== 'NOT_IMPORTED' && coverage !== 'EMPTY' && coverage !== 'ERROR';
  const count = finiteNumber(transactions?.transactionCount);
  if (imported && transactions?.status === 'SUFFICIENT' && count != null) {
    const period = transactions.period;
    const window = period?.start && period?.end ? ` from ${period.start} to ${period.end}` : '';
    parts.push(`Sold transactions in the postcode window${window}: ${count}.`);
  }
  const median = transactions?.medianEvidence;
  const medianValue = finiteNumber(median?.value);
  if (imported && median?.sufficiency?.state === 'SUFFICIENT' && medianValue != null) {
    parts.push(`Median sold price in that window: £${medianValue}. Derived from recorded prices, not a valuation.`);
  }
  const oneYear = family?.hpi?.oneYear;
  const change = finiteNumber(oneYear?.percentageChange);
  if (oneYear?.status === 'SUFFICIENT' && change != null) {
    parts.push(`UKHPI one-year index change: ${change}%. Derived historical index movement, not a forecast.`);
  }
  if (!parts.length) return 'Some official market evidence is present, but no headline figure was sufficient to show.';
  return parts.join(' ');
}

function factFor(entry, profile) {
  const families = profile?.families;
  if (!families || !isAvailableStatus(entry.status)) return null;
  if (entry.family === 'geography') return geographyStatement(families.geography);
  if (entry.family === 'population') return populationStatement(families.population);
  if (entry.family === 'deprivation') return deprivationStatement(families.deprivation);
  if (entry.family === 'housing.tenure') return tenureStatement(families.housing?.tenure);
  if (entry.family === 'market') return marketStatement(families.market);
  return null;
}

function sourceFor(entry, profile) {
  const families = profile?.families;
  if (!families || !isAvailableStatus(entry.status)) return null;
  if (entry.family === 'population') return textOrNull(families.population?.observation?.source);
  if (entry.family === 'deprivation') return textOrNull(families.deprivation?.observation?.source);
  if (entry.family === 'housing.tenure') {
    return textOrNull(families.housing?.tenure?.observations?.[0]?.source)
      || textOrNull(families.housing?.tenure?.provenance?.source);
  }
  if (entry.family === 'market') {
    return textOrNull(families.market?.transactions?.provenance?.source)
      || textOrNull(families.market?.hpi?.oneYear?.provenance?.source);
  }
  if (entry.family === 'geography') return textOrNull(families.geography?.provenance?.source) || 'official geography crosswalk';
  return null;
}

function geographyLabel(entry, profile) {
  const families = profile?.families;
  if (!families || !isAvailableStatus(entry.status)) return null;
  if (entry.family === 'population') return textOrNull(families.population?.subject?.geographyName) || textOrNull(families.population?.subject?.geographyCode);
  if (entry.family === 'deprivation') return textOrNull(families.deprivation?.subject?.geographyName) || textOrNull(families.deprivation?.subject?.geographyCode);
  if (entry.family === 'housing.tenure') return textOrNull(families.housing?.tenure?.subject?.geographyName) || textOrNull(families.housing?.tenure?.subject?.geographyCode);
  if (entry.family === 'market') {
    return textOrNull(families.market?.subject?.geographyName)
      || textOrNull(families.market?.subject?.postcode)
      || textOrNull(families.market?.subject?.geographyCode);
  }
  if (entry.family === 'geography') return textOrNull(profile.subject?.localAuthorityCode);
  return null;
}

function freshnessFor(entry, profile) {
  const families = profile?.families;
  if (!families || !isAvailableStatus(entry.status)) return textOrNull(profile?.generatedAt);
  if (entry.family === 'population') return textOrNull(families.population?.observation?.releaseLabel);
  if (entry.family === 'deprivation') return textOrNull(families.deprivation?.observation?.releaseLabel);
  if (entry.family === 'housing.tenure') return textOrNull(families.housing?.tenure?.observations?.[0]?.edition);
  if (entry.family === 'market') return textOrNull(families.market?.hpi?.oneYear?.releaseLabel) || textOrNull(profile?.generatedAt);
  return textOrNull(families.geography?.coverage?.releaseLabel) || textOrNull(profile?.generatedAt);
}

function measuredValue(entry, profile) {
  if (!isAvailableStatus(entry.status) || !profile?.families) return null;
  if (entry.family === 'population') {
    return finiteNumber(profile.families.population?.metrics?.totalUsualResidentPopulation);
  }
  if (entry.family === 'deprivation') {
    return finiteNumber(profile.families.deprivation?.metrics?.imdRankOfAverageScore);
  }
  return null;
}

function presentFamily(entry, profile) {
  const available = isAvailableStatus(entry.status);
  const statement = available
    ? factFor(entry, profile)
    : 'Unknown. This evidence is missing or not imported, and is not zero.';
  return {
    id: entry.family,
    label: FAMILY_LABELS[entry.family] || entry.family,
    displayState: available ? entry.status : 'UNKNOWN',
    composerStatus: entry.status || 'UNAVAILABLE',
    reason: entry.reason || null,
    value: measuredValue(entry, profile),
    statement,
    source: sourceFor(entry, profile),
    geography: geographyLabel(entry, profile),
    referencePeriod: entry.referencePeriod || null,
    freshness: freshnessFor(entry, profile),
  };
}

function presentOfficialAreaEvidence(profile) {
  const familyStatus = Array.isArray(profile?.familyStatus) ? profile.familyStatus : [];
  const families = familyStatus.map((entry) => presentFamily(entry, profile));
  const evidence = {
    schemaVersion: profile?.schemaVersion || null,
    status: profile?.status || 'UNAVAILABLE',
    reason: profile?.reason || null,
    generatedAt: profile?.generatedAt || null,
    subject: {
      postcode: profile?.subject?.postcode || null,
      localAuthorityCode: profile?.subject?.localAuthorityCode || null,
      ukhpiGeographyCode: profile?.subject?.ukhpiGeographyCode || null,
      countryCode: profile?.subject?.countryCode || null,
    },
    geographyResolved: Boolean(profile?.families),
    limitations: Array.isArray(profile?.limitations) ? profile.limitations.filter((item) => typeof item === 'string') : [],
    families,
  };
  const serialised = JSON.stringify(evidence);
  FORBIDDEN_PROFILE_INFERENCE_KEYS.forEach((key) => {
    if (new RegExp(`"${key}"`).test(serialised)) {
      throw new Error(`forbidden_area_evidence_display_field:${key}`);
    }
  });
  return evidence;
}

async function readOfficialAreaEvidence({
  postcode = null,
  stores = null,
  asOf = null,
  generatedAt = new Date().toISOString(),
} = {}) {
  const boundStores = stores || defaultStores();
  const profile = await getOfficialAreaEvidenceProfile({
    postcode,
    geographyStore: boundStores.geographyStore,
    ukhpiStore: boundStores.ukhpiStore,
    saleStore: boundStores.saleStore,
    populationStore: boundStores.populationStore,
    iodStore: boundStores.iodStore,
    tenureStore: boundStores.tenureStore,
    asOf,
    generatedAt,
  });
  return presentOfficialAreaEvidence(profile);
}

module.exports = {
  defaultStores,
  presentOfficialAreaEvidence,
  readOfficialAreaEvidence,
};
