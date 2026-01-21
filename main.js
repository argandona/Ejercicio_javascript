
let page = 1;
let totalPages = 1;


let dragonFavorites = JSON.parse(localStorage.getItem('dragon-favorites')) || [];


const fetchDragon = async (page = 1) => {
  try {
    const url = `https://dragonball-api.com/api/characters?page=${page}`;
    const response = await fetch(url);
    const data = await response.json();

    // Total de páginas
    totalPages = data.meta.totalPages;

    // Agregar si es favorito o no
    const dragons = data.items
  .map(dragon => ({
    ...dragon,
    isFavorite: dragonFavorites.some(fav => fav.id === dragon.id)
  }))
  .sort((a, b) => a.name.localeCompare(b.name));

    return dragons;

  } catch (error) {
    console.error('Error al cargar personajes', error);
    return [];
  }
};


const renderDragon = (dragons = []) => {
  const list = document.querySelector('#dragonList');
  let html = '';

  dragons.forEach(dragon => {
    html += `
      <article class="dragonCard">
        <h2>${dragon.name}</h2>
        <p>Raza: ${dragon.race}</p>
        <p>Género: ${dragon.gender}</p>
        <img src="${dragon.image}" alt="${dragon.name}" width="75">

        <button onclick="toggleFavorite(${dragon.id}, '${dragon.name}', '${dragon.image}')">
         <span class="heart ${dragon.isFavorite ? 'is-favorite' : ''}">❤</span>
        </button>        
      </article>

    `;
  });

  list.innerHTML = html;

  document.querySelector('#favoritesCount').textContent =
    `Favoritos: ${dragonFavorites.length}`;

  updatePageText();
};


window.toggleFavorite = async (id, name, image) => {
  const index = dragonFavorites.findIndex(fav => fav.id === id);

  if (index !== -1) {
    dragonFavorites.splice(index, 1);
  } else {
    dragonFavorites.push({ id, name, image });
  }

  localStorage.setItem(
    'dragon-favorites',
    JSON.stringify(dragonFavorites)
  );

  const data = await fetchDragon(page);
  renderDragon(data);
};


const updatePageText = () => {
  document.querySelector('#currentPage').textContent =
    `Página ${page} de ${totalPages}`;
};

const goToPage = async (newPage) => {
  if (newPage < 1 || newPage > totalPages) return;

  page = newPage;
  const data = await fetchDragon(page);
  renderDragon(data);
};


document.querySelector('#nextPage')
  .addEventListener('click', () => goToPage(page + 1));

document.querySelector('#prevPage')
  .addEventListener('click', () => goToPage(page - 1));

document.querySelector('#firstPage')
  .addEventListener('click', () => goToPage(1));

document.querySelector('#lastPage')
  .addEventListener('click', () => goToPage(totalPages));


fetchDragon(page).then(renderDragon);
