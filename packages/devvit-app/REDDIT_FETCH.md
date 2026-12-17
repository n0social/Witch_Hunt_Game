# Reddit HTTP fetch (global chat bridge)

`devvit.json` lists `witchhunt.duckdns.org` under `permissions.http.domains`, but **Reddit must approve** the domain for your app ([HTTP Fetch docs](https://developers.reddit.com/docs/capabilities/http-fetch)).

Until approval, CMD shows:

```text
PERMISSION_DENIED: HTTP request to domain: witchhunt.duckdns.org is not allowed
```

**In-post match chat still works** without the bridge. Global chat (website room) stays disabled until the domain shows as approved under [Developer Settings](https://developers.reddit.com/) for **witch-hunt-online**.

Playtest: after `npm run dev` upload, request status in Developer Settings; expect **1–2 business days** for personal domains.