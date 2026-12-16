import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = (path) => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const css = read('src/app/globals.css');
const page = read('src/app/page.tsx');
const palette = (selector) => {
  const body = css.split(selector + ' {')[1]?.split('}')[0];
  assert.ok(body, 'Missing scoped portfolio palette: ' + selector);
  return Object.fromEntries([...body.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6});/gi)].map(([,k,v])=>[k,v]));
};
const lum = (hex) => {
  assert.ok(hex, 'Missing color token');
  const rgb = hex.slice(1).match(/../g).map(n=>parseInt(n,16)/255).map(n=>n<=0.04045?n/12.92:((n+0.055)/1.055)**2.4);
  return rgb[0]*0.2126+rgb[1]*0.7152+rgb[2]*0.0722;
};
const contrast = (a,b) => { const l=[lum(a),lum(b)].sort((x,y)=>y-x); return (l[0]+0.05)/(l[1]+0.05); };
for (const selector of ['.portfolio-public', '[data-theme=dark] .portfolio-public']) {
  test(selector + ': readable technical palette', () => {
    const p = palette(selector);
    for (const bg of ['background','surface','surface-soft','accent-soft']) {
      for (const fg of ['foreground','muted','accent','tech-amber','tech-green']) {
        assert.ok(contrast(p[fg], p[bg]) >= 4.5, fg + '/' + bg);
      }
    }
    assert.ok(contrast(p['on-accent'], p.accent) >= 4.5);
    assert.ok(contrast(p['on-accent'], p['accent-hover']) >= 4.5);
    for (const bg of ['background','surface']) assert.ok(contrast(p['control-line'], p[bg]) >= 3);
  });
}
test('dark-first technical identity with existing public functions', () => {
  assert.equal(palette('[data-theme=dark] .portfolio-public').background.toLowerCase(), '#080c14');
  assert.match(read('src/components/theme-provider.tsx'), /defaultTheme="dark"/);
  assert.match(page, /portfolio-public/);
  assert.match(page, /hero-terminal/);
  assert.match(page, /YutthapichaiCV\.pdf/);
  assert.match(page, /Yutthapichai-Cover-Letter\.pdf/);
  assert.match(page, /<MyProjects projects=\{projects\} locale=\{locale\}/);
  assert.match(page, /<Skills locale=\{locale\}/);
  assert.match(page, /<Contact locale=\{locale\}/);
});

test('hero name uses readable non-expanded font and stays on two intact lines', () => {
  assert.match(page, /<span className="hero-name-first">\{t\(locale, "Yutthapichai"\)\}<\/span>/);
  assert.match(page, /<span className="hero-name-last">\{t\(locale, "Chaiwong"\)\}<\/span>/);
  const heading = css.match(/\.portfolio-public \.hero h1 \{([^}]+)\}/)?.[1] ?? '';
  assert.match(heading, /font-family:\s*var\(--font-tech-sans\)/);
  assert.match(heading, /font-weight:\s*700/);
  assert.match(heading, /font-size:[^;]+cqi/);
  assert.match(css, /\.portfolio-public \.hero-copy\s*\{[^}]*container-type:\s*inline-size/);
  assert.match(css, /\.portfolio-public \.hero h1 span\s*\{[^}]*white-space:\s*nowrap/);
});
