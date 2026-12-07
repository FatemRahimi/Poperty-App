'use strict';

/**
 * Avast Web/Mail Shield intercepts HTTPS on this machine and re-signs it.
 * Node does not trust that local root, so Google token exchange and fetch()
 * both fail with UNABLE_TO_VERIFY_LEAF_SIGNATURE. If a gitignored PEM is
 * present, trust it in addition to the public roots. Never log the certificate.
 */
const fs = require('fs');
const path = require('path');
const https = require('https');
const tls = require('tls');

const caPath = path.join(__dirname, '..', '.local-ca.pem');

function trustLocalCa() {
  if (!fs.existsSync(caPath)) return false;
  const extra = fs.readFileSync(caPath, 'utf8');
  if (!extra.includes('BEGIN CERTIFICATE')) return false;
  const ca = [...tls.rootCertificates, extra];
  // Keep verification on. Add the local scanner root beside the public roots.
  https.globalAgent.options.ca = ca;
  // fetch() uses the process default CA set, not https.globalAgent.
  if (typeof tls.setDefaultCACertificates === 'function') {
    tls.setDefaultCACertificates(ca);
  }
  return true;
}

module.exports = { trustLocalCa, caPath };
