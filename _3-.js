// ============================================================================
// 1. CONEXIÓN CON LOS ELEMENTOS DE LA PANTALLA (DOM)
// ============================================================================
const countriesGrid = document.getElementById("countries-grid");
const statusMessage = document.getElementById("status-message");
const searchInput = document.getElementById("search-input");
const regionFilter = document.getElementById("region-filter");
const themeToggle = document.getElementById("theme-toggle");
const themeText = document.getElementById("theme-text");
const themeIcon = document.getElementById("theme-icon");
const homeView = document.getElementById("home-view");
const detailView = document.getElementById("detail-view");
const backBtn = document.getElementById("back-btn");
const detailContent = document.getElementById("country-detail-content");

// Aquí guardaremos todos los países listos para buscar, filtrar y abrir en detalles
let allCountries = [];

// ============================================================================
// 2. MEMORIA DEL MODO OSCURO (Guarda tu preferencia en el navegador)
// ============================================================================
function loadSavedTheme() {
  const savedTheme = localStorage.getItem("theme");
  if (savedTheme === "dark") {
    document.body.classList.add("dark-mode");
    themeText.textContent = "Light Mode";
    themeIcon.textContent = "☀️";
  }
}

// ============================================================================
// 3. PEDIR LOS PAÍSES A LA API V5 CON TU TOKEN Y PERMISO CORS ACTIVADO
// ============================================================================
async function fetchCountries() {
  // Dirección exacta de la versión v5 que indicó tu profesor
  const apiUrl = "https://api.restcountries.com/countries/v5";
  // Tu clave personal que configuraste con CORS (localhost,127.0.0.1)
  const apiToken = "rc_live_3523aa9238194021b06cc5b91d176edd";
  // Respaldo por si la API v5 tarda o se agota el límite de peticiones diarias
  const backupUrl =
    "https://raw.githubusercontent.com/apilayer/restcountries/master/src/main/resources/countriesV2.json";

  try {
    // Hacemos la petición exactamente como pidió el profesor, enviando el pase Authorization
    const response = await fetch(apiUrl, {
      headers: {
        Authorization: `Bearer ${apiToken}`
      }
    });

    // Si el servidor responde con error (ej. 401 llave inválida o 403 dominio no permitido), saltamos al catch
    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }

    // Convertimos la respuesta recibida de internet en un objeto de JavaScript
    const payload = await response.json();

    // En la API v5, los países pueden venir dentro de "payload.data" o directamente como lista
    const rawList = Array.isArray(payload) ? payload : payload.data;

    // Si no llegó una lista válida, lanzamos error para activar el respaldo
    if (!Array.isArray(rawList) || rawList.length === 0) {
      throw new Error("Invalid data structure received from v5 API");
    }

    // Limpiamos y ordenamos los países alfabéticamente (A-Z)
    allCountries = normalizeCountries(rawList);

    // Ocultamos el texto "Loading countries..." porque ya llegaron todos los datos
    statusMessage.classList.add("hidden");

    // Dibujamos todas las tarjetas en la pantalla inicial
    renderCountriesGrid(allCountries);

  } catch (primaryError) {
    // Plan B automático: si falla la conexión con v5, cargamos el espejo oficial en GitHub
    try {
      const backupResponse = await fetch(backupUrl);
      if (!backupResponse.ok) {
        throw new Error(`Backup HTTP error! Status: ${backupResponse.status}`);
      }
      const backupData = await backupResponse.json();
      allCountries = normalizeCountries(backupData);
      statusMessage.classList.add("hidden");
      renderCountriesGrid(allCountries);
    } catch (backupError) {
      // Si no hay internet en absoluto, mostramos este mensaje claro
      statusMessage.textContent =
        "Failed to load countries. Please check your connection and refresh the page.";
      statusMessage.classList.remove("hidden");
    }
  }
}

