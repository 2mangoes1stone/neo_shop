# neo_shop

Australian grocery price comparison web app. Users build a weekly shopping list and the app tells them whether to shop at Woolworths or Coles to get the best price.

## Business Context

- **Target users**: Australian households doing weekly grocery shopping
- **Core value**: Save money by knowing upfront which supermarket is cheaper for YOUR specific list
- **Stretch goal**: Suggest cheaper alternatives or substitutions within a store

## User Flow

1. User creates a shopping list and adds items (name, quantity, unit)
2. User clicks "Compare prices"
3. Backend queries Woolworths and Coles APIs for each item
4. App returns total cost per store and recommends the cheaper option
5. (Stretch) App suggests item substitutions to save even more

## Tech Stack

| Layer     | Choice                          |
|-----------|---------------------------------|
| Frontend  | React (Vite)                    |
| API layer | GraphQL (Apollo Server v4)      |
| Backend   | Node.js (Express)               |
| Database  | MongoDB (Mongoose)              |
| Local DB  | Docker — MongoDB container      |
| HTTP      | Axios (for Coles/Woolworths)    |

## Repository Structure

```
neo_shop/
  client/                  # React frontend (Vite)
    src/
      components/          # UI components
      graphql/             # Queries & mutations
      apolloClient.js      # Apollo Client setup
  server/                  # Node.js + Apollo Server
    src/
      schema/              # GraphQL typeDefs & resolvers
      models/              # Mongoose models
      services/            # Woolworths & Coles API clients
  docker-compose.yml       # Local MongoDB
  .env.example             # Required env vars
```

## Common Commands

```bash
# Start local MongoDB
docker compose up -d

# Server
cd server && npm install && npm run dev

# Client
cd client && npm install && npm run dev
```

- Server runs on: http://localhost:4000/graphql
- Client runs on: http://localhost:5173

## External APIs

Both Coles and Woolworths have unofficial product search APIs used by their websites. These are reverse-engineered and may change without notice.

- **Woolworths**: `https://www.woolworths.com.au/apis/ui/Search/products`
- **Coles**: `https://www.coles.com.au/api/2.0.0/page/search`

Both require browser-like headers (User-Agent, etc.) to avoid being blocked. See `server/src/services/` for implementation.

## Guidelines

- Keep GraphQL schema as the single source of truth between client and server
- All price comparisons happen server-side — never trust client-supplied prices
- Store scraped/fetched prices in MongoDB with a TTL index so stale data auto-expires
- Do not commit `.env` — use `.env.example` to document required vars
- User data (shopping lists) must be scoped per user once auth is added
