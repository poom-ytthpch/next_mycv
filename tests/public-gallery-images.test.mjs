import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { defaultProjects } from '../src/lib/portfolio-data.ts';
const root = new URL('../public', import.meta.url).pathname;
test('all bundled project thumbnails exist and serve JPEG directly', () => {
  let thumbCount = 0;
  for (const project of defaultProjects) for (const source of project.images) {
    assert.ok(source.startsWith('/images/') || source.startsWith('/api/media/'), source);
    if (source.startsWith('/api/media/')) continue;
    assert.ok(existsSync(join(root, source)), source);
    const match = /^\/images\/(matchchemical|doccharge|booklibrary)\/([0-9]{2})\.png$/.exec(source);
    if (!match) continue;
    const path = join(root, 'images', 'thumbnails', match[1], match[2] + '.jpg');
    assert.ok(existsSync(path), path);
    const body = readFileSync(path);
    assert.equal(body[0], 0xff);
    assert.equal(body[1], 0xd8);
    assert.ok(body.byteLength > 1000 && body.byteLength < 350_000, path);
    assert.ok(body.byteLength < statSync(join(root, source)).size, path);
    thumbCount++;
  }
  assert.equal(thumbCount, 20);
});
test('project gallery, fullscreen and portrait bypass runtime image optimization', () => {
  const gallery = readFileSync(new URL('../src/components/Projects/index.tsx',import.meta.url), 'utf8');
  const page = readFileSync(new URL('../src/app/page.tsx',import.meta.url),'utf8');
  assert.match(gallery,/Image unoptimized src=\{thumbnailFor\(img\)\}/);
  assert.match(gallery,/Image unoptimized src=\{activeImage\.src\}/);
  assert.match(page,/Image unoptimized src="\/images\/yutthapichai\.png"/);
});
