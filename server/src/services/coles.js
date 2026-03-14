import axios from 'axios';

const BASE_URL = 'https://www.coles.com.au/api/2.0.0/page/search';

const headers = {
  'User-Agent': process.env.COLES_USER_AGENT ||
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  'Accept': 'application/json',
  'Referer': 'https://www.coles.com.au/',
};

/**
 * Search for a product on Coles and return the cheapest match price.
 * @param {string} query - Product name to search for
 * @returns {{ price: number|null, available: boolean }}
 */
export async function searchColes(query) {
  try {
    const response = await axios.get(BASE_URL, {
      headers,
      timeout: 8000,
      params: {
        q: query,
        page: 1,
      },
    });

    const results = response.data?.catalogue?.mobileResults?.results ?? [];
    if (!results.length) return { price: null, available: false };

    const prices = results
      .map((r) => r.pricing?.now ?? r.pricing?.was)
      .filter((p) => typeof p === 'number' && p > 0);

    if (!prices.length) return { price: null, available: false };

    return { price: Math.min(...prices), available: true };
  } catch (err) {
    console.error(`[Coles] Error searching "${query}":`, err.message);
    return { price: null, available: false };
  }
}