// ============================================================================
// 4. ADAPTAR LOS DATOS DE LA API V5 PARA QUE NINGÚN CAMPO SALGA VACÍO O ROTO
// ============================================================================
function normalizeCountries(rawList) {
  return rawList
    .map((country) => {
      // Obtiene el nombre común sin importar si viene como texto o dentro de un objeto
      const commonName =
        typeof country.name === "string"
          ? country.name
          : country.name?.common || "Unknown";

      // Obtiene el nombre nativo de forma segura
      const nativeNameObj =
        typeof country.name === "object" && country.name?.nativeName
          ? country.name.nativeName
          : country.nativeName
          ? { native: { common: country.nativeName } }
          : null;

      // Usa la bandera SVG de la API v5 o la construye con el código de 2 letras
      const alpha2 = (country.cca2 || country.alpha2Code || "").toLowerCase();
      const flagUrl =
        country.flags?.svg ||
        country.flags?.png ||
        (alpha2 ? `https://flagcdn.com/${alpha2}.svg` : "");

      // Convierte las monedas a un formato uniforme sin importar cómo las envíe la API
      let currenciesObj = {};
      if (Array.isArray(country.currencies)) {
        currenciesObj = Object.fromEntries(
          country.currencies.map((c, index) => [
            index,
            { name: typeof c === "string" ? c : c.name }
          ])
        );
      } else if (country.currencies && typeof country.currencies === "object") {
        currenciesObj = country.currencies;
      }

      // Convierte los idiomas a un formato uniforme
      let languagesObj = {};
      if (Array.isArray(country.languages)) {
        languagesObj = Object.fromEntries(
          country.languages.map((l, index) => [
            index,
            typeof l === "string" ? l : l.name
          ])
        );
      } else if (country.languages && typeof country.languages === "object") {
        languagesObj = country.languages;
      }

      return {
        name: {
          common: commonName,
          nativeName: nativeNameObj
        },
        population: Number(country.population) || 0,
        region: country.region || "N/A",
        subregion: country.subregion || "N/A",
        capital: Array.isArray(country.capital)
          ? country.capital
          : country.capital
          ? [country.capital]
          : [],
        tld: country.tld || country.topLevelDomain || [],
        currencies: currenciesObj,
        languages: languagesObj,
        borders: Array.isArray(country.borders) ? country.borders : [],
        cca3: country.cca3 || country.alpha3Code || "",
        flags: {
          svg: flagUrl
        }
      };
    })
    .sort((a, b) => a.name.common.localeCompare(b.name.common));
}

// ============================================================================
// 5. DIBUJAR LAS TARJETAS EN LA PÁGINA PRINCIPAL
// ============================================================================
function renderCountriesGrid(countriesList) {
  countriesGrid.innerHTML = "";
  if (countriesList.length === 0) {
    statusMessage.textContent = "No countries found matching your criteria.";
    statusMessage.classList.remove("hidden");
    return;
  }
  statusMessage.classList.add("hidden");
  countriesList.forEach((country) => {
    const card = document.createElement("button");
    card.className = "country-card";
    card.type = "button";
    card.setAttribute("aria-label", `View details for ${country.name.common}`);
    const populationFormatted = country.population.toLocaleString("en-US");
    const capitalName =
      Array.isArray(country.capital) && country.capital.length > 0
        ? country.capital[0]
        : "N/A";
    card.innerHTML = `
      <img src="${country.flags.svg}" alt="Flag of ${country.name.common}" loading="lazy">
      <div class="card-body">
        <h2>${country.name.common}</h2>
        <p><strong>Population:</strong> ${populationFormatted}</p>
        <p><strong>Region:</strong> ${country.region}</p>
        <p><strong>Capital:</strong> ${capitalName}</p>
      </div>
    `;
    card.addEventListener("click", () => {
      openCountryDetail(country);
    });
    countriesGrid.appendChild(card);
  });
}

