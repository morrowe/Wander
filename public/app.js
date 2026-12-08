async function getData(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error("Ошибка загрузки данных");
  return response.json();
}

async function sendData(url, method, data = null) {
  const options = {
    method: method,
    headers: { "Content-Type": "application/json" }
  };

  if (data) options.body = JSON.stringify(data);

  const response = await fetch(url, options);
  if (!response.ok) throw new Error("Ошибка запроса");
  return response.json();
}

function createCard(item, saved = false) {
  return `
    <article class="place-card">
      <a class="card-image" href="/place.html?id=${item.id}"
         style="background-image: url('${item.image}')">
        <span>${item.category}</span>
      </a>
      <div class="card-info">
        <div>
          <h3><a href="/place.html?id=${item.id}">${item.name}</a></h3>
          <p>${item.country}</p>
        </div>
        ${saved
          ? `<button class="icon-button remove-save" data-id="${item.id}">×</button>`
          : `<button class="icon-button save-place" data-id="${item.id}">＋</button>`}
      </div>
    </article>
  `;
}

function addSaveEvents() {
  document.querySelectorAll(".save-place").forEach(button => {
    button.addEventListener("click", async () => {
      await sendData(`/api/saved/${button.dataset.id}`, "POST");
      button.textContent = "✓";
      button.disabled = true;
    });
  });
}

async function showHome() {
  const places = await getData("/api/places");
  document.querySelector("#featured").innerHTML =
    places.slice(0, 3).map(item => createCard(item)).join("");
  addSaveEvents();
}

async function showCatalog() {
  const places = await getData("/api/places");
  const search = document.querySelector("#search");
  const category = document.querySelector("#category");
  const catalog = document.querySelector("#catalog");

  function renderPlaces() {
    const filtered = places.filter(item => {
      const text = `${item.name} ${item.country}`.toLowerCase();
      return text.includes(search.value.toLowerCase()) &&
        (!category.value || item.category === category.value);
    });

    catalog.innerHTML = filtered.length
      ? filtered.map(item => createCard(item)).join("")
      : '<p class="empty">Ничего не найдено.</p>';

    addSaveEvents();
  }

  search.addEventListener("input", renderPlaces);
  category.addEventListener("change", renderPlaces);
  renderPlaces();
}

async function showPlace() {
  const params = new URLSearchParams(location.search);
  const id = params.get("id");

  const place = await getData(`/api/places/${id}`);

  document.querySelector("#detail-hero").style.backgroundImage =
    `url('${place.image}')`;
  document.querySelector("#place-category").textContent =
    `${place.category} / ${place.country}`;
  document.querySelector("#place-name").textContent = place.name;
  document.querySelector("#place-description").textContent = place.description;

  document.querySelector("#save-place").addEventListener("click", async () => {
    await sendData(`/api/saved/${place.id}`, "POST");
    document.querySelector("#save-place").textContent = "Сохранено ✓";
  });
}

async function showRoutes() {
  const form = document.querySelector("#route-form");
  const nameInput = document.querySelector("#route-name");

  async function renderRoutes() {
    const routes = await getData("/api/routes");
    const places = await getData("/api/places");
    const root = document.querySelector("#routes-list");

    if (routes.length === 0) {
      root.innerHTML = '<p class="empty">Маршрутов пока нет. Создай свой первый маршрут выше.</p>';
      return;
    }

    root.innerHTML = routes.map(route => `
      <section class="route-card">
        <div class="route-heading">
          <div>
            <p class="eyebrow">YOUR JOURNEY</p>
            <h2>${route.name}</h2>
          </div>
          <button class="remove-route" data-id="${route.id}">Удалить ×</button>
        </div>

        <div class="route-places">
          ${route.places.map(item => `
            <a href="/place.html?id=${item.id}">
              <img src="${item.image}" alt="">
              <span>${item.name}</span>
            </a>
          `).join("") || "<p>Пока в маршруте нет мест.</p>"}
        </div>

        <div class="route-add">
          <select class="place-select" data-route="${route.id}">
            <option value="">Выбрать место...</option>
            ${places.map(item => `
              <option value="${item.id}">${item.name} — ${item.country}</option>
            `).join("")}
          </select>
          <button class="add-to-route" data-id="${route.id}">Добавить место +</button>
        </div>
      </section>
    `).join("");

    document.querySelectorAll(".remove-route").forEach(button => {
      button.addEventListener("click", async () => {
        await sendData(`/api/routes/${button.dataset.id}`, "DELETE");
        renderRoutes();
      });
    });

    document.querySelectorAll(".add-to-route").forEach(button => {
      button.addEventListener("click", async () => {
        const select = document.querySelector(
          `.place-select[data-route="${button.dataset.id}"]`
        );

        if (!select.value) return;

        await sendData(`/api/routes/${button.dataset.id}/places`, "POST", {
          placeId: Number(select.value)
        });

        renderRoutes();
      });
    });
  }

  form.addEventListener("submit", async event => {
    event.preventDefault();

    await sendData("/api/routes", "POST", {
      name: nameInput.value
    });

    nameInput.value = "";
    renderRoutes();
  });

  renderRoutes();
}

async function showSaved() {
  let filter = "all";
  const root = document.querySelector("#saved-list");

  async function renderSaved() {
    const places = await getData("/api/saved");
    const filtered = places.filter(item =>
      filter === "all" || String(item.visited) === filter
    );

    root.innerHTML = filtered.map(item => `
      <div class="saved-item">
        ${createCard(item, true)}
        <label class="visited-control">
          <input type="checkbox" class="visited-toggle"
            data-id="${item.id}" ${item.visited ? "checked" : ""}>
          Уже посетил(а)
        </label>
      </div>
    `).join("");

    if (filtered.length === 0) {
      root.innerHTML = '<p class="empty">Здесь пока пусто. Сохрани интересные места из каталога.</p>';
    }

    document.querySelectorAll(".remove-save").forEach(button => {
      button.addEventListener("click", async () => {
        await sendData(`/api/saved/${button.dataset.id}`, "DELETE");
        renderSaved();
      });
    });

    document.querySelectorAll(".visited-toggle").forEach(input => {
      input.addEventListener("change", async () => {
        await sendData(`/api/saved/${input.dataset.id}`, "PATCH", {
          visited: input.checked
        });
        renderSaved();
      });
    });
  }

  document.querySelectorAll(".tab").forEach(button => {
    button.addEventListener("click", () => {
      document.querySelectorAll(".tab").forEach(tab =>
        tab.classList.remove("active")
      );

      button.classList.add("active");
      filter = button.dataset.filter;
      renderSaved();
    });
  });

  renderSaved();
}

const page = document.body.dataset.page;

if (page === "home") showHome().catch(console.error);
if (page === "catalog") showCatalog().catch(console.error);
if (page === "place") showPlace().catch(console.error);
if (page === "routes") showRoutes().catch(console.error);
if (page === "saved") showSaved().catch(console.error);