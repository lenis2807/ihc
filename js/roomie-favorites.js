(() => {
  const profiles = window.SHAREROOM_ROOMIES || [];
  const key = "shareroom-saved-roomies";
  const grid = document.querySelector("[data-saved-roomies]");
  const empty = document.querySelector("[data-roomies-empty]");
  const section = document.querySelector("#roomies");
  const roomLayout = document.querySelector("#favorites-room-layout");
  if (!grid || !section || !roomLayout) return;
  const read = () => {
    try { return JSON.parse(localStorage.getItem(key) || "[]").map(String); }
    catch { return []; }
  };
  const render = () => {
    const saved = read();
    const items = saved.map((id) => profiles.find((person) => person.id === id)).filter(Boolean);
    grid.innerHTML = items.map((person) => `<article class="saved-room roomie-favorite-card"><img src="${person.image}" alt="Foto de ${person.name}"><span><strong>${person.name}</strong><small>${[person.study, person.institution, ...(person.locations || [])].filter(Boolean).join(" · ")}</small><a href="../roomies/detail.html?id=${encodeURIComponent(person.id)}">Ver perfil</a></span><button class="roomie-favorite-card__remove" type="button" data-remove-id="${person.id}" aria-label="Quitar a ${person.name} de favoritos">Quitar</button></article>`).join("");
    empty.hidden = items.length > 0;
    document.querySelector("[data-roomie-count]").textContent = String(items.length);
  };
  const activate = (tab) => {
    const showRoomies = tab === "roomies";
    section.hidden = !showRoomies;
    roomLayout.hidden = showRoomies;
    document.querySelectorAll("[data-favorites-tab]").forEach((link) => link.classList.toggle("is-active", link.dataset.favoritesTab === tab));
  };
  document.querySelectorAll('[data-favorites-tab="roomies"]').forEach((link) => link.addEventListener("click", () => activate("roomies")));
  document.querySelectorAll('[data-favorites-tab="habitaciones"], [data-favorites-tab="colecciones"]').forEach((link) => link.addEventListener("click", () => activate(link.dataset.favoritesTab === "habitaciones" ? "habitaciones" : "colecciones")));
  grid.addEventListener("click", (event) => {
    const button = event.target.closest("[data-remove-id]");
    if (!button) return;
    const next = read().filter((id) => id !== button.dataset.removeId);
    localStorage.setItem(key, JSON.stringify(next));
    render();
  });
  window.addEventListener("storage", render);
  render();
  if (window.location.hash === "#roomies") activate("roomies");
})();
