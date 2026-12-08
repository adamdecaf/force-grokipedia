const GROKIPEDIA_ORIGIN = "https://grokipedia.com";
const WIKIPEDIA_ORIGIN = "https://en.wikipedia.org";
const SKIP_PARAM = "force_grokipedia";
const SKIP_VALUE = "wiki";
const MISSING_GROKIPEDIA_TITLE = "Article Not Found — Grokipedia";
const MISSING_GROKIPEDIA_BODY =
  "Grokipedia doesn't have an article with this title yet";

const SKIP_NAMESPACES = new Set(
  [
    "Special",
    "File",
    "Image",
    "Wikipedia",
    "Help",
    "User",
    "Talk",
    "Template",
    "Module",
    "MediaWiki",
    "Draft",
    "Portal",
    "Category",
    "Media",
    "TimedText",
    "WP",
    "WT",
    "Project",
    "File_talk",
    "Image_talk",
    "Wikipedia_talk",
    "Help_talk",
    "User_talk",
    "Template_talk",
    "Module_talk",
    "MediaWiki_talk",
    "Draft_talk",
    "Portal_talk",
    "Category_talk",
    "TimedText_talk",
    "Project_talk",
  ].map((name) => name.toLowerCase())
);

function parseUrl(href) {
  try {
    return new URL(href);
  } catch {
    return null;
  }
}

function encodeArticleSlug(title) {
  return encodeURIComponent(title)
    .replace(/%2F/gi, "/")
    .replace(/%3A/gi, ":");
}

function normalizeSlug(slug) {
  let value = String(slug || "").replace(/\/+$/, "");
  try {
    value = decodeURIComponent(value);
  } catch {
    // keep the raw slug when it is not valid percent-encoding
  }
  return value.replace(/ /g, "_");
}

function wikipediaTitleFromUrl(href) {
  const url = parseUrl(href);
  if (!url || !/(^|\.)wikipedia\.org$/i.test(url.hostname)) {
    return null;
  }

  let title = null;
  const wikiMatch = url.pathname.match(/^\/wiki\/(.+)$/);
  if (wikiMatch) {
    title = decodeURIComponent(wikiMatch[1].replace(/\+/g, " "));
  } else if (url.pathname === "/w/index.php" && url.searchParams.has("title")) {
    title = url.searchParams.get("title");
  } else if (url.pathname === "/" || url.pathname === "") {
    return "";
  } else {
    return null;
  }

  title = title.replace(/\/+$/, "").replace(/ /g, "_");
  if (!title || /^Main_Page$/i.test(title)) {
    return "";
  }

  const colon = title.indexOf(":");
  if (colon > 0) {
    const namespace = title.slice(0, colon).toLowerCase();
    if (SKIP_NAMESPACES.has(namespace)) {
      return null;
    }
  }

  return title;
}

function toGrokipediaUrl(href) {
  const title = wikipediaTitleFromUrl(href);
  if (title === null) {
    return null;
  }
  if (title === "") {
    return `${GROKIPEDIA_ORIGIN}/`;
  }
  return `${GROKIPEDIA_ORIGIN}/page/${encodeArticleSlug(title)}`;
}

function grokipediaSlugFromUrl(href) {
  const url = parseUrl(href);
  if (!url || !/(^|\.)grokipedia\.com$/i.test(url.hostname)) {
    return null;
  }
  const match = url.pathname.match(/^\/page\/(.+)$/);
  if (!match) {
    return null;
  }
  const slug = match[1].replace(/\/+$/, "");
  return slug || null;
}

function wikipediaUrlFromGrokipedia(href) {
  const url = parseUrl(href);
  if (!url) {
    return null;
  }
  const match = url.pathname.match(/^\/page\/(.+)$/);
  if (!match) {
    return null;
  }
  const slug = match[1].replace(/\/+$/, "");
  if (!slug) {
    return null;
  }
  return `${WIKIPEDIA_ORIGIN}/wiki/${slug}`;
}

function isGrokipediaMissingPage({ title, pathname, bodyText } = {}) {
  if (!pathname || !/^\/page\//.test(pathname)) {
    return false;
  }
  if (title === MISSING_GROKIPEDIA_TITLE) {
    return true;
  }
  return Boolean(bodyText && bodyText.includes(MISSING_GROKIPEDIA_BODY));
}

function hasSkipParam(href) {
  const url = parseUrl(href);
  return Boolean(url && url.searchParams.get(SKIP_PARAM) === SKIP_VALUE);
}

function withSkipParam(href) {
  const url = parseUrl(href);
  if (!url) {
    return href;
  }
  url.searchParams.set(SKIP_PARAM, SKIP_VALUE);
  return url.toString();
}

function strippedSkipLocation(href) {
  const url = parseUrl(href);
  if (!url) {
    return null;
  }
  url.searchParams.delete(SKIP_PARAM);
  return url.pathname + url.search + url.hash;
}

function escapeRe2(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function wikipediaAllowRegex(slug) {
  const normalized = normalizeSlug(slug);
  const variants = [
    ...new Set([normalized, encodeURIComponent(normalized)]),
  ]
    .map(escapeRe2)
    .join("|");
  return `^https?://(?:[a-z0-9-]+\\.)*wikipedia\\.org/(?:wiki/(?:${variants})/*(?:[?#].*)?|w/index\\.php\\?title=(?:${variants})(?:[&#].*)?)$`;
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    GROKIPEDIA_ORIGIN,
    SKIP_PARAM,
    SKIP_VALUE,
    grokipediaSlugFromUrl,
    hasSkipParam,
    isGrokipediaMissingPage,
    normalizeSlug,
    strippedSkipLocation,
    toGrokipediaUrl,
    wikipediaAllowRegex,
    wikipediaTitleFromUrl,
    wikipediaUrlFromGrokipedia,
    withSkipParam,
  };
}
