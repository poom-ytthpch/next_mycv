import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { thai, t, resolveLocale, parseLocale, errorMessage } from '../src/lib/i18n.ts';
import { defaultProjects } from '../src/lib/portfolio-data.ts';
import { validateProjects } from '../src/lib/portfolio-validation.ts';
test('locale selection, explicit precedence, English default and invalid locale', () => {
  assert.equal(resolveLocale(undefined, undefined), 'en');
  assert.equal(resolveLocale(undefined, 'th'), 'th');
  assert.equal(resolveLocale('en', 'th'), 'en');
  assert.equal(resolveLocale('invalid', 'th'), 'th');
  assert.equal(parseLocale('<script>'), undefined);
});
test('each message has a Thai and English rendering', () => {
  for (const [key, translation] of Object.entries(thai)) {
    assert.equal(t('en', key), key);
    assert.equal(t('th', key), translation);
    assert.ok(translation.trim());
  }
  assert.match(errorMessage('th', 'Invalid credentials.'), /รหัสผ่าน/);
  assert.equal(errorMessage('th', 'unexpected server error'), thai['Request failed.']);
});
test('all nine original projects and live links contain Thai content and survive validation', () => {
  assert.equal(defaultProjects.length, 9);
  const validated = validateProjects(defaultProjects);
  for (const [i, project] of defaultProjects.entries()) {
    assert.match(project.nameTh, /[\u0e00-\u0e7f]/);
    assert.match(project.descriptionTh, /[\u0e00-\u0e7f]/);
    assert.equal(validated[i].nameTh, project.nameTh);
    assert.equal(validated[i].descriptionTh, project.descriptionTh);
    assert.deepEqual(validated[i].images, project.images);
    for (const [j, link] of (project.links ?? []).entries()) {
      assert.match(link.labelTh, /[\u0e00-\u0e7f]/);
      assert.equal(validated[i].links[j].labelTh, link.labelTh);
      assert.equal(validated[i].links[j].href, link.href);
    }
  }
  const old = { ...defaultProjects[0], nameTh: undefined, descriptionTh: undefined };
  assert.equal(validateProjects([old])[0].nameTh, undefined);
});
test('literal UI message keys exist in the translation dictionary', () => {
  const files = ['src/app/layout.tsx','src/app/page.tsx','src/components/menu-bar.tsx','src/components/language-switch.tsx','src/components/Contact/index.tsx','src/components/Skills/index.tsx','src/components/Projects/index.tsx','src/app/admin/page.tsx','src/app/admin/editor.tsx'];
  for (const file of files) {
    const source = readFileSync(new URL('../'+file,import.meta.url), 'utf8');
    for (const match of source.matchAll(/\bt\(locale,\s*"([^"]+)"\)/g)) {
      assert.ok(Object.hasOwn(thai, match[1]), file + ': ' + match[1]);
    }
  }
});
