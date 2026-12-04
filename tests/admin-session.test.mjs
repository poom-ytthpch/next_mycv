import test from 'node:test';
import assert from 'node:assert/strict';
import { AdminSessions, sameOrigin, sessionCookieHeader, sessionToken, sessionLifetime, credentialsMatch } from '../src/lib/admin-session.ts';
test('opaque session expires, revokes, and rejects unknown tokens', () => {
  const sessions = new AdminSessions();
  const token = sessions.issue(1000);
  assert.match(token, /^[a-f0-9]{64}$/);
  assert.ok(sessions.valid(token, 1001));
  assert.ok(!sessions.valid('a'.repeat(64), 1001));
  assert.ok(!sessions.valid(token, 1000 + sessionLifetime));
  const token2 = sessions.issue(1002);
  sessions.revoke(token2);
  assert.ok(!sessions.valid(token2, 1003));
});
test('bounded login rate and reset after time', () => {
  const sessions = new AdminSessions();
  for (let i = 0; i < 10; i++) sessions.fail(1000+i);
  assert.ok(sessions.limited(2000));
  assert.ok(!sessions.limited(301100));
});
test('secure session cookie, duplicate rejection, origin check', () => {
  const header = sessionCookieHeader('a'.repeat(64));
  for (const flag of ['HttpOnly','Secure','SameSite=Strict','Path=/','__Host-portfolio-admin=']) assert.ok(header.includes(flag));
  const req = new Request('https://example.test/api/admin/session',{headers:{cookie:'__Host-portfolio-admin='+'a'.repeat(64),origin:'https://example.test'}});
  assert.equal(sessionToken(req),'a'.repeat(64));
  assert.ok(sameOrigin(req,'https://example.test'));
  assert.ok(!sameOrigin(req,'https://other.test'));
  assert.ok(!sameOrigin(req,'http://example.test'));
  const dup = new Request('https://example.test',{headers:{cookie:'__Host-portfolio-admin=a; __Host-portfolio-admin=b'}});
  assert.equal(sessionToken(dup),undefined);
});
test('invalid and missing credentials fail closed using synthetic inputs', () => {
  const pass = 'synthetic-test-only-password';
  assert.ok(credentialsMatch('unit-test',pass,'unit-test',pass));
  assert.ok(!credentialsMatch('unit-test','incorrect','unit-test',pass));
  assert.ok(!credentialsMatch('wrong',pass,'unit-test',pass));
  assert.ok(!credentialsMatch('unit-test',pass,undefined,undefined));
});
