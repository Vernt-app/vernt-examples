# VERNT Examples

**Trust through proof.** Small, runnable, offline starter examples for the open VERNT developer ecosystem.

[VERNT](https://vernt.app/) · [SDK](https://github.com/Vernt-app/vernt-sdk) · [Documentation](https://github.com/Vernt-app/vernt-docs)

## Run locally

Requires Node.js 20+. Clone the repositories as siblings into the same directory:

```bash
git clone https://github.com/Vernt-app/vernt-sdk.git
git clone https://github.com/Vernt-app/vernt-examples.git
cd vernt-examples
npm test
npm run demo
```

The demo uses an injected mock response and a fictional collection. No real API key, wallet, user, transaction or payment is involved. No network request is made by the demo.

- `demo.mjs`: read mock market data through the public SDK and compute an illustrative price range and median.
- `fixtures/collections.json`: synthetic fixture, not real VERNT market history.
- `test/demo.test.mjs`: deterministic offline checks.

The `/demo/collections` route is **fictional**, not a production VERNT endpoint. Use actual documented public endpoints only when integrating live services.

## License

MIT — the example code and synthetic fixtures only. No rights to proprietary VERNT code, private data or third-party assets are granted.
