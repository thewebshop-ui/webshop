# Webshop

Open-source React webshop with optional backend integration.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create your local env file:
   ```bash
   cp .env.example .env
   ```
3. Fill in your endpoints in `.env` (optional):
   - `REACT_APP_PRODUCTS_ENDPOINT`: Product API URL
   - `REACT_APP_SURVEY_ENDPOINT`: Checkout/survey POST API URL

If `REACT_APP_PRODUCTS_ENDPOINT` is not set, no products are loaded.
If `REACT_APP_SURVEY_ENDPOINT` is not set, checkout payload is stored locally in `localStorage`.

## Run

```bash
npm start
```

## API expectations

### Product endpoint (`REACT_APP_PRODUCTS_ENDPOINT`)

Accepted response shapes:
- `{ "products": [...] }`
- `[ ... ]`

Each product should include at least:
- `id`
- `name`
- `price.formatted` (number)
- `image.url` (string)

### Survey endpoint (`REACT_APP_SURVEY_ENDPOINT`)

The checkout sends a JSON payload via `POST`.

## Example Product Schema

Use `PRODUCT_DATA.example.js` as reference for your DB/API payload structure.
