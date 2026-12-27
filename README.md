<p align="center"><a href="https://vernt.app/"><img src="https://github.com/user-attachments/assets/c7a5f28f-8450-4229-99a0-88124ebddf4e" alt="VERNT — Trust Through Proof" width="100%"></a></p>

# VERNT Examples

**Trust through proof.** Run a Telegram gift market summary, compare collection floors or inspect the coverage of a public TON wallet read. Start with fictional observations on Node.js 20+. The default examples work without an SDK install, account, wallet, API key or external network access.

[VERNT](https://vernt.app/) · [JavaScript SDK](https://github.com/Vernt-app/vernt-sdk) · [Developer guides](https://github.com/Vernt-app/vernt-docs)

## Start offline

```bash
git clone https://github.com/Vernt-app/vernt-examples.git
cd vernt-examples
npm test
npm run demo
```

The original [Demo Comet fixture](fixtures/collections.json) has four prices. The median is 2.1 TON. The other examples use a separate [Sample Gift history](fixtures/history.json) in GRAM. Four of its five daily observations have quotes. A missing quote stays missing.

| Run | Example | What to look for |
| --- | --- | --- |
| `npm run node` | [Node.js](examples/node.mjs) | Preview a catalog, inspect one gift's traits and show a market activity window. Unknown launch prices and volumes remain null. |
| `npm run bot` | [Telegram Bot](examples/bot.mjs) | Turn a fictional `/floor samplegift` update into a plain reply with the market and observation time. No message is sent. |
| `npm run mini-app` | [Telegram Mini App](mini-app/app.mjs) | Open [the local preview](http://127.0.0.1:4173/) and switch between observations, loading, empty and error states. Stop with Ctrl+C. |
| `npm run prices` | [Price analytics](examples/prices.mjs) | Calculate minimum, median, maximum and missing count for one collection and unit. |
| `npm run watchlist` | [Collection monitoring](examples/watchlist.mjs) | Compare two snapshots in memory. Sample Gift moved from 2.40 to 2.60 GRAM. |
| `npm run wallet` | [Public TON wallet](examples/wallet.mjs) | Compare operations checked with transactions returned. No address or hash is printed. |
| `npm run rate-limit` | [Rate limits](examples/rate-limit.mjs) | Simulate HTTP 429, 503 and success. The injected timer records delays of 5,000 and 4,000 ms without sleeping. |

The [runner](examples/run.mjs) injects a [fixture client](fixtures/client.mjs) into ordinary functions. Its methods return only the synthetic fields these examples need. The optional SDK test below exercises an installed SDK through its actual request and response code.

## Adapt a recipe

- **Telegram Bot.** Pass a server-validated [update](https://core.telegram.org/bots/api#update) and a client to `handleUpdate(update, client)`. It ignores unsupported commands and returns a [sendMessage payload](https://core.telegram.org/bots/api#sendmessage) for a recognized command. Stale or missing floors produce an unavailable response. Keep bot credentials in server-side environment variables and exclude raw updates from logs. This demo has no webhook, polling or sender.
- **Mini App.** The preview serves only the UI modules and fictional history on loopback. It uses a labeled state selector, a live status message and a table with row and column headers. A host that supplies the [Telegram Mini Apps bridge](https://core.telegram.org/bots/webapps#initializing-mini-apps) receives a `ready()` call. The standalone preview loads no Telegram scripts or account data.
- **Watchlist.** Pass your selected slugs and two snapshots to `compareWatchlist(slugs, before, after)`. It compares decimal strings without converting them to floating point. Both observations must be fresh, from the same source, marketplace, currency and price basis, with a later floor timestamp. An empty result can mean there were no comparable observations.
- **Rate limits.** Use `withBackoff(() => client.getMarketSnapshot())` only with SDK retries disabled. The example allows two retries for 429, 502, 503 and 504. It waits at least two then four seconds and honors longer retry hints. Delays over 30 seconds return control to the caller. These delays illustrate a client policy. Check the service documentation for actual quotas.
- **Wallet coverage.** The offline recipe uses an intentionally fictional identifier and two read methods. Counts describe only the reported coverage and returned entries. They cannot establish ownership, safety or complete transaction history.

## Exercise an installed SDK offline

Install the [VERNT SDK 0.2.0](https://www.npmjs.com/package/@vernt-app/sdk/v/0.2.0) from npm in this directory with Node.js 20+. The download requires internet access. The tests run offline.

```bash
npm install --ignore-scripts --no-save --package-lock=false @vernt-app/sdk@0.2.0
npm run sdk:test
```

CI verifies the npm archive against the SHA-256 in the [release notes](https://github.com/Vernt-app/vernt-sdk/releases/tag/v0.2.0) before installing it offline. You can also use the [GitHub archive](https://github.com/Vernt-app/vernt-sdk/releases/download/v0.2.0/vernt-app-sdk-0.2.0.tgz) in place of the package name.

The [integration tests](integration/sdk.mjs) inject a synthetic 429 and price history, catalog, market and wallet responses. They check the GET path, retry delay, computed median and fixture compatibility with the SDK. External fetch is blocked during testing.

## Optional public reads

Only the [live runner](examples/live.mjs) connects to VERNT. Each invocation loads the installed SDK, selects one anonymous read and disables automatic retries. Check the [public documentation](https://github.com/Vernt-app/vernt-docs) for endpoint availability and permitted use. Replace `SLUG` with a returned collection slug. Use only a public mainnet address you are authorized to query in place of `ADDRESS`. Command arguments can appear in shell history.

```bash
npm run live -- gifts
npm run live -- gift SLUG
npm run live -- prices SLUG
npm run live -- activity
npm run live -- snapshot
npm run --silent live -- wallet ADDRESS
```

The wallet command reads activity coverage only. No command connects to a wallet, collects keys, signs or submits a transaction. Observations can be incomplete or stale. A floor quote is a listing observation and does not guarantee a sale.

## Contribute

Use fictional data for new examples and include deterministic offline tests. Keep private information, launch data and credentials out of fixtures and reports.

[Developer quick start](https://github.com/Vernt-app/vernt-docs/blob/main/guides/developer-quickstart.md) · [Roadmap](https://github.com/Vernt-app/vernt-docs/blob/main/ROADMAP.md) · [Good first issues](https://github.com/Vernt-app/vernt-examples/labels/good%20first%20issue) · [Discussions](https://github.com/Vernt-app/vernt-examples/discussions)

## License

MIT — the example code and synthetic fixtures only. No rights to proprietary VERNT code, private data or third-party assets are granted.
