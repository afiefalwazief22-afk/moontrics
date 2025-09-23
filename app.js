// =====================
// Load Crypto Prices
// =====================
async function loadCoins() {
  const tableBody = document.querySelector("#crypto-table-body");
  const loader = document.querySelector("#loader");
  const lastUpdated = document.querySelector("#last-updated");

  try {
    loader.style.display = "block";

    const response = await fetch("/.netlify/functions/fetchCoins");
    const coins = await response.json();

    loader.style.display = "none";

    if (!Array.isArray(coins)) {
      tableBody.innerHTML = `<tr><td colspan="5">⚠️ Failed to load data</td></tr>`;
      return;
    }

    const fragment = document.createDocumentFragment();

    coins.forEach((coin, index) => {
      const row = document.createElement("tr");

      row.innerHTML = `
        <td>${index + 1}</td>
        <td>
          <img src="${coin.image}" alt="${coin.name}" width="20" height="20" />
          ${coin.name} (${coin.symbol.toUpperCase()})
        </td>
        <td>$${coin.current_price.toLocaleString()}</td>
        <td style="color:${coin.price_change_percentage_24h >= 0 ? "lime" : "red"}">
          ${coin.price_change_percentage_24h.toFixed(2)}%
        </td>
        <td>$${coin.market_cap.toLocaleString()}</td>
      `;

      fragment.appendChild(row);
    });

    tableBody.innerHTML = ""; 
    tableBody.appendChild(fragment);

    const now = new Date();
    lastUpdated.textContent = `Last updated: ${now.toLocaleDateString()} ${now.toLocaleTimeString()}`;
  } catch (err) {
    loader.style.display = "none";
    tableBody.innerHTML =
      `<tr><td colspan="5">⚠️ Failed to load data. Please try again later.</td></tr>`;
    console.error("Error loading coins:", err);
  }
}

// Auto refresh setiap 60s
setInterval(loadCoins, 60000);
loadCoins();


// =====================
// Theme Toggle
// =====================
const toggleBtn = document.querySelector("#toggle-theme");
const body = document.body;

const savedTheme = localStorage.getItem("theme");
if (savedTheme) {
  body.classList.add(savedTheme);
} else {
  body.classList.add("dark");
}

toggleBtn.addEventListener("click", () => {
  body.classList.toggle("dark");
  body.classList.toggle("light");

  const currentTheme = body.classList.contains("dark") ? "dark" : "light";
  localStorage.setItem("theme", currentTheme);
});


// =====================
// AI Whisper Section
// =====================
async function loadAiWhisper() {
  const aiSuggestion = document.querySelector("#ai-suggestion");
  const newsList = document.querySelector("#crypto-news");

  aiSuggestion.textContent = "⏳ Fetching AI whisper...";
  newsList.innerHTML = "<li>Loading latest news...</li>";

  try {
    const response = await fetch("/.netlify/functions/aiWhisper");
    const data = await response.json();

    // Update AI suggestion
    aiSuggestion.textContent = data.suggestion || "⚠️ No suggestion available.";

    // Update news list
    newsList.innerHTML = "";
    if (Array.isArray(data.news)) {
      data.news.slice(0, 3).forEach(article => {
        const li = document.createElement("li");
        li.innerHTML = `<a href="${article.url}" target="_blank">${article.title}</a>`;
        newsList.appendChild(li);
      });
    } else {
      newsList.innerHTML = "<li>⚠️ No news available.</li>";
    }
  } catch (err) {
    console.error("Error loading AI Whisper:", err);
    aiSuggestion.textContent = "⚠️ Failed to load AI Whisper.";
    newsList.innerHTML = "<li>Error fetching news.</li>";
  }
}

// First load AI Whisper
loadAiWhisper();
