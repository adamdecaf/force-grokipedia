const assert = require("node:assert/strict");
const {
  grokipediaSlugFromUrl,
  hasSkipParam,
  isGrokipediaMissingPage,
  normalizeSlug,
  strippedSkipLocation,
  toGrokipediaUrl,
  wikipediaAllowRegex,
  wikipediaUrlFromGrokipedia,
  withSkipParam,
} = require("./urls.js");

const grokCases = [
  [
    "https://en.wikipedia.org/wiki/Albert_Einstein",
    "https://grokipedia.com/page/Albert_Einstein",
  ],
  [
    "https://en.m.wikipedia.org/wiki/Albert_Einstein",
    "https://grokipedia.com/page/Albert_Einstein",
  ],
  [
    "https://en.wikipedia.org/wiki/C%2B%2B",
    "https://grokipedia.com/page/C%2B%2B",
  ],
  [
    "https://en.wikipedia.org/wiki/Albert_Einstein?wprov=sfti1",
    "https://grokipedia.com/page/Albert_Einstein",
  ],
  [
    "https://en.wikipedia.org/w/index.php?title=Special_relativity",
    "https://grokipedia.com/page/Special_relativity",
  ],
  [
    "https://en.wikipedia.org/w/index.php?title=Albert_Einstein&action=history",
    "https://grokipedia.com/page/Albert_Einstein",
  ],
  ["https://en.wikipedia.org/", "https://grokipedia.com/"],
  ["https://en.wikipedia.org/wiki/Main_Page", "https://grokipedia.com/"],
  ["https://en.wikipedia.org/wiki/Special:Search", null],
  ["https://en.wikipedia.org/wiki/Wikipedia:Grokipedia", null],
  ["https://en.wikipedia.org/wiki/File:Example.jpg", null],
  ["https://en.wikipedia.org/wiki/Category:Physics", null],
  [
    "https://en.wikipedia.org/wiki/Star_Wars:_A_New_Hope",
    "https://grokipedia.com/page/Star_Wars:_A_New_Hope",
  ],
  [
    "https://en.wikipedia.org/wiki/Mr_Blobby_(fish)",
    "https://grokipedia.com/page/Mr_Blobby_(fish)",
  ],
];

for (const [input, expected] of grokCases) {
  assert.equal(toGrokipediaUrl(input), expected, input);
}

const wikiBackCases = [
  [
    "https://grokipedia.com/page/Mr_Blobby_(fish)",
    "https://en.wikipedia.org/wiki/Mr_Blobby_(fish)",
  ],
  [
    "https://www.grokipedia.com/page/Albert_Einstein",
    "https://en.wikipedia.org/wiki/Albert_Einstein",
  ],
  [
    "https://grokipedia.com/page/C%2B%2B",
    "https://en.wikipedia.org/wiki/C%2B%2B",
  ],
  ["https://grokipedia.com/", null],
  ["https://grokipedia.com/search?q=blobfish", null],
];

for (const [input, expected] of wikiBackCases) {
  assert.equal(wikipediaUrlFromGrokipedia(input), expected, input);
}

assert.equal(grokipediaSlugFromUrl("https://grokipedia.com/page/Mr_Blobby_(fish)"), "Mr_Blobby_(fish)");
assert.equal(normalizeSlug("Mr_Blobby_%28fish%29"), "Mr_Blobby_(fish)");
assert.equal(normalizeSlug("Mr Blobby (fish)"), "Mr_Blobby_(fish)");

assert.equal(
  isGrokipediaMissingPage({
    title: "Article Not Found — Grokipedia",
    pathname: "/page/Mr_Blobby_(fish)",
  }),
  true
);
assert.equal(
  isGrokipediaMissingPage({
    title: "Albert Einstein — Grokipedia",
    pathname: "/page/Albert_Einstein",
  }),
  false
);
assert.equal(
  isGrokipediaMissingPage({
    title: "Article Not Found — Grokipedia",
    pathname: "/",
  }),
  false
);
assert.equal(
  isGrokipediaMissingPage({
    title: "Something else",
    pathname: "/page/Mr_Blobby_(fish)",
    bodyText: "Grokipedia doesn't have an article with this title yet. Search for it.",
  }),
  true
);

const skipped = withSkipParam("https://en.wikipedia.org/wiki/Mr_Blobby_(fish)");
assert.equal(
  skipped,
  "https://en.wikipedia.org/wiki/Mr_Blobby_(fish)?force_grokipedia=wiki"
);
assert.equal(hasSkipParam(skipped), true);
assert.equal(hasSkipParam("https://en.wikipedia.org/wiki/Mr_Blobby_(fish)"), false);
assert.equal(strippedSkipLocation(skipped), "/wiki/Mr_Blobby_(fish)");
assert.equal(
  strippedSkipLocation("https://en.wikipedia.org/wiki/Foo?oldid=1&force_grokipedia=wiki#Bar"),
  "/wiki/Foo?oldid=1#Bar"
);

const allowRe = new RegExp(wikipediaAllowRegex("Mr_Blobby_(fish)"));
assert.match("https://en.wikipedia.org/wiki/Mr_Blobby_(fish)", allowRe);
assert.match("https://en.m.wikipedia.org/wiki/Mr_Blobby_(fish)", allowRe);
assert.match("https://en.wikipedia.org/wiki/Mr_Blobby_(fish)?oldid=1", allowRe);
assert.match(
  "https://en.wikipedia.org/w/index.php?title=Mr_Blobby_(fish)",
  allowRe
);
assert.doesNotMatch("https://en.wikipedia.org/wiki/Albert_Einstein", allowRe);
assert.doesNotMatch("https://en.wikipedia.org/wiki/Mr_Blobby_(fishcake)", allowRe);

const plusRe = new RegExp(wikipediaAllowRegex("C++"));
assert.match("https://en.wikipedia.org/wiki/C%2B%2B", plusRe);
assert.match("https://en.wikipedia.org/wiki/C++", plusRe);

console.log(
  `ok ${grokCases.length + wikiBackCases.length} cases plus missing-article checks`
);
