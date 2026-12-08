# Privacy Policy for Force Grokipedia

Effective date: December 8, 2026

Force Grokipedia is a browser extension that redirects Wikipedia encyclopedia article pages to the matching page on [grokipedia.com](https://grokipedia.com), and sends you back to Wikipedia when Grokipedia has no article. This policy describes how the extension handles user data.

The developer does not operate a backend for this extension and does not receive data from it.

## Information the extension handles

**On/off preference.** The extension stores a local flag for whether redirects are enabled. It uses `chrome.storage.local` on your device. This value is not transmitted anywhere.

**Wikipedia URLs.** To perform its purpose, the extension reads the URL of navigations to `wikipedia.org` and `*.wikipedia.org` (article paths such as `/wiki/…` and `/w/index.php?title=…`). It uses that URL only to build the corresponding Grokipedia URL and send the browser there. Wikipedia URLs are not logged, stored (other than the brief in-memory use needed to redirect), or sent to the developer.

**Grokipedia pages.** The extension runs on `grokipedia.com` article URLs to see whether Grokipedia returned its “Article Not Found” page. If it did, the extension builds the matching Wikipedia URL and navigates there. It does not read Grokipedia cookies, form fields, or account data.

**Missing-article titles.** When a Grokipedia article is missing, the extension keeps that title in `chrome.storage.session` until the browser session ends, so a reload does not bounce Wikipedia → Grokipedia → Wikipedia again. Those titles stay on your device and are not sent to the developer.

The extension does not read Wikipedia page content, cookies, form fields, or account data. It does not run on sites other than wikipedia.org and grokipedia.com.

## How that information is used

The local on/off flag remembers your toolbar toggle.

Matched Wikipedia URLs are used only to redirect the current tab to `https://grokipedia.com/` or `https://grokipedia.com/page/…`. Missing Grokipedia article URLs are used only to send the current tab back to the matching Wikipedia article.

## Sharing and third parties

The developer does not collect, sell, or share user data.

When a redirect happens, your browser makes a normal HTTPS request to grokipedia.com, the same as if you had typed that address. Grokipedia’s own site policies apply to that visit.

When Grokipedia has no article, the extension navigates back to Wikipedia and may add `force_grokipedia=wiki` to that Wikipedia URL so the request is not immediately redirected again. That flag is not tracking, is not sent to the developer, and is removed from the address bar after the page loads.

The extension does not use analytics, advertising SDKs, remote code, or third-party servers.

## Limited use

This extension complies with the Chrome Web Store User Data Policy, including Limited Use. Data handled by the extension is used only to provide the disclosed purpose (redirecting Wikipedia articles to Grokipedia, and falling back to Wikipedia when Grokipedia has no article). It is not used or transferred for advertising, credit, or other unrelated purposes, and is not sold.

## Retention and deletion

The on/off flag stays on your device until you change it or uninstall the extension. Missing-article titles are dropped when the browser session ends. Uninstalling removes the extension’s local storage.

## Children

The extension is not directed at children and does not knowingly collect personal information from anyone.

## Changes

Updates to this policy will be posted in this file in the [Force Grokipedia repository](https://github.com/adamdecaf/force-grokipedia).

## Contact

Questions: open an issue at https://github.com/adamdecaf/force-grokipedia/issues
