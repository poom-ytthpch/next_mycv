import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';

const source = readFileSync(new URL('../src/lib/portfolio-data.ts', import.meta.url), 'utf8');
const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
const context = { exports: {} };
vm.runInNewContext(code, context);
const projects = context.exports.defaultProjects;

test('Daiki AI Pass is shown with real public guest chat link and screenshot', () => {
  assert.ok(Array.isArray(projects));
  const matches = projects.filter(p => p.name.startsWith('Daiki AI Pass'));
  assert.equal(matches.length, 1);
  const daiki = matches[0];
  assert.equal(daiki.private, true);
  assert.equal(daiki.github, '');
  assert.equal(daiki.links.length, 1);
  assert.equal(daiki.links[0].href, 'https://daiki-aipass.matchchemical.co/chat');
  assert.match(daiki.links[0].label, /Guest Chat/);
  assert.deepEqual([...daiki.images], ['/images/daiki-aipass/guest-chat.webp']);
  for (const technology of ['NextJS', 'React', 'Go', 'Keycloak', 'LiteLLM', 'PostgreSQL', 'Redis']) {
    assert.ok(daiki.stacks.includes(technology), technology);
  }
});

test('Existing selected projects remain present and with distinct titles', () => {
  assert.equal(new Set(projects.map(p => p.name)).size, projects.length);
  for (const prefix of ['RIS / DaaS', 'FWD', 'CP Match', 'Kubix', 'SWS / Match Chemical', 'Fresh Living', 'Dog Charge', 'Book Library']) {
    assert.ok(projects.some(p => p.name.startsWith(prefix)), prefix);
  }
});

test('Guest screenshot is a WebP file', () => {
  const screenshot = readFileSync(new URL('../public/images/daiki-aipass/guest-chat.webp', import.meta.url));
  assert.ok(screenshot.byteLength > 1000);
  assert.equal(screenshot.subarray(0,4).toString(), 'RIFF');
  assert.equal(screenshot.subarray(8,12).toString(), 'WEBP');
  assert.equal(screenshot.readUInt32LE(4) + 8, screenshot.byteLength);
});
