const BASE_URL = "https://v6.exchangerate-api.com/v6/10d808fff3ebf5379343519a/latest";

const fromCurrency = document.querySelector(".from select");
const toCurrency = document.querySelector(".to select");
const amountInput = document.querySelector(".amount input");
const exchangeRateDiv = document.querySelector(".exchange-rate");
const resultDiv = document.querySelector(".result");
const dropdowns = document.querySelectorAll(".dropdown select");
const btn = document.querySelector(".exchange-button");

const updateFlag = (element) => {
  const currCode = element.value;
  const countryCode = countryList[currCode];
  const img = element.parentElement.querySelector("img");
  img.src = `https://flagsapi.com/${countryCode}/shiny/64.png`;
};

const formatNumber = (value) =>
  Number(value).toLocaleString(undefined, {
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  });

const updateConversion = async () => {
  let amount = Number(amountInput.value);
  if (!amount || amount <= 0) {
    amount = 1;
    amountInput.value = "1";
  }

  const from = fromCurrency.value;
  const to = toCurrency.value;

  exchangeRateDiv.textContent = "Loading…";
  resultDiv.textContent = "";

  try {
    const response = await fetch(`${BASE_URL}/${from}`);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const data = await response.json();
    if (!data.conversion_rates || !data.conversion_rates[to]) {
      throw new Error("Could not find rate for selected currency pair.");
    }

    const rate = data.conversion_rates[to];
    const converted = (amount * rate).toFixed(2);

    exchangeRateDiv.textContent = `1 ${from} = ${formatNumber(rate)} ${to}`;
    resultDiv.textContent = `${formatNumber(amount)} ${from} = ${formatNumber(
      converted
    )} ${to}`;
  } catch (err) {
    exchangeRateDiv.textContent =
      "Unable to get conversion rate. Please try again.";
    resultDiv.textContent = "";
    console.error(err);
  }
};

const init = () => {
  for (const select of dropdowns) {
    for (const currCode in countryList) {
      const option = document.createElement("option");
      option.value = currCode;
      option.innerText = currCode;

      if (select.name === "from" && currCode === "USD") option.selected = true;
      if (select.name === "to" && currCode === "INR") option.selected = true;

      select.append(option);
    }

    updateFlag(select);

    select.addEventListener("change", (evt) => {
      updateFlag(evt.target);
      updateConversion();
    });
  }

  amountInput.addEventListener("input", () => {
    if (amountInput.value.trim().length) {
      updateConversion();
    }
  });

  btn.addEventListener("click", (evt) => {
    evt.preventDefault();
    updateConversion();
  });

  updateConversion();
};

init();
