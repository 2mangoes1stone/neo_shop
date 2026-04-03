# neo_shop

Australian grocery price comparison web app. Users build a weekly shopping list and the app tells them whether to shop at Woolworths or Coles to get the best price.

## Business Context

- **Target users**: Australian households doing weekly grocery shopping
- **Core value**: Save money by knowing upfront which supermarket is cheaper for YOUR specific list
- **Stretch goal**: Suggest cheaper alternatives or substitutions within a store

## User Flow

1. User creates a shopping list and adds items (name, quantity, unit)
2. A background job (runs on startup + every Monday 03:00 AEDT) pre-fetches prices for all items across all lists and warehouses them in MongoDB
3. User clicks "Where should I shop this week?"
4. Backend serves prices from the cache — instant, no live API call needed
5. App returns total cost per store and recommends the cheaper option
6. (Stretch) App suggests item substitutions to save even more

## Tech Stack

| Layer        | Choice                                |
|--------------|---------------------------------------|
| Frontend     | React 18 + Vite                       |
| API layer    | GraphQL (Apollo Server v4)            |
| Backend      | Node.js + Express                     |
| Database     | MongoDB (Mongoose)                    |
| Price cache  | MongoDB `PriceCache` collection       |
| Scheduler    | node-cron (Monday 03:00 AEDT)         |
| Local DB     | MongoDB via Homebrew or Docker        |
| HTTP client  | Axios (store API calls)               |

## Repository Structure

```
neo_shop/
  client/                        # React frontend (Vite + MUI + Apollo Client)
    src/
      components/                # ShoppingListView, ItemInput, ComparisonResult
      graphql/                   # queries.js, mutations.js
      apolloClient.js
  server/                        # Node.js + Apollo Server
    src/
      jobs/
        pricingJob.js            # Weekly cron — fetches & upserts all prices
      models/
        ShoppingList.js          # Shopping list + embedded items
        PriceCache.js            # Price warehouse (keyed on normalizedName)
      schema/
        typeDefs.js              # GraphQL schema (source of truth)
        resolvers.js             # Cache-first price lookup
      services/
        woolworths.js            # Woolworths search API client
        coles.js                 # Coles BFF API client
        demo.js                  # Realistic mock prices (~50 items) for dev
      index.js                   # Express + Apollo + dotenv + job bootstrap
  docker-compose.yml             # MongoDB container
  .env.example                   # All required env vars documented
```

## Common Commands

```bash
# Start MongoDB (Homebrew)
brew services start mongodb/brew/mongodb-community

# Start MongoDB (Docker)
docker compose up -d

# Server (from /server)
npm install && npm run dev        # http://localhost:4000/graphql

# Client (from /client)
npm install && npm run dev        # http://localhost:5173
```

## Environment Variables

| Variable | Default | Description |
|---|---|---|
| `MONGODB_URI` | `mongodb://localhost:27017/neo_shop` | MongoDB connection |
| `PORT` | `4000` | Server port |
| `DEMO_MODE` | `true` | Mock prices — no live API calls |
| `COLES_SUBSCRIPTION_KEY` | *(empty)* | Required for live Coles prices |
| `COLES_STORE_ID` | `0584` | Coles store for pricing |

## Price Caching Architecture

Prices are **never fetched at query time** in normal operation. Instead:

1. `pricingJob.js` runs on startup and weekly thereafter
2. It collects every unique item name across all shopping lists
3. Fetches Woolworths + Coles prices in batches of 3 (avoids hammering APIs)
4. Upserts results into `PriceCache` keyed on `normalizedName` (lowercase)
5. `comparePrices` resolver checks cache first (< 7 days old), falls back to live API only on cache miss

## External APIs

Both APIs are unofficial/reverse-engineered and may change without notice.

| Store | Endpoint | Auth |
|---|---|---|
| Woolworths | `POST https://www.woolworths.com.au/apis/ui/Search/products` | Browser session cookies (Akamai bot detection blocks plain HTTP clients) |
| Coles | `GET https://www.coles.com.au/api/bff/products/search` | `subscription-key` query param (injected server-side, must be extracted from a live browser session) |

**Response paths:**
- Woolworths price: `Products[i].Products[j].Price`
- Coles price: `results[i].pricing.now` (fallback: `pricing.was`)

**To get the Coles key:** Open DevTools on coles.com.au → Network → search any product → copy `subscription-key` from a `/api/bff/products/search` request → add to `.env`.

## Demo Mode

`DEMO_MODE=true` (default) uses `services/demo.js` which has ~50 common Australian grocery items with realistic 2024-25 prices. A deterministic hash gives each store a slightly different price per item so comparisons are meaningful. Switch to `false` once real API access is configured.

## Security

- **Never use axios@1.14.1 or axios@0.30.4** — these versions have a known vulnerability. Use the latest patched version.

## Guidelines

- GraphQL schema (`typeDefs.js`) is the single source of truth — change schema first, then resolvers, then client queries
- All price logic is server-side — never accept prices from the client
- `normalizedName` (lowercase + trimmed) is the cache key — always normalise before lookup or upsert
- dotenv: `.env` loads from repo root; `config()` is called before any module that reads `process.env` — keep env reads inside functions, not at module level (ES module imports are hoisted before module body runs)
- Do not commit `.env` — use `.env.example` to document vars
- User data (shopping lists) must be scoped per user once auth is added
