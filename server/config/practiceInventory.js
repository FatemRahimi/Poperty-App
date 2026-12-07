/**
 * Deterministic isolation of known project-created practice/fixture listings.
 *
 * NOT a provenance model. NOT a price heuristic. NOT "missing UPRN ⇒ demo".
 *
 * Only explicitly named Email Test fixtures created for product email-flow
 * checks. Unmarked Hospital Street / B1 practice rows have no trustworthy
 * schema marker and are intentionally NOT classified here.
 */

const KNOWN_PRACTICE_FIXTURE_TITLES = Object.freeze([
  'Email Test Property',
  'Email Test Property 3',
]);

function isKnownPracticeInventoryListing(row) {
  if (!row || typeof row !== 'object') return false;
  const title = String(row.title || '').trim().toLowerCase();
  if (!title) return false;
  return KNOWN_PRACTICE_FIXTURE_TITLES.some((known) => known.toLowerCase() === title);
}

function excludeKnownPracticeInventory(rows) {
  if (!Array.isArray(rows)) return [];
  return rows.filter((row) => !isKnownPracticeInventoryListing(row));
}

module.exports = {
  KNOWN_PRACTICE_FIXTURE_TITLES,
  isKnownPracticeInventoryListing,
  excludeKnownPracticeInventory,
};
