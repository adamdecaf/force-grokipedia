function maybeRedirect() {
  if (typeof window === "undefined" || typeof chrome === "undefined" || !chrome.runtime) {
    return;
  }

  const href = window.location.href;
  if (hasSkipParam(href)) {
    const clean = strippedSkipLocation(href);
    if (clean !== null) {
      history.replaceState(null, "", clean);
    }
    return;
  }

  const dest = toGrokipediaUrl(href);
  if (!dest) {
    return;
  }

  chrome.runtime.sendMessage({ type: "should-redirect", href }, (res) => {
    if (chrome.runtime.lastError || !res || !res.redirectTo) {
      return;
    }
    window.location.replace(res.redirectTo);
  });
}

maybeRedirect();
