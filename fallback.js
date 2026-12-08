function currentIsMissing() {
  if (typeof window === "undefined" || typeof chrome === "undefined" || !chrome.runtime) {
    return false;
  }
  return isGrokipediaMissingPage({
    title: document.title,
    pathname: window.location.pathname,
    bodyText: document.body ? document.body.innerText : "",
  });
}

function goToWikipedia() {
  chrome.storage.local.get({ enabled: true }, ({ enabled }) => {
    if (!enabled) {
      return;
    }
    chrome.runtime.sendMessage(
      { type: "grokipedia-missing", grokUrl: window.location.href },
      (res) => {
        if (chrome.runtime.lastError || !res || !res.wikiUrl) {
          return;
        }
        window.location.replace(res.wikiUrl);
      }
    );
  });
}

if (currentIsMissing()) {
  goToWikipedia();
}