// ============================================================================
// 6. BUSCADOR Y FILTRO POR REGIÓN
// ============================================================================
function applyFilters() {
  const query = searchInput.value.toLowerCase().trim();
  const selectedRegion = regionFilter.value;
  const filteredList = allCountries.filter((country) => {
    const matchesSearch = country.name.common.toLowerCase().includes(query);
    const matchesRegion = selectedRegion === "" || country.region === selectedRegion;
    return matchesSearch && matchesRegion;
  });
  renderCountriesGrid(filteredList);
}

// ============================================================================
// 7. PANTALLA DE DETALLES Y BOTONES DE PAÍSES FRONTERIZOS
// ============================================================================
function openCountryDetail(country) {
  homeView.classList.add("hidden");
  detailView.classList.remove("hidden");
  window.scrollTo(0, 0);
  const nativeNameValues = country.name.nativeName
    ? Object.values(country.name.nativeName)
    : [];
  const nativeName =
    nativeNameValues.length > 0 ? nativeNameValues[0].common : country.name.common;
  const currenciesText = country.currencies
    ? Object.values(country.currencies)
        .map((currency) => currency.name)
        .join(", ")
    : "N/A";
  const languagesText = country.languages
    ? Object.values(country.languages).join(", ")
    : "N/A";
  const domainText =
    Array.isArray(country.tld) && country.tld.length > 0 ? country.tld.join(", ") : "N/A";
  const capitalText =
    Array.isArray(country.capital) && country.capital.length > 0
      ? country.capital[0]
      : "N/A";
  let borderButtonsHTML = "<span>None</span>";
  if (Array.isArray(country.borders) && country.borders.length > 0) {
    borderButtonsHTML = country.borders
      .map((code) => {
        const borderCountry = allCountries.find((item) => item.cca3 === code);
        const label = borderCountry ? borderCountry.name.common : code;
        return `<button class="border-btn" type="button" data-cca3="${code}">${label}</button>`;
      })
      .join("");
  }
  detailContent.innerHTML = `
    <img src="${country.flags.svg}" alt="Flag of ${country.name.common}">
    <div class="detail-info">
      <h2>${country.name.common}</h2>
      <div class="detail-columns">
        <div>
          <p><strong>Native Name:</strong> ${nativeName}</p>
          <p><strong>Population:</strong> ${country.population.toLocaleString("en-US")}</p>
          <p><strong>Region:</strong> ${country.region}</p>
          <p><strong>Sub Region:</strong> ${country.subregion || "N/A"}</p>
          <p><strong>Capital:</strong> ${capitalText}</p>
        </div>
        <div>
          <p><strong>Top Level Domain:</strong> ${domainText}</p>
          <p><strong>Currencies:</strong> ${currenciesText}</p>
          <p><strong>Languages:</strong> ${languagesText}</p>
        </div>
      </div>
      <div class="borders-container">
        <strong>Border Countries:</strong>
        ${borderButtonsHTML}
      </div>
    </div>
  `;
  const borderButtons = detailContent.querySelectorAll(".border-btn");
  borderButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetCode = btn.getAttribute("data-cca3");
      const nextCountry = allCountries.find((item) => item.cca3 === targetCode);
      if (nextCountry) {
        openCountryDetail(nextCountry);
      }
    });
  });
}

// ============================================================================
// 8. CONEXIÓN DE EVENTOS E INICIO
// ============================================================================
searchInput.addEventListener("input", applyFilters);
regionFilter.addEventListener("change", applyFilters);
backBtn.addEventListener("click", () => {
  detailView.classList.add("hidden");
  homeView.classList.remove("hidden");
});
themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark-mode");
  const isDarkMode = document.body.classList.contains("dark-mode");
  themeText.textContent = isDarkMode ? "Light Mode" : "Dark Mode";
  themeIcon.textContent = isDarkMode ? "☀️" : "🌙";
  localStorage.setItem("theme", isDarkMode ? "dark" : "light");
});

loadSavedTheme();
fetchCountries();