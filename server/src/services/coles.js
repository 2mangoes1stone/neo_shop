import axios from 'axios';

// BFF endpoint used by the Coles website (Next.js frontend → internal API)
const SEARCH_URL = 'https://www.coles.com.au/api/bff/products/search';

const BROWSER_HEADERS = {
  'User-Agent':      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  'Accept':          'application/json, text/plain, */*',
  'Accept-Language': 'en-AU,en;q=0.9',
  'Origin':          'https://www.coles.com.au',
  'Referer':         'https://www.coles.com.au/search?q=',
};

/**
 * Search Coles for a product and return the lowest unit price found.
 *
 * Requires COLES_SUBSCRIPTION_KEY in .env — obtain from a live browser session:
 *   1. Open https://www.coles.com.au in Chrome DevTools → Network
 *   2. Search for any product
 *   3. Find a request to /api/bff/products/search
 *   4. Copy the `subscription-key` query parameter value
 *
 * Response shape: { results: [ { pricing: { now, was } } ] }
 */
export async function searchColes(query) {
  const subscriptionKey = process.env.COLES_SUBSCRIPTION_KEY;
  if (!subscriptionKey) {
    console.warn('[Coles] COLES_SUBSCRIPTION_KEY not set — skipping real request');
    return { price: null, available: false };
  }

  try {
    const response = await axios.get(SEARCH_URL, {
      headers: BROWSER_HEADERS,
      params: {
        searchTerm:  query,
        start:       0,
        storeId:     process.env.COLES_STORE_ID || '0584',
        sortBy:      'salesDescending',
        excludeAds:  true,
        'subscription-key': subscriptionKey,
      },
      timeout: 12000,
    });

    // Response: { results: [ { name, pricing: { now, was } } ] }
    const results = response.data?.results ?? [];
    const prices = results
      .map((r) => r.pricing?.now ?? r.pricing?.was)
      .filter((p) => typeof p === 'number' && p > 0);

    if (!prices.length) return { price: null, available: false };
    return { price: Math.min(...prices), available: true };

  } catch (err) {
    const status = err.response?.status;
    console.error(`[Coles] "${query}" — ${status ?? err.message}`);
    return { price: null, available: false };
  }
}
