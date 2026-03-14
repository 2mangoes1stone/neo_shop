# neo_shop

> Should I shop at Woolworths or Coles this week?

neo_shop lets Australian households build their weekly grocery shopping list and instantly see which supermarket — Woolworths or Coles — will cost them less.

## Features

- Build and manage a weekly shopping list
- Compare total basket price across Woolworths and Coles in real time
- See a clear recommendation on where to shop
- *(Coming soon)* Cheaper item substitution suggestions

## Tech Stack

- **Frontend**: React + Apollo Client
- **API**: GraphQL (Apollo Server)
- **Backend**: Node.js + Express
- **Database**: MongoDB (local via Docker)

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v18+
- [Docker](https://www.docker.com/) (for local MongoDB)

### Setup

```bash
# 1. Clone the repo
git clone <repo-url>
cd neo_shop

# 2. Copy env vars
cp .env.example .env

# 3. Start MongoDB locally
docker compose up -d

# 4. Start the server
cd server
npm install
npm run dev

# 5. Start the client (new terminal)
cd client
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

The GraphQL playground is available at [http://localhost:4000/graphql](http://localhost:4000/graphql).

## How It Works

1. Add items to your shopping list (e.g. "Milk x2", "Bread x1")
2. Click **Compare Prices**
3. neo_shop queries both Woolworths and Coles for each item
4. You see the total cost at each store and a recommendation

## License

Apache 2.0
