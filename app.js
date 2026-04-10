const searchInput = document.querySelector(".search-input");
const resultElement = document.querySelector(".result");
const pageInfo = document.querySelector(".page-info");
const prevBtn = document.querySelector(".prev-btn");
const nextBtn = document.querySelector(".next-btn");
const loader = document.querySelector(".loader");
const cardDetails = document.querySelector(".card-details");

let currentPage = 1;
let totalPages = 1;
let query = "";
let currentCharacters = [];

function debounce(func, wait) {
  let timeout;

  return function (...args) {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

async function fetchCharacters() {
  try {
    loader.classList.remove("hidden");
    resultElement.innerHTML = "";

    const response = await fetch(
      `https://rickandmortyapi.com/api/character/?name=${query}&page=${currentPage}`,
    );

    if (response.status === 404) {
      loader.classList.add("hidden");
      resultElement.innerHTML = `<div>Нет результатов</div>`;
      pageInfo.textContent = "";
      return;
    }

    if (!response.ok) {
      throw new Error("Ошибка сервера");
    }

    const data = await response.json();
    totalPages = data.info.pages;
    currentCharacters = data.results;

    renderCharacters(data.results);
    renderPagination();

    loader.classList.add("hidden");
  } catch (error) {
    loader.classList.add("hidden");
    resultElement.innerHTML = `<div>Что-то пошло не так</div>`;
  }
}
function renderCharacters(characters) {
  characters.forEach((element) => {
    const card = document.createElement("div");
    card.classList.add("card");
    card.dataset.id = element.id;
    resultElement.append(card);
    const img = document.createElement("img");
    img.src = element.image;
    const title = document.createElement("p");
    title.classList.add("card__title");
    title.textContent = element.name;

    card.append(img, title);
  });
}

function renderPagination() {
  pageInfo.textContent = `Страница ${currentPage} из ${totalPages}`;

  prevBtn.disabled = currentPage === 1;
  nextBtn.disabled = currentPage === totalPages;
}

prevBtn.addEventListener("click", () => {
  if (currentPage > 1) {
    currentPage--;
    debounce(fetchCharacters, 400);
  }
});

nextBtn.addEventListener("click", () => {
  if (currentPage < totalPages) {
    currentPage++;
    fetchCharacters();
  }
});

searchInput.addEventListener("input", (event) => {
  cardDetails.classList.add("hidden");
  query = event.target.value.trim();

  const debouncedFetch = debounce(fetchCharacters, 400);
  debouncedFetch();
});

resultElement.addEventListener("click", (e) => {
  const card = e.target.closest(".card");

  if (!card) return;

  const id = Number(card.dataset.id);
  const choosedCard = currentCharacters.find((char) => char.id === id);
  cardDetails.classList.remove("hidden");
  cardDetails.textContent = JSON.stringify(choosedCard, null, 2);
});
