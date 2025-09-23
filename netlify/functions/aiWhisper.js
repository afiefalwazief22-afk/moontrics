import fetch from "node-fetch";

export async function handler(event, context) {
  try {
    const body = JSON.parse(event.body || "{}");
    const { coins } = body; // coins array dari frontend

    if (!coins || coins.length === 0) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: "No coins provided" }),
      };
    }

    // Prompt untuk OpenAI
    const prompt = `
    Based on the following coins performance and market caps, 
    which coin looks like the best opportunity to buy within the next 24 hours? 
    Respond in a simple recommendation (max 3 sentences).
    Coins: ${coins.map(c => `${c.name} (${c.symbol}) - $${c.current_price}, 24h: ${c.price_change_percentage_24h}%`).join(", ")}
    `;

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
        max_tokens: 120,
      }),
    });

    const data = await response.json();
    const suggestion = data.choices?.[0]?.message?.content || "No suggestion available.";

    return {
      statusCode: 200,
      body: JSON.stringify({ suggestion }),
    };
  } catch (error) {
    console.error("AI Whisper Error:", error);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: "Failed to generate suggestion" }),
    };
  }
}
