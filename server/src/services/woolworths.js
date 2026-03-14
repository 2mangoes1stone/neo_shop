import axios from 'axios';

const SEARCH_URL = 'https://www.woolworths.com.au/apis/ui/Search/products';
const HOME_URL   = 'https://www.woolworths.com.au/';

const BROWSER_HEADERS = {
  'User-Agent':      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  'Accept':          'application/json, text/plain, */*',
  'Accept-Language': 'en-AU,en;q=0.9',
  'Origin':          'https://www.woolworths.com.au',
  'Referer':         'https://www.woolworths.com.au/shop/search/products?searchTerm=',
};

// Simple in-process session cache (cookies from the Woolworths homepage)
let sessionCookies = null;
let sessionFetchedAt = null;
const SESSION_TTL_MS = 30 * 60 * 1000; // 30 min

async function getSessionCookies() {
  const now = Date.now();
  if (sessionCookies && sessionFetchedAt && now - sessionFetchedAt < SESSION_TTL_MS) {
    return sessionCookies;
  }
  try {
    const res = await axios.get(HOME_URL, {
      headers: { 'User-Agent': BROWSER_HEADERS['User-Agent'], 'Accept': 'text/html' },
      timeout: 10000,
      maxRedirects: 3,
    });
    const raw = res.headers['set-cookie'] ?? [];
    sessionCookies = raw.map((c) => c.split(';')[0]).join('; ');
    sessionFetchedAt = now;
  } catch {
    sessionCookies = '';
    sessionFetchedAt = now;
  }
  return sessionCookies;
}

/**
 * Search Woolworths for a product and return the lowest unit price found.
 * Response shape: Products[i].Products[j].Price
 */
export async function searchWoolworths(query) {
  try {
    const cookies = await getSessionCookies();
    const response = await axios.post(
      SEARCH_URL,
      {
        SearchTerm: query,
        PageNumber:  1,
        PageSize:    5,
        SortType:   'TraderRelevance',
        Filters:    [],
        IsSpecial:  false,
        Location:   '/shop/search/products',
      },
      {
        headers: { ...BROWSER_HEADERS, ...(cookies ? { Cookie: cookies } : {}) },
        timeout: 12000,
      }
    );

    // Response: { Products: [ { Products: [ { Price, Name, ... } ] } ] }
    const groups = response.data?.Products ?? [];
    const prices = groups
      .flatMap((g) => g.Products ?? [])
      .map((p) => p.Price)
      .filter((p) => typeof p === 'number' && p > 0);

    if (!prices.length) return { price: null, available: false };
    return { price: Math.min(...prices), available: true };

  } catch (err) {
    const status = err.response?.status;
    console.error(`[Woolworths] "${query}" — ${status ?? err.message}`);
    return { price: null, available: false };
  }
}
