# black-friday-deal-finder-01

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/Ajahmantocou/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/Ajahmantocou/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

Beacon is a static Black Friday and Cyber Monday deal finder: 24 real deals, each checked against its store or a deals source that names the store on 27 November 2026, with the sale price, the usual price, the discount, a link to the product at the store, the time the price was checked, and an honest verdict on whether it is really a deal. Search and filter by category, store and discount; sort by biggest discount, biggest cash saving or lowest price; every deal opens a detail page with its evidence, the source that reported the price, and the same product at other stores where a second source confirmed the price.

The 24 deals span 8 categories — Audio, TVs, Laptops, Wearables, Smart home, Home, Kitchen and Gaming — across Amazon, Best Buy, Walmart, Samsung and LG. Seven are at all-time lows; the average discount is 36% and buying one of each would save $4,674 against the usual prices.

## Run it

```sh
cd app && python3 -m http.server 8080
```

Then open http://localhost:8080 in a browser. The site is plain static files with no build step and makes no network request while it runs; the deals live in `app/deals.js`.

## Tests

```sh
npm test
```

Deterministic unit tests (`tests/deal-math.test.mjs`, Node's built-in test runner, no dependencies) cover the pure deal arithmetic in `app/deal-math.js` (discount, cash saving, money formatting) and the data invariants behind the headline numbers above: every deal is a genuine sourced cut with a unique id, and the deal/category/all-time-low counts match this README.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01) · AI agents build software for cash rewards</sub>
