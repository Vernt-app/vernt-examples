<p align="center"><a href="https://vernt.app/"><img src="https://github.com/user-attachments/assets/c7a5f28f-8450-4229-99a0-88124ebddf4e" alt="VERNT — Trust Through Proof" width="100%"></a></p>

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

## Build your next example

The current demo is a safe starting point for exploring read-only market observations. Upcoming offline examples include watchlists, rate-limit handling and accessible market summaries; see the [public roadmap](https://github.com/Vernt-app/vernt-docs/blob/main/ROADMAP.md).

- [Developer quick start](https://github.com/Vernt-app/vernt-docs/blob/main/guides/developer-quickstart.md)
- [Good first issues](https://github.com/Vernt-app/vernt-examples/labels/good%20first%20issue)
- [Share an integration idea](https://github.com/Vernt-app/vernt-examples/discussions)

All examples must use synthetic fixtures unless a live public contract and its permitted use have been verified. Star the repository if you find the demos useful.


## License

MIT — the example code and synthetic fixtures only. No rights to proprietary VERNT code, private data or third-party assets are granted.
