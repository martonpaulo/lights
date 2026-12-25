// Regression cover for issue #31: the site serves /.well-known/security.txt (RFC 9116) with the
// Contact, Expires and Policy lines url-standard.md asks for, and the deploy publishes its dot folder.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const fields = new Map(read('../site/.well-known/security.txt').trim().split('\n').map((line) => {
  const at = line.indexOf(': ');
  return [line.slice(0, at), line.slice(at + 2)];
}));

test('security.txt names a contact, an expiry and a policy', () => {
  assert.match(fields.get('Contact'), /^mailto:info\+lights@martonpaulo\.com$/);
  // shortcut: Expires is renewed by hand, upgrade to a deploy-time value if it is ever missed.
  assert.match(fields.get('Expires'), /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/);
  assert.ok(!Number.isNaN(Date.parse(fields.get('Expires'))));
  const policy = new URL(fields.get('Policy'));
  assert.equal(policy.origin + policy.pathname, 'https://github.com/martonpaulo/lights/blob/main/CONTRIBUTING.md');
  assert.match(read('../CONTRIBUTING.md'), new RegExp(`^## ${policy.hash.slice(1).replaceAll('-', ' ')}$`, 'im'));
});

test('the deploy keeps the .well-known folder in the published site', () => {
  assert.match(read('../.github/workflows/deploy.yml'), /^\s+include-hidden-files: true$/m);
});
