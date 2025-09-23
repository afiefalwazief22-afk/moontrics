// netlify/functions/recommend.js
import fetch from "node-fetch";

export async function handler() {
  try {
    const res = await fetch("https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=20&page=1&sparkline=false");
    const coins = await res.json();

    const volumes = coins.map(c => c.total_volume || 0).sort((a,b)=>a-b);
    const medianVolume = volumes[Math.floor(volumes.length/2)];

    const results = coins.map(c => {
      const p = c.price_change_percentage_24h ?? 0;
      const v = c.total_volume ?? 0;
      const m = c.market_cap ?? 0;

      let signal = "watch";
      let reason = "";

      if (m > 1_000_000_000 && p >= -7 && p <= -1 && v >= medianVolume) {
        signal = "buy_dip";
        reason = `Big cap, down ${p.toFixed(2)}% with high volume`;
      } else if (p >= 3 && v >= medianVolume) {
        signal = "momentum_buy";
        reason = `Up ${p.toFixed(2)}% with strong volume`;
      } else {
        reason = `No strong signal (24h ${p.toFixed(2)}%)`;
      }

      return {
        name: c.name,
        symbol: c.symbol,
        price: c.current_price,
        p24: p,
        signal,
        reason,
      };
    });

    return {
      statusCode: 200,
      body: JSON.stringify({ suggestions: results.slice(0, 3), all: results })
    };

  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
  }
}
