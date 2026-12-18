# Reddit HTTP fetch

The website chat bridge was removed after app review. `devvit.json` does not list outbound domains, and the server does not call `witchhuntonline.duckdns.org` or `witchhunt.duckdns.org`.

In-post match chat stays on Reddit (`POST /api/match/chat` and realtime). Do not add those domains back to ship website chat inside the Reddit app.
