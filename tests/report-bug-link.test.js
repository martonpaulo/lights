// Regression cover for issue #28: the guide's Report a bug link opens this repository's bug form,
// prefilled through the shared field ids of workbench#2406.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadField } from './harness.js';

const FORM = readFileSync(new URL('../.github/ISSUE_TEMPLATE/bug_report.yml', import.meta.url), 'utf8');
const FORM_IDS = new Set([...FORM.matchAll(/^\s*(?:-\s+)?id:\s*([\w-]+)/gm)].map((match) => match[1]));

test('the Report a bug link opens the prefilled bug form of this repository', () => {
  const userAgent = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Version/26.0 Safari/605.1.15';
  const field = loadField({ userAgent });
  const link = field.element('report-bug');
  const url = new URL(link.getAttribute('href'));

  assert.equal(url.origin + url.pathname, 'https://github.com/martonpaulo/lights/issues/new');
  assert.equal(url.searchParams.get('template'), 'bug_report.yml');
  assert.equal(url.searchParams.get('title'), 'Lights: ');
  assert.equal(url.searchParams.get('system'), userAgent);
  assert.equal(link.getAttribute('rel'), 'noopener');
});

test('every field the link prefills exists in the bug form', () => {
  const url = new URL(loadField().element('report-bug').getAttribute('href'));
  for (const key of url.searchParams.keys()) {
    if (key === 'template' || key === 'title') continue;
    assert.ok(FORM_IDS.has(key), `the bug form has no field with id ${key}`);
  }
});
