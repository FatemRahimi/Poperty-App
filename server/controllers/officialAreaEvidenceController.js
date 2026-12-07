/**
 * Authenticated read of the official area evidence profile.
 * No imports, no writes, no investment conclusion.
 */

const { readOfficialAreaEvidence } = require('../services/market/officialAreaEvidenceRead');

function createOfficialAreaEvidenceHandler({ read = readOfficialAreaEvidence } = {}) {
  return async function officialAreaEvidenceHandler(req, res) {
    const raw = req.query?.postcode;
    const postcode = typeof raw === 'string' ? raw.trim() : '';
    if (!postcode || postcode.length > 16) {
      return res.status(400).json({
        success: false,
        code: 'postcode_required',
        message: 'A postcode is required.',
      });
    }
    try {
      const evidence = await read({
        postcode,
        asOf: new Date().toISOString().slice(0, 10),
      });
      return res.status(200).json({ success: true, evidence });
    } catch {
      return res.status(503).json({
        success: false,
        code: 'area_evidence_unavailable',
        message: 'Official area evidence is unavailable.',
      });
    }
  };
}

module.exports = {
  createOfficialAreaEvidenceHandler,
  officialAreaEvidenceHandler: createOfficialAreaEvidenceHandler(),
};
