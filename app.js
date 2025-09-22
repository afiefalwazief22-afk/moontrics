const API_URL = "https://api.coincap.io/v2/assets";

// DOM elements
const tableBody = document.querySelector("#crypto-table-body");

// Fetch data from API
async function fetchData() {
  try {
    const response = await fetch(API_URL);

    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }

    const data = await response.json();
    displayData(data.data); // CoinCap API simpan coins dalam data.data
  } catch (error) {
    console.error("Error fetching data:", error);
    tableBody.innerHTML = `
      <tr>
        <td colspan="5" style="color:red; text-align:center;">
          Failed to fetch crypto data. Please try again later.
        </td>
      </tr>
    `;
  }
}

// Display data in table
function displayData(coins) {
  tableBody.innerHTML = ""; // clear table

  coins.slice(0, 20).forEach((coin, index) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${index + 1}</td>
      <td>${coin.name} (${coin.symbol.toUpperCase()})</td>
      <td>$${parseFloat(coin.priceUsd).toFixed(2)}</td>
      <td>${parseFloat(coin.changePercent24Hr).toFixed(2)}%</td>
      <td>$${(coin.marketCapUsd / 1e9).toFixed(2)}B</td>
    `;
    tableBody.appendChild(row);
  });
}

// Auto refresh every 30s
fetchData();
setInterval(fetchData, 30000);
