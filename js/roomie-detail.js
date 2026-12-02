(() => {
  const data = window.SHAREROOM_ROOMIES || [];
  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");
  const searchParams = new URLSearchParams();
  if (params.get("zona")) searchParams.set("zona", params.get("zona"));
  const searchQuery = searchParams.toString();
  const searchUrl = `search.html${searchQuery ? `?${searchQuery}` : ""}`;
  const roomie = data.find((person) => person.id === id);
  const main = document.querySelector("#roomie-detail");
  const notFound = document.querySelector("#profile-not-found");
  const modal = document.querySelector("#message-sent");
  if (!main) return;

  const setText = (selector, value) => {
    const element = main.querySelector(selector);
    if (element && value !== undefined && value !== null && value !== "") element.textContent = value;
    return element;
  };
  const show = (section, visible) => {
    const element = main.querySelector(`[data-section="${section}"]`);
    if (element) element.hidden = !visible;
  };
  if (!roomie) {
    main.querySelectorAll("[data-section]").forEach((section) => section.hidden = true);
    main.querySelector(".roomie-detail__breadcrumb").hidden = true;
    notFound.hidden = false;
    document.title = "Perfil no encontrado | ShareRoom";
    return;
  }

  document.title = `${roomie.name} | ShareRoom`;
  setText('[data-field="breadcrumb"]', roomie.locations?.join(" · ") || roomie.name);
  const image = main.querySelector('[data-field="image"]');
  image.src = roomie.image;
  image.alt = `Foto de ${roomie.name}`;
  setText('[data-field="name"]', roomie.name);
  setText('[data-field="identity"]', [roomie.age && `${roomie.age} años`, roomie.study, roomie.institution].filter(Boolean).join(" · "));
  setText('[data-field="locations"]', roomie.locations?.length ? `Busca en ${roomie.locations.join(" o ")}` : "");
  const verified = main.querySelector('[data-field="verified"]');
  verified.hidden = !roomie.verified;
  const facts = [roomie.budget && `Presupuesto: S/ ${roomie.budget.min}–${roomie.budget.max}`, roomie.entry && `Ingreso: ${roomie.entry}`].filter(Boolean);
  main.querySelector('[data-list="facts"]').innerHTML = facts.map((fact) => `<li>${fact}</li>`).join("");
  setText('[data-field="activity"]', roomie.activity);
  setText('[data-field="response"]', roomie.responseTime);
  main.querySelector('[data-field="activity"]').hidden = !roomie.activity;
  main.querySelector('[data-field="response"]').hidden = !roomie.responseTime;
  const contactParams = new URLSearchParams({ id: roomie.id });
  if (params.get("zona")) contactParams.set("zona", params.get("zona"));
  main.querySelector('[data-action="contact"]').href = `contact.html?${contactParams.toString()}`;
  main.querySelector(".roomie-detail__breadcrumb a").href = searchUrl;
  modal?.querySelectorAll('a[href="search.html"]').forEach((link) => link.href = searchUrl);
  const conversationParams = new URLSearchParams({ id: roomie.id });
  if (params.get("zona")) conversationParams.set("zona", params.get("zona"));
  const conversationUrl = `messages.html?${conversationParams.toString()}`;
  modal?.querySelector('[data-action="conversation"]')?.setAttribute("href", conversationUrl);
  document.querySelector('.site-nav a[href="messages.html"]')?.setAttribute("href", conversationUrl);
  modal?.querySelector('[data-field="sent-message"]')?.replaceChildren(`Tu mensaje se añadió a tu conversación con ${roomie.name}.`);

  show("about", Boolean(roomie.description));
  setText('[data-field="description"]', roomie.description);
  const habits = [...(roomie.habits || []), ...(roomie.extraHabits || [])];
  show("habits", habits.length > 0);
  main.querySelector('[data-list="habits"]').innerHTML = habits.map((habit) => `<li>${habit}</li>`).join("");

  show("reviews", Boolean(roomie.reviews));
  if (roomie.reviews) {
    setText('[data-field="rating"]', roomie.reviews.rating.toFixed(1));
    const stars = main.querySelector(".roomie-detail__rating span");
    stars.textContent = roomie.reviews.rating >= 4.5 ? "★★★★½" : "★★★★☆";
    stars.setAttribute("aria-label", `${roomie.reviews.rating} de 5 estrellas`);
    setText('[data-field="review-count"]', `${roomie.reviews.count} ${roomie.reviews.count === 1 ? "opinión" : "opiniones"}`);
    main.querySelector('[data-list="reviews"]').innerHTML = roomie.reviews.items.map((review) => `<blockquote class="roomie-detail__review"><p>“${review.text}”</p><footer>${review.author}${review.context ? ` · ${review.context}` : ""}</footer></blockquote>`).join("");
  }

  show("compatibility", Boolean(roomie.compatibility));
  if (roomie.compatibility) {
    const compat = roomie.compatibility;
    setText('[data-field="compat-total"]', `${compat.total}%`);
    main.querySelector('[data-list="compatibility"]').innerHTML = [["Horarios", compat.schedule], ["Orden y limpieza", compat.order], ["Vida social", compat.social]]
      .map(([label, value]) => `<li><span>${label}</span><strong>${value}%</strong><progress value="${value}" max="100" aria-label="${label}: ${value}%"></progress></li>`).join("");
  }
  show("reference", Boolean(roomie.reference));
  if (roomie.reference) {
    setText('[data-field="reference"]', `“${roomie.reference.text}”`);
    setText('[data-field="reference-author"]', `${roomie.reference.author}${roomie.reference.context ? ` · ${roomie.reference.context}` : ""}`);
  }

  const saveButton = main.querySelector('[data-action="save"]');
  const storageKey = "shareroom-saved-roomies";
  const readSaved = () => {
    try { return JSON.parse(localStorage.getItem(storageKey) || "[]").map(String); }
    catch { return []; }
  };
  const refreshSave = () => {
    const saved = readSaved().includes(roomie.id);
    saveButton.setAttribute("aria-pressed", String(saved));
    saveButton.textContent = saved ? "♥ Perfil guardado" : "♡ Guardar perfil";
  };
  refreshSave();
  saveButton.addEventListener("click", () => {
    const saved = readSaved();
    const next = saved.includes(roomie.id) ? saved.filter((savedId) => savedId !== roomie.id) : [...saved, roomie.id];
    try { localStorage.setItem(storageKey, JSON.stringify(next)); }
    catch { saveButton.textContent = "No se pudo guardar"; return; }
    refreshSave();
  });

  if (params.get("mensaje") === "enviado" && modal) {
    modal.hidden = false;
    document.body.classList.add("roomie-modal-open");
  }
  const closeModal = () => {
    modal.hidden = true;
    document.body.classList.remove("roomie-modal-open");
    const url = new URL(window.location.href);
    url.searchParams.delete("mensaje");
    history.replaceState({}, "", url);
  };
  modal?.querySelector(".roomie-modal__close")?.addEventListener("click", closeModal);
  document.addEventListener("keydown", (event) => { if (event.key === "Escape" && modal && !modal.hidden) closeModal(); });
})();
