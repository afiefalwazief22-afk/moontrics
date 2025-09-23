// Simple cache in memory
let cache = null;
let cacheTime = 0;
const CACHE_DURATION = 60000; // 1 minute

export async function handler() {
  const now = Date.now();

  // If cache valid, return cached data
  if (cache && now - cacheTime < CACHE_DURATION) {
    return {
      statusCode: 200,
      body: JSON.stringify(cache),
    };
  }

  try {
    const url =
      "https://api.coingecko.com/api/v3/coins/markets" +
      "?vs_currency=usd&order=market_cap_desc&per_page=10&page=1&sparkline=false";

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    const data = await response.json();

    // Update cache
    cache = data;
    cacheTime = now;

    return {
      statusCode: 200,
      body: JSON.stringify(data),
    };
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: "Failed to load data", details: error.message }),
    };
  }
}
