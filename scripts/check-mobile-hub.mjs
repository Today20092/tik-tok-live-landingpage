import assert from 'node:assert/strict';
import console from 'node:console';
import { URL } from 'node:url';
import { existsSync, readFileSync } from 'node:fs';

// Run after pnpm build: node scripts/check-mobile-hub.mjs
const links = JSON.parse(
  readFileSync(
    new URL('../src/content/links/links.json', import.meta.url),
    'utf8'
  )
);
const html = readFileSync(
  new URL('../dist/index.html', import.meta.url),
  'utf8'
);
for (const link of links) {
  assert.ok(
    html.includes(`href="${link.url.replaceAll('&', '&amp;')}"`),
    `Missing resource: ${link.title}`
  );
}
for (const id of ['read', 'questions', 'copies', 'join', 'watch']) {
  assert.ok(html.includes(`id="${id}"`), `Missing navigation target: ${id}`);
}
assert.ok(!html.includes('aria-label="Compare layouts"'));
assert.ok(!html.includes('role="tab"'));
assert.ok(html.includes('Read the Quran online'));
assert.ok(html.includes('The Clear Quran'));
// The question viewers ask most must lead to the book and its translator.
assert.match(html, /href="#live-quran"[^>]*>(?:(?!<\/a>)[\s\S])*Which Quran is this\?/);
assert.match(html, /id="live-quran"[\s\S]*?Translated by Dr\. Mustafa Khattab/);
assert.ok(
  html.includes('For non-Muslims in the USA. One free copy per order.')
);
assert.ok(!/riyad[\w-]*-pdf|annas-archive/i.test(html), 'No unlicensed book copies');
for (const asin of ['1906949476', '0980246970'])
  assert.match(
    html,
    new RegExp(
      `<a[^>]+amazon\\.com/dp/${asin}\\?tag=alphabravom05-20"[^>]+rel="sponsored"[\\s\\S]{0,300}?Amazon \\(paid link\\)[\\s\\S]{0,300}?See price`
    ),
    `Labelled affiliate link: ${asin}`
  );
for (const product of [
  'the-clear-quran-arabic-english-edition-paperback',
  'the-clear-quran-arabic-english-edition-hardcover',
  'the-quran',
])
  assert.match(
    html,
    new RegExp(
      `<a[^>]+noorart\\.com/products/${product}\\?ref=ayoubabedrabbo"[^>]+rel="sponsored"[^>]*>[\\s\\S]{0,200}?Noorart\\s+\\(paid link\\)`
    ),
    `Labelled affiliate link: ${product}`
  );
assert.match(
  html,
  /Ayoub\s+Abedrabbo is a participant in the GoAffPro Affiliate Program/,
  'Noorart program disclosure'
);
assert.ok(
  html.includes('As an Amazon Associate I earn'),
  'Affiliate disclosure'
);
assert.ok(
  html.includes('One free copy for non-Muslims. Check delivery eligibility and postage.')
);
assert.ok(html.includes('rel="canonical" href="https://islam.ayoubabed.xyz/"'));
assert.ok(html.includes('application/ld+json'));
for (const retired of ['pocket', 'journal', 'focus']) {
  assert.ok(
    !existsSync(new URL(`../dist/${retired}/index.html`, import.meta.url)),
    `${retired}/ was retired and must not be built`
  );
}
assert.ok(
  !existsSync(
    new URL(
      '../dist/articles/writing-your-first-article/index.html',
      import.meta.url
    )
  ),
  'Draft articles must not be built'
);
const articleIndex = readFileSync(
  new URL('../dist/articles/index.html', import.meta.url),
  'utf8'
);
assert.ok(
  !articleIndex.includes('Writing your first article'),
  'Drafts must not appear in the article list'
);
assert.ok(
  articleIndex.includes('https://islam.ayoubabed.xyz/articles/'),
  'Articles need their own canonical URL'
);
console.log(
  'The hub preserves resource links, navigation targets, eligibility, and SEO.'
);
