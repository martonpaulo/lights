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

// The guide's credit links end in the shared box with an arrow, as large as the site's own, so its
// detail stays readable in the 10px guide text (martonpaulo/workbench#2939).
test('the credit links draw the box-and-arrow symbol at the size of the site', () => {
  const page = readFileSync(new URL('../site/index.html', import.meta.url), 'utf8');
  const rule = page.match(/\.external-icon\{([^}]*)\}/);
  assert.ok(rule, 'the page has the .external-icon rule');
  assert.match(rule[1], /width:\.85em;height:\.85em;margin-left:\.3em/);
  assert.doesNotMatch(rule[1], /opacity/);
  const icons = [...page.matchAll(/<svg class="external-icon"[^>]*><path d="([^"]+)"/g)].map((match) => match[1]);
  assert.equal(icons.length, 3);
  for (const path of icons) assert.equal(path, 'M10 5H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-4M14 4h6v6M20 4l-9 9');
});
