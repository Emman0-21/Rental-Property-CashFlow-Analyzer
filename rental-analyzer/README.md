# Rental Property Cash Flow Analyzer

A web app that shows whether a rental property is a good investment. Enter an address to auto-fill its estimated price and rent, add your financing and expenses, and see the year-1 cash flow, cap rate, cash-on-cash return, ROI, and a mortgage amortization chart. Sign in to save properties and compare them side by side.

**Built with:** Next.js, React, TypeScript, PostgreSQL, Better Auth, Tailwind CSS, Chart.js, and the RentCast API.

## Run It Locally

**You'll need:** [Node.js](https://nodejs.org/), [PostgreSQL](https://www.postgresql.org/) (on macOS, [Postgres.app](https://postgresapp.com/) is easiest), and optionally a free [RentCast API key](https://www.rentcast.io/api) for address lookup.

1. **Clone and install**

   ```bash
   git clone https://github.com/Emman0-21/Rental-Property-CashFlow-Analyzer.git
   cd Rental-Property-CashFlow-Analyzer
   npm install
   ```

2. **Create the database** (run the auth schema first)

   ```bash
   createdb rental_analyzer
   psql rental_analyzer -f db/auth-schema.sql
   psql rental_analyzer -f db/schema.sql
   ```

3. **Add your environment variables**

   ```bash
   cp .env.example .env.local
   ```

   Then fill in `.env.local`. Generate `BETTER_AUTH_SECRET` with `openssl rand -base64 32`.

4. **Start the app**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

> This tool is for educational purposes and is not financial advice.
