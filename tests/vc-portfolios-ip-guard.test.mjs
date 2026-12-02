// tests/vc-portfolios-ip-guard.test.mjs — the VC portfolio seed fetchers must
// use the same SSRF guard as every provider fetch.
//
// seeds/vc-portfolios.mjs used to build its own fetchWithTimeout on native
// fetch, with no redirect refusal and no blocked-address check. Routing it
// through providers/_http.mjs puts it behind the literal-IP and DNS lookup
// guards. The targets are hardcoded today, so this is the seam that keeps the
// guard present if a seed source ever becomes configurable.
//
// The address is loopback, refused before any socket is opened, so no network
// is used.
//
// Run:  node --test tests/vc-portfolios-ip-guard.test.mjs

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fetchSeedPage } from '../seeds/vc-portfolios.mjs';

test('a loopback literal is refused by the shared transport guard', async () => {
  await assert.rejects(
    fetchSeedPage('http://127.0.0.1:9/'),
    /Refusing to connect|non-public address|blocked/i,
  );
});

test('a private IPv6 literal is refused by the shared transport guard', async () => {
  await assert.rejects(
    fetchSeedPage('http://[::ffff:127.0.0.1]:9/'),
    /Refusing to connect|non-public address|blocked/i,
  );
});