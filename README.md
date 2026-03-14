# neo_shop

> Should I shop at Woolworths or Coles this week?

neo_shop lets Australian households build their weekly grocery shopping list and instantly see which supermarket — Woolworths or Coles — will cost them less.

## Features

- Create and manage multiple weekly shopping lists
- Compare your total basket price across Woolworths and Coles
- Clear recommendation on where to shop and how much you save
- Weekly background price job warehouses prices into MongoDB — comparisons are instant, no live API calls needed at query time
- Demo mode with realistic Australian grocery prices for local development
- *(Coming soon)* Cheaper item substitution suggestions

## Tech Stack

| Layer        | Choice                              |
|--------------|-------------------------------------|
| Frontend     | React 18 + Vite                     |
| API          | GraphQL (Apollo Server 4)           |
| Backend      | Node.js + Express                   |
| Database     | MongoDB (Mongoose)                  |
| Price cache  | MongoDB `PriceCache` collection     |
| Scheduler    | node-cron (weekly, Monday 03:00 AEDT) |
| Local DB     | MongoDB via Homebrew or Docker      |

## How It Works

1. Add items to your shopping list (name, quantity, unit)
2. On server startup, a background job fetches prices for every item across all lists from both Woolworths and Coles and stores them in MongoDB
3. The job re-runs every **Monday at 03:00 AEDT** to keep prices fresh
4. When you click **"Where should I shop this week?"**, prices are served instantly from the cache
5. You see a side-by-side breakdown and a clear recommendation

```
Server startup
  └─ PricingJob runs immediately
       └─ Collects all unique items across all lists
       └─ Fetches Woolworths + Coles prices (batched, 3 at a time)
       └─ Upserts into PriceCache (7-day TTL)
       └─ Schedules next run: Monday 03:00 AEDT

comparePrices mutation
  └─ Cache hit  → instant response from MongoDB
  └─ Cache miss → live API call (or demo mode fallback)
```

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v18+
- MongoDB — via [Homebrew](https://brew.sh/) or [Docker](https://www.docker.com/)

```bash
# Homebrew
brew tap mongodb/brew && brew install mongodb-community
brew services start mongodb/brew/mongodb-community

# Docker
docker compose up -d
```

### Setup

```bash
# 1. Clone the repo
git clone <repo-url>
cd neo_shop

# 2. Copy env vars
cp .env.example .env

# 3. Start the server (new terminal)
cd server
npm install
npm run dev

# 4. Start the client (new terminal)
cd client
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.
GraphQL playground: [http://localhost:4000/graphql](http://localhost:4000/graphql)

## Environment Variables

| Variable | Default | Description |
|---|---|---|
| `MONGODB_URI` | `mongodb://localhost:27017/neo_shop` | MongoDB connection string |
| `PORT` | `4000` | Server port |
| `DEMO_MODE` | `true` | Use realistic mock prices instead of live APIs |
| `COLES_SUBSCRIPTION_KEY` | *(empty)* | Required for live Coles prices — see below |
| `COLES_STORE_ID` | `0584` | Coles store ID for pricing |

## Getting Real Prices (Production)

Both Woolworths and Coles protect their APIs with bot detection. To use live prices:

**Coles** — the BFF API requires a subscription key injected at runtime:
1. Open [coles.com.au](https://www.coles.com.au) in Chrome with DevTools open (Network tab)
2. Search for any product
3. Find a `GET /api/bff/products/search` request
4. Copy the `subscription-key` query parameter value
5. Add it to `.env` as `COLES_SUBSCRIPTION_KEY=<value>` and set `DEMO_MODE=false`

**Woolworths** — requires a valid browser session (cookies + TLS fingerprint). Browser automation via Playwright is the recommended approach for production.

## Project Structure

```
neo_shop/
  client/                        # React frontend (Vite + Apollo Client)
    src/
      components/                # ShoppingListView, ItemInput, ComparisonResult
      graphql/                   # Queries & mutations
      apolloClient.js
  server/                        # Node.js + Apollo Server
    src/
      jobs/
        pricingJob.js            # Weekly cron job — fetches & caches prices
      models/
        ShoppingList.js          # Mongoose model
        PriceCache.js            # Price warehouse (indexed by normalizedName)
      schema/
        typeDefs.js              # GraphQL schema
        resolvers.js             # Resolvers — cache-first price lookup
      services/
        woolworths.js            # Woolworths API client
        coles.js                 # Coles BFF API client
        demo.js                  # Realistic mock prices for dev/demo
  docker-compose.yml             # Local MongoDB
  .env.example                   # Required environment variables
```

## License

Apache 2.0
