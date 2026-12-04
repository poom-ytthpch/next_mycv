import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const expectedSha = 'ea59cfbe57bd2c4788b65b504deb0965265ac215edcf43b85f4dfd49670a474c';
for (const name of ['resume-default.pdf', 'Yutthapichai_Chaiwong_CV.pdf']) {
  test(`bundled CV ${name} matches user-uploaded PDF`, () => {
    const pdf = readFileSync(new URL(`../public/${name}`, import.meta.url));
    assert.equal(pdf.length, 793929);
    assert.equal(pdf.subarray(0, 5).toString(), '%PDF-');
    assert.equal(createHash('sha256').update(pdf).digest('hex'), expectedSha);
  });
}
