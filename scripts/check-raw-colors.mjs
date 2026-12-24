// Fails on colour literals outside the token file. Runs in `pnpm lint`.
// One-off exception: a `raw-color-ok: <reason>` comment on the same line or the line above.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import console from 'node:console';
import process from 'node:process';
import { URL } from 'node:url';

const exceptions = new Set([
  // The tokens themselves.
  'styles/lumos/tokens.css',
  // The pamphlet's own palette: token values scoped to /start.
  'styles/lumos/pamphlet.css',
]);

const literal =
  /(?<![\w&/#-])#(?:[\da-f]{8}|[\da-f]{6}|[\da-f]{3,4})(?![\w-])|\b(?:rgb|hsl)a?\(|\b(?:hwb|lab|lch|oklab|oklch)\(/i;
const named =
  /(?:color|background|border|outline|fill|stroke|shadow|--)[\w-]*["']?\s*[:=][^;]*(?<![\w-])(?:black|white)(?![\w-])/i;

function findRawColors(source) {
  const lines = source.split(/\r?\n/);
  const blank = (text) => text.replace(/[^\n]/g, ' ');
  const code = source
    .replace(/\/\*[^]*?\*\/|<!--[^]*?-->/g, blank)
    .replace(/href=["'{`]+#[\w-]+|url\(["']?#[\w-]+/g, blank)
    .split(/\r?\n/);
  return code.flatMap((line, i) => {
    const allowed = /raw-color-ok: \S/;
    if (allowed.test(lines[i]) || allowed.test(lines[i - 1] ?? '')) return [];
    return literal.test(line) || named.test(line)
      ? [{ line: i + 1, text: lines[i].trim() }]
      : [];
  });
}

const count = (source) => findRawColors(source).length;
for (const bad of [
  'color: #fff;',
  'box-shadow: 0 0 4px #0003;',
  'background: rgb(0 0 0 / 0.3);',
  'fill: oklch(0.8 0.1 90);',
  'color: color-mix(in srgb, var(--primary), black 20%);',
  "style={{ color: 'white' }}",
])
  assert.equal(count(bad), 1, `should flag: ${bad}`);
for (const good of [
  'color: var(--color-white);',
  'white-space: nowrap;',
  '<a href="#face">',
  '/* was #fff */',
  'color: color-mix(in oklab, var(--mark) 40%, transparent);',
  '/* raw-color-ok: reason */\ncolor: #fff;',
])
  assert.equal(count(good), 0, `should allow: ${good}`);

const src = new URL('../src/', import.meta.url);
const failures = readdirSync(src, { recursive: true })
  .map((file) => file.replaceAll('\\', '/'))
  .filter((file) => /\.(astro|css|jsx?|mdx?|mjs|tsx?)$/.test(file))
  .filter((file) => !exceptions.has(file))
  .flatMap((file) =>
    findRawColors(readFileSync(new URL(file, src), 'utf8')).map(
      ({ line, text }) => `src/${file}:${line}  ${text}`
    )
  );

// The token files themselves hold only OKLCH, so lightness steps stay comparable.
for (const file of exceptions) {
  const css = readFileSync(new URL(file, src), 'utf8').replace(
    /\/\*[^]*?\*\//g,
    ''
  );
  const other = css.match(/#[\da-f]{3,8}\b(?=[^{}]*;)|\b(?:rgb|hsl)a?\(/i);
  assert.ok(!other, `Write ${other?.[0]} in ${file} as oklch()`);
}

if (failures.length) {
  console.error(
    `Raw colours found. Use a token from src/styles/lumos/tokens.css, or add one there:\n${failures.join('\n')}`
  );
  process.exit(1);
}
console.log('No raw colours outside the token file.');
