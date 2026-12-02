(() => {
  const profiles = window.SHAREROOM_ROOMIES || [];
  const form = document.querySelector(".roomies__search");
  const input = document.querySelector("#zona");
  const count = document.querySelector("#roomies-results-count");
  const emptyState = document.querySelector("#roomies-empty");
  const clearButton = document.querySelector("#roomies-clear");
  const messagesLink = document.querySelector('.site-nav a[href="messages.html"]');
  const feature = document.querySelector(".roomies__feature");
  const list = document.querySelector("#roomies-list");
  if (!form || !input || !count || !emptyState || !feature || !list) return;

  let activeZone = new URLSearchParams(window.location.search).get("zona") || "";
  const normalize = (value) => String(value || "")
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("es");
  const contextualUrl = (page, id) => {
    const params = new URLSearchParams({ id });
    if (activeZone) params.set("zona", activeZone);
    return `${page}?${params.toString()}`;
  };
  const detailsUrl = (id) => contextualUrl("detail.html", id);
  const contactUrl = (id) => contextualUrl("contact.html", id);

  const chips = (items = []) => items.map((item) => `<li class="roomies__chip">${item}</li>`).join("");
  const card = (person) => `
    <article class="roomies__card" data-roomie-id="${person.id}">
      <img class="roomies__mini-img" src="${person.image}" alt="Fotografía de ${person.name}">
      <span class="roomies__initials" aria-hidden="true" hidden>${person.name.charAt(0)}</span>
      <div class="roomies__card-body">
        <h3 class="roomies__card-name">${person.name}${person.age ? `, ${person.age}` : ""}</h3>
        <p class="roomies__card-meta">${[person.study, person.institution, ...(person.locations || [])].filter(Boolean).join(" · ")}</p>
        <p class="roomies__match">${person.verified ? "Perfil verificado" : "Disponible para conocer"}</p>
      </div>
      <a class="btn btn--outline roomies__view" href="${detailsUrl(person.id)}">Ver perfil</a>
    </article>`;

  const renderCards = (people) => {
    list.innerHTML = people.map(card).join("");
    list.querySelectorAll(".roomies__mini-img").forEach((image) => {
      image.addEventListener("error", () => {
        image.hidden = true;
        image.nextElementSibling.hidden = false;
      }, { once: true });
    });
  };

  const renderLucia = (person) => {
    if (!person || person.id !== "1") {
      feature.hidden = true;
      return;
    }
    feature.hidden = false;
    feature.querySelector(".roomies__avatar").src = person.image;
    feature.querySelector(".roomies__avatar").alt = `Foto de ${person.name}`;
    feature.querySelector(".roomies__name").textContent = person.name;
    feature.querySelector(".roomies__meta-line--identity").textContent = `${person.age} años · ${person.study} · ${person.institution}`;
    feature.querySelector(".roomies__meta-line--locations").textContent = `Busca en ${(person.locations || []).join(" o ")}`;
    feature.querySelector(".roomies__chips--facts").innerHTML = [
      person.budget && `S/ ${person.budget.min}–${person.budget.max}`,
      person.entry && `Ingreso en ${person.entry}`,
      person.verified && "Perfil verificado"
    ].filter(Boolean).map((item) => `<li class="roomies__chip">${item}</li>`).join("");
    feature.querySelector(".roomies__about-text").textContent = person.description || "";
    feature.querySelector(".roomies__chips--habits").innerHTML = chips(person.habits);
    const compat = person.compatibility;
    const compatSection = feature.querySelector(".roomies__compat");
    compatSection.hidden = !compat;
    if (compat) {
      compatSection.querySelector(".roomies__compat-total").textContent = `${compat.total}%`;
      [["Horarios", compat.schedule], ["Orden y limpieza", compat.order], ["Vida social", compat.social]].forEach(([label, value], index) => {
        const item = compatSection.querySelectorAll(".roomies__compat-item")[index];
        item.querySelector("label").textContent = label;
        item.querySelector(".roomies__compat-value").textContent = `${value}%`;
        item.querySelector("progress").value = value;
        item.querySelector("progress").setAttribute("aria-label", `${label}: ${value}%`);
      });
    }
    feature.querySelector(".roomies__message").href = contactUrl(person.id);
    feature.querySelector(".roomies__profile-link").href = detailsUrl(person.id);
  };

  renderCards(profiles.filter((person) => person.id !== "1"));

  const navigateFromCard = (event) => {
    if (event.target.closest("a, button, input, textarea, select")) return;
    const roomieCard = event.target.closest("[data-roomie-id]");
    if (roomieCard) window.location.assign(detailsUrl(roomieCard.dataset.roomieId));
  };
  list.addEventListener("click", navigateFromCard);
  feature.querySelector(".roomies__profile")?.addEventListener("click", (event) => {
    if (event.target.closest("a, button, input, textarea, select")) return;
    const profileLink = feature.querySelector(".roomies__profile-link");
    if (profileLink?.href) window.location.assign(profileLink.href);
  });

  const searchableText = (person) => normalize([
    person.name, person.study, person.institution, ...(person.locations || []),
    person.description, ...(person.habits || [])
  ].filter(Boolean).join(" "));

  const render = (zone) => {
    if (messagesLink) {
      const params = new URLSearchParams();
      if (zone.trim()) params.set("zona", zone.trim());
      const query = params.toString();
      messagesLink.href = `messages.html${query ? `?${query}` : ""}`;
    }
    const tokens = normalize(zone.trim()).split(/[\s,]+/).filter(Boolean);
    const matches = profiles.filter((person) => {
      const searchable = searchableText(person);
      return tokens.every((token) => searchable.includes(token));
    });
    const lucia = matches.find((person) => person.id === "1");
    renderLucia(lucia);
    renderCards(matches.filter((person) => person.id !== "1"));
    const total = matches.length;
    count.textContent = `${total} ${total === 1 ? "perfil encontrado" : "perfiles encontrados"}`;
    emptyState.hidden = total !== 0;
    feature.hidden = total === 0 || !lucia;
    list.hidden = total === 0 || !matches.some((person) => person.id !== "1");
  };

  const writeUrl = (zone, replace = false) => {
    const url = new URL(window.location.href);
    if (zone.trim()) url.searchParams.set("zona", zone.trim());
    else url.searchParams.delete("zona");
    window.history[replace ? "replaceState" : "pushState"]({}, "", url);
  };

  input.value = activeZone;
  render(activeZone);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const zone = input.value.trim();
    if (!zone) {
      input.value = "";
      input.setCustomValidity("Escribe una ubicación para buscar.");
      input.reportValidity();
      return;
    }
    input.setCustomValidity("");
    input.value = zone;
    activeZone = zone;
    writeUrl(zone);
    render(zone);
  });
  input.addEventListener("input", () => input.setCustomValidity(""));
  clearButton?.addEventListener("click", () => {
    input.value = "";
    input.setCustomValidity("");
    activeZone = "";
    writeUrl("", true);
    render("");
  });
  window.addEventListener("popstate", () => {
    const zone = new URLSearchParams(window.location.search).get("zona") || "";
    activeZone = zone;
    input.value = zone;
    render(zone);
  });
})();
