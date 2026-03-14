import axios from 'axios';

const BASE_URL = 'https://www.woolworths.com.au/apis/ui/Search/products';

const headers = {
  'User-Agent': process.env.WOOLWORTHS_USER_AGENT ||
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  'Accept': 'application/json',
  'Referer': 'https://www.woolworths.com.au/',
};

/**
 * Search for a product on Woolworths and return the cheapest match price.
 * @param {string} query - Product name to search for
 * @returns {{ price: number|null, available: boolean }}
 */
export async function searchWoolworths(query) {
  try {
    const response = await axios.post(
      BASE_URL,
      {
        Filters: [],
        IsSpecial: false,
        Location: '/shop/search/products',
        PageNumber: 1,
        PageSize: 5,
        SearchTerm: query,
        SortType: 'TraderRelevance',
      },
      { headers, timeout: 8000 }
    );

    const products = response.data?.Products ?? [];
    if (!products.length) return { price: null, available: false };

    // Take the cheapest result from the first page
    const prices = products
      .flatMap((p) => p.Products ?? [p])
      .map((p) => p.Price)
      .filter((p) => typeof p === 'number' && p > 0);

    if (!prices.length) return { price: null, available: false };

    return { price: Math.min(...prices), available: true };
  } catch (err) {
    console.error(`[Woolworths] Error searching "${query}":`, err.message);
    return { price: null, available: false };
  }
}
