# Torn API Client


[![API Compatibility](https://img.shields.io/badge/dynamic/regex?url=https%3A%2F%2Fraw.githubusercontent.com%2Fneon0404%2Ftorn-client%2Fmain%2F.torn-api-version&search=.*&label=Torn%20API&color=62a03f)](https://www.torn.com/api.html)
[![NPM Version](https://img.shields.io/npm/v/torn-client.svg)](https://www.npmjs.com/package/torn-client)
[![License](https://img.shields.io/npm/l/torn-client?color=62a03f)](https://github.com/neon0404/torn-client/blob/main/LICENSE)
[![PRs](https://img.shields.io/badge/PRs-welcome-blue)](https://github.com/neon0404/torn-client/pulls)

A TypeScript-first, auto-generated client for the [Torn City v2 API](https://www.torn.com/swagger.php)

This client provides full type safety, built-in rate limiting and automatic multi-key balancing to simplify interactions with the Torn API

> **⚠️ Warning**
> 
> The Torn v2 API is under active development and changes frequently  
> This client is also a work in progress, use with caution
>
> Some multi-selection endpoints like `/user` - are not yet fully tested and may behave unexpectedly


## Features

-   **Fully Typed**: Provides strong type safety and autocompletion for API methods and responses
-   **Cross-Environment**: Works seamlessly in both Node.js and browser environments
-   **Zero Runtime Dependencies**: No external dependencies, ensuring a lightweight footprint and easy integration
-   **Multi-Key Management**: Automatically balances requests across multiple API keys using round-robin or random strategies
-   **Built-in Rate Limiting**: Avoids hitting the API limit by auto-delaying requests, and retries requests Torn rejects with "Too many requests"
-   **Robust Pagination**: Simple `.next()` and `.prev()` methods are always available on paginated API responses
-   **Auto-Generated**: The client is generated from the official OpenAPI specification, ensuring it stays up-to-date with API changes

## Installation

```sh
# Using npm
npm install torn-client

# Using yarn
yarn add torn-client

# Using pnpm
pnpm add torn-client

```
You can also use `torn-client` directly in a browser without any build tools by importing it from a CDN like [unpkg](https://unpkg.com/)

```html
<script type="module">
  import { TornAPI } from 'https://unpkg.com/torn-client/dist/index.mjs';

  const client = new TornAPI({ apiKeys: ['YOUR_API_KEY'] });
</script>
```

## Quick Start

```ts
import { TornAPI } from 'torn-client';

// Initialize the client with your API keys
const client = new TornAPI({
    apiKeys: ['YOUR_API_KEY'],
    comment: 'MyTornApp',
});

// Example: Fetch a user's profile using a context method
async function getUserProfile() {
    try {
        const user = await client.user.withId(1).profile();
        console.log(user.name, user.level, user.gender);
    } catch (error) {
        console.error('Failed to fetch user profile:', error);
    }
}

getUserProfile();
```

## Usage with Context

The client separates general calls from ID-based ones

**Global Call**
```ts
// Fetches the Hall of Fame for factions, sorted by respect
const factionHof = await client.torn.factionhof({ cat: 'respect' });
```

**Context-Specific Call**
```ts
// All subsequent calls are now in the context of user ID 1
const userContext = client.user.withId(1);

// Fetch multiple details for the same user without repeating the ID
const profile = await userContext.profile();
const personalStats = await userContext.personalstats({ cat: 'all' });
const properties = await userContext.properties();
```
## Observing rate limiting

With the default `rateLimitMode: 'autoDelay'`, a request over the 100 requests/minute limit waits (up to a minute) until a key frees up  
Pass `onRateLimit` to be told when that happens, so your app can show a countdown instead of appearing frozen

```ts
let timer: ReturnType<typeof setInterval> | undefined;

const client = new TornAPI({
    apiKeys: ['YOUR_API_KEY'],
    // Re-render on every event; the status tells us what is still waiting
    onRateLimit: () => {
        clearInterval(timer);
        render();
        timer = setInterval(render, 1000);
    },
});

function render() {
    const { waiting, resumeAt } = client.getRateLimitStatus();
    if (resumeAt === null) {
        clearInterval(timer);
        return showStatus(''); // nothing is waiting anymore
    }
    const seconds = Math.ceil(Math.max(0, resumeAt - Date.now()) / 1000);
    showStatus(`Waiting ${seconds}s for rate limit (${waiting} queued)`);
}
```

The callback receives a `RateLimitEvent`:

-   `{ type: 'waiting', waitMs, resumeAt, queued, reason }` each time a request starts (or, after losing the freed slot to another request, restarts) waiting
-   `{ type: 'resumed', waitedMs, queued }` when a waiting request gets a key and is sent (or resent)

`queued` is the number of requests waiting at that moment. `reason` says what the request is waiting for:

-   `'client'`: this client's own counter is full (every key sent `maxRequestsPerMinute` requests in the last minute)
-   `'server'`: Torn rejected a request with error code 5 ("Too many requests") and the key is backed off

Errors thrown by the callback are caught and never affect the request  
`client.getRateLimitStatus()` returns `{ waiting, resumeAt }` on demand (`resumeAt` is `null` when nothing is waiting), including requests waiting to be resent after code 5  
No events are emitted in `throwOnLimit` or `ignore` mode

### Sharing the limit with other tools

Torn allows 100 requests per minute per **user**, shared by all of that user's keys and every tool using them.
The client only counts its own requests, so Torn can still reject one with error code 5, e.g. when another tool uses the same budget
or a page reload starts a fresh client. Two options deal with that:

```ts
const client = new TornAPI({
    apiKeys: ['YOUR_API_KEY'],
    // Send at most 80 requests per minute per key, leaving headroom for other tools (default 100, max 100)
    maxRequestsPerMinute: 80,
    // Resend requests Torn rejects with code 5 up to 3 times (the default; 0 disables)
    serverRateLimitRetries: 3,
});
```

In `autoDelay` mode, a request that gets code 5 backs its key off for 10s, then 20s, 40s, ... (capped at 60s) on each consecutive code 5,
and is resent once a key is usable again. Other requests on that key wait too instead of piling onto the server, and a key that is
not backed off is used instead if there is one. While waiting, the request emits `waiting` (with `reason: 'server'`) and `resumed` like any other waiting request.
So most code no longer needs its own retry loop for code 5. Only when the retries run out is the `TornApiError` with `code === 5` thrown, as before.
Other error codes are never retried, and `throwOnLimit` and `ignore` mode never retry

## Documentation

Full API client reference is available at the [Torn Client Docs](https://neon0404.github.io/torn-client/)  
For information about Torn API endpoints and parameters, see the [official Torn API v2 documentation](https://www.torn.com/swagger.php)  

## Contributing

Contributions, issues, and feature requests are welcome!  
Feel free to open an issue or submit a pull request on GitHub  
Please read [contributing guide](https://github.com/neon0404/torn-client/blob/main/CONTRIBUTING.md) first

## Contact

Got a question? [Open an issue](https://github.com/neon0404/torn-client/issues/new) with the **"question"** label  
You can also contact me in **Torn:** [Neon](https://www.torn.com/profiles.php?XID=3772610) or on **Discord:** `neon0404`
