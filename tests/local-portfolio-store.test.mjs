import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { readLocalManifest, writeLocalManifest, readLocalAsset, writeLocalAsset, PortfolioConflict } from '../src/lib/local-portfolio-store.ts';
test('persistent manifest versions, atomic updates, prior version and concurrent conflict', async () => {
  const root = await mkdtemp(join(tmpdir(),'cv-store-'));
  try {
    assert.equal(await readLocalManifest(root),null);
    const initial = '{"projects":[],"resume":null}';
    const first = await writeLocalManifest(root, initial, null);
    assert.equal((await readLocalManifest(root)).version,first);
    const results = await Promise.allSettled([writeLocalManifest(root,'{"edit":1}',first),writeLocalManifest(root,'{"edit":2}',first)]);
    assert.equal(results.filter(r=>r.status==='fulfilled').length,1);
    assert.ok(results.some(r=>r.status==='rejected' && r.reason instanceof PortfolioConflict));
    assert.equal(await readFile(join(root,'content.previous.json'),'utf8'),initial);
    await assert.rejects(writeLocalManifest(root,'{}',null),PortfolioConflict);
  } finally { await rm(root,{recursive:true,force:true}); }
});
test('immutable asset roundtrip, duplicate protection, traversal rejection', async () => {
  const root = await mkdtemp(join(tmpdir(),'cv-assets-'));
  const name='11111111-1111-1111-1111-111111111111.pdf';
  try {
    assert.equal(await readLocalAsset(root,name),null);
    const bytes = Buffer.from('%PDF-test');
    await writeLocalAsset(root,name,bytes);
    assert.deepEqual(await readLocalAsset(root,name),bytes);
    await assert.rejects(writeLocalAsset(root,name,bytes),{code:'EEXIST'});
    await assert.rejects(readLocalAsset(root,'../content.json'));
  } finally { await rm(root,{recursive:true,force:true}); }
});
