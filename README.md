# BFHL API

> BFHL REST API — utility endpoints for Fibonacci, prime filtering, LCM/HCF calculations, and an optional one-word AI responder.

[![npm version](https://img.shields.io/npm/v/bfhl-api?label=version)](package.json) [![license](https://img.shields.io/badge/license-ISC-blue.svg)](LICENSE)

What the project does
- Provides a small, secure Express-based API exposing numeric utility endpoints and a thin AI wrapper.
- Endpoints support: Fibonacci series, prime filtering, LCM, HCF, and a single-word AI answer (if configured).

Why this project is useful
- Lightweight, dependency-minimal utility API useful for demos, learning, or small services.
- Includes sensible defaults for security (Helmet), CORS, and rate-limiting.
- Simple JSON API that’s easy to integrate in examples and tutorials.

Quick links
- Source: [index.js](index.js)
- API implementation: [routes/bfhl.js](routes/bfhl.js)

Prerequisites
- Node.js 18+ (or compatible LTS)

Install

```bash
# clone repository
git clone <repo-url>
cd <repo>

# install dependencies
npm install
```

Configuration
- Create a `.env` file in the project root with the following keys as needed:

```
PORT=3000
OFFICIAL_EMAIL=maintainer@example.com
GEMINI_API_KEY=your_gemini_api_key   # optional — required for the AI endpoint
```

Start

```bash
# production
npm start

# (dev is the same for this project)
npm run dev
```

API — Overview

Base URL: `http://localhost:3000`

1) POST /bfhl

The request body must be a JSON object with exactly one of the following keys: `fibonacci`, `prime`, `lcm`, `hcf`, `AI`.

- fibonacci: non-negative integer n -> returns first n Fibonacci numbers
- prime: array of integers -> returns only the primes from the array
- lcm: array of at least 2 integers -> returns LCM of the array
- hcf: array of at least 2 integers -> returns HCF (GCD) of the array
- AI: string -> returns a single word answer from the configured Gemini model (requires `GEMINI_API_KEY`)

Example: Fibonacci

```bash
curl -X POST http://localhost:3000/bfhl \
  -H "Content-Type: application/json" \
  -d '{"fibonacci": 6}'

# Response
{
  "is_success": true,
  "official_email": "maintainer@example.com",
  "data": [0,1,1,2,3,5]
}
```

Example: Prime filter

```bash
curl -X POST http://localhost:3000/bfhl \
  -H "Content-Type: application/json" \
  -d '{"prime": [1,2,3,4,5,16,17]}'

# Response
{
  "is_success": true,
  "official_email": "maintainer@example.com",
  "data": [2,3,5,17]
}
```

Example: LCM / HCF

```bash
curl -X POST http://localhost:3000/bfhl -H "Content-Type: application/json" -d '{"lcm": [4,6,8]}'
curl -X POST http://localhost:3000/bfhl -H "Content-Type: application/json" -d '{"hcf": [12,8,4]}'
```

Example: AI (one-word answer)

```bash
curl -X POST http://localhost:3000/bfhl \
  -H "Content-Type: application/json" \
  -d '{"AI": "What is the capital of France?"}'

# Response (requires GEMINI_API_KEY configured)
{
  "is_success": true,
  "official_email": "maintainer@example.com",
  "data": "Paris"
}
```

2) GET /health

```bash
curl http://localhost:3000/health

# Response
{
  "is_success": true,
  "official_email": "maintainer@example.com"
}
```

Error handling
- Invalid JSON bodies return 400 with a descriptive error.
- If the AI key is not configured and the `AI` endpoint is used, the server returns 500 with a clear message.

Security & limits
- Helmet is enabled for common HTTP header protections.
- Rate limiting: 100 requests per 15 minutes (adjust in `index.js`).

Where to get help
- Open an issue in this repository.
- For quick questions, set `OFFICIAL_EMAIL` in `.env` and check responses (the API includes `official_email` in error objects).

Contributing
- Contributions welcome — see `CONTRIBUTING.md` for guidelines.

Maintainers
- Project maintained by repository contributors. See `package.json` and repository owner for maintainer contact.

License
- This project is licensed under ISC — see `LICENSE`.

Reference
- Main entry: [index.js](index.js)
- Route implementation: [routes/bfhl.js](routes/bfhl.js)
