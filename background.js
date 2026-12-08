importScripts("urls.js");

const RULESET_ID = "wikipedia_to_grokipedia";
const addedAllowSlugs = new Set();
let missingSlugs = new Set();
let nextSessionRuleId = 1;
const ready = restoreState();

async function restoreState() {
  try {
    const [{ missingSlugs: stored = [] }, sessionRules] = await Promise.all([
      chrome.storage.session.get({ missingSlugs: [] }),
      chrome.declarativeNetRequest.getSessionRules(),
    ]);
    missingSlugs = new Set(stored.map(normalizeSlug));
    let maxId = 0;
    for (const rule of sessionRules) {
      maxId = Math.max(maxId, rule.id);
    }
    nextSessionRuleId = maxId + 1;
    if (sessionRules.length) {
      for (const slug of missingSlugs) {
        addedAllowSlugs.add(slug);
      }
    }
  } catch {
    missingSlugs = new Set();
    nextSessionRuleId = 1;
  }
}

async function applyEnabled(enabled) {
  if (enabled) {
    await chrome.declarativeNetRequest.updateEnabledRulesets({
      enableRulesetIds: [RULESET_ID],
    });
  } else {
    await chrome.declarativeNetRequest.updateEnabledRulesets({
      disableRulesetIds: [RULESET_ID],
    });
  }

  await chrome.action.setBadgeText({ text: enabled ? "" : "OFF" });
  await chrome.action.setBadgeBackgroundColor({ color: "#4a4a4a" });
  await chrome.action.setTitle({
    title: enabled ? "Force Grokipedia (on)" : "Force Grokipedia (off)",
  });
}

async function syncFromStorage() {
  const { enabled } = await chrome.storage.local.get({ enabled: true });
  await applyEnabled(enabled);
}

async function addSessionAllowRules(slug) {
  const normalized = normalizeSlug(slug);
  if (addedAllowSlugs.has(normalized)) {
    return;
  }
  addedAllowSlugs.add(normalized);
  const id = nextSessionRuleId++;
  await chrome.declarativeNetRequest.updateSessionRules({
    addRules: [
      {
        id,
        priority: 1000,
        action: { type: "allow" },
        condition: {
          regexFilter: wikipediaAllowRegex(normalized),
          resourceTypes: ["main_frame"],
        },
      },
    ],
  });
}

async function rememberMissing(grokUrl) {
  await ready;
  const wikiUrl = wikipediaUrlFromGrokipedia(grokUrl);
  const slug = grokipediaSlugFromUrl(grokUrl);
  if (!wikiUrl || !slug) {
    return null;
  }
  const normalized = normalizeSlug(slug);
  missingSlugs.add(normalized);
  try {
    await chrome.storage.session.set({ missingSlugs: [...missingSlugs] });
  } catch {
    // in-memory set still prevents a loop until the worker is restarted
  }
  try {
    await addSessionAllowRules(normalized);
  } catch {
    addedAllowSlugs.delete(normalized);
  }
  return withSkipParam(wikiUrl);
}

async function decideWikiRedirect(href) {
  await ready;
  const { enabled } = await chrome.storage.local.get({ enabled: true });
  if (!enabled || hasSkipParam(href)) {
    return null;
  }
  const dest = toGrokipediaUrl(href);
  if (!dest) {
    return null;
  }
  const title = wikipediaTitleFromUrl(href);
  if (title && missingSlugs.has(normalizeSlug(title))) {
    return null;
  }
  return dest;
}

chrome.runtime.onInstalled.addListener(syncFromStorage);
chrome.runtime.onStartup.addListener(syncFromStorage);

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && Object.prototype.hasOwnProperty.call(changes, "enabled")) {
    applyEnabled(Boolean(changes.enabled.newValue));
  }
});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (!message || typeof message !== "object") {
    return;
  }
  if (message.type === "grokipedia-missing") {
    rememberMissing(message.grokUrl)
      .then((wikiUrl) => sendResponse({ wikiUrl }))
      .catch(() => sendResponse({ wikiUrl: null }));
    return true;
  }
  if (message.type === "should-redirect") {
    decideWikiRedirect(message.href)
      .then((redirectTo) => sendResponse({ redirectTo }))
      .catch(() => sendResponse({ redirectTo: null }));
    return true;
  }
});
