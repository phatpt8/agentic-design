import { test } from 'node:test';
import assert from 'node:assert/strict';
import '../src/tokens.js';

const tokens = globalThis.AgenticTokens;

test('default primary and muted text meet normal-text contrast on the default surface', () => {
  assert.equal(tokens.defaults.muted, '#68746b');
  const report = tokens.contrastReport();
  assert.deepEqual(report.map(({ label }) => label), ['Text on surface', 'Muted text on surface']);
  for (const result of report) {
    assert.ok(result.ratio >= 4.5, `${result.label}: ${result.ratio}:1`);
    assert.equal(result.passes, true);
  }
});

test('contrast uses sRGB luminance and handles black/white and equal-color endpoints', () => {
  const [blackOnWhite, whiteOnWhite] = tokens.contrastReport({ text: '#000000', muted: '#ffffff', surface: '#ffffff' });
  assert.equal(blackOnWhite.ratio, 21);
  assert.equal(blackOnWhite.passes, true);
  assert.equal(whiteOnWhite.ratio, 1);
  assert.equal(whiteOnWhite.passes, false);
  const [whiteOnBlack] = tokens.contrastReport({ text: '#ffffff', surface: '#000000' });
  assert.equal(whiteOnBlack.ratio, blackOnWhite.ratio);
  const [gray] = tokens.contrastReport({ text: '#777777', surface: '#ffffff' });
  assert.ok(Math.abs(gray.ratio - 4.478089453577214) < 1e-12);
  assert.equal(gray.passes, false, 'do not round a failing ratio up to 4.5');
  assert.equal(tokens.contrastReport({ text: '#767676', surface: '#ffffff' })[0].passes, true);
});

test('report warns about low-contrast customization without changing author values', () => {
  const input = Object.freeze({ text: '#ffffff', muted: '#eeeeee', surface: '#ffffff' });
  assert.ok(tokens.contrastReport(input).every(result => !result.passes));
  assert.equal(tokens.normalize(input).text, input.text);
  const variables = tokens.variables(input);
  assert.equal(variables['--ad-color-text'], input.text);
  assert.equal(variables['--ad-color-text-muted'], input.muted);
  assert.equal(variables['--ad-color-surface'], input.surface);
});

test('report and provider variables share safe normalized colors', () => {
  const invalid = { text: 'var(--unsafe)', muted: '#fff', surface: '#ffffff; color: red', gap: NaN };
  assert.deepEqual(tokens.contrastReport(invalid), tokens.contrastReport());
  const variables = tokens.variables(invalid);
  assert.equal(variables['--ad-color-text'], tokens.defaults.text);
  assert.equal(variables['--ad-color-text-muted'], tokens.defaults.muted);
  assert.equal(variables['--ad-color-surface'], tokens.defaults.surface);
  assert.equal(variables['--ad-space-base'], `${tokens.defaults.gap}px`);
  for (const input of [null, 42, 'not tokens']) {
    assert.deepEqual(tokens.contrastReport(input), tokens.contrastReport());
    assert.deepEqual(tokens.normalize(input), tokens.defaults);
  }
  assert.ok(Object.isFrozen(tokens));
});


test('control semantic aliases are exported with defaults and custom foundation values',()=>{
  const variables=tokens.variables({surface:'#123456',text:'#ffffff'});
  assert.equal(variables['--ad-color-control-background'],'var(--ad-color-surface)');
  assert.equal(variables['--ad-color-control-foreground'],'var(--ad-color-text)');
  assert.equal(variables['--ad-color-control-border'],'var(--ad-color-text)');
  assert.equal(variables['--ad-control-focus-outline'],'var(--ad-outline-focus)');
  assert.equal(variables['--ad-control-hover-shadow'],'var(--ad-shadow-hover)');
  assert.match(tokens.css({surface:'#123456',text:'#ffffff'}),/--ad-color-control-background:/);
  assert.match(tokens.css({surface:'#123456',text:'#ffffff'}),/--ad-color-surface: #123456/);
});
