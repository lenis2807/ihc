/* Navegación móvil compartida para las páginas del flujo autenticado. */
(() => {
  const parts = window.location.pathname.split("/").filter(Boolean);
  const section = parts.at(-2);
  const page = parts.at(-1) || "";
  if (!["account", "rooms", "roomies"].includes(section)) return;

  const query = new URLSearchParams(window.location.search);
  const isRoomies = section === "roomies";
  const isRooms = section === "rooms";
  const isHome = section === "account" && page === "home.html";
  const isMessages = isRoomies && page === "messages.html";
  const isPublish = section === "account" && ["publish-room.html", "publish-preview.html", "publish-success.html"].includes(page);
  const isProfile = section === "account" && !isHome && !isPublish;

  const homeHref = section === "account" ? "home.html" : "../account/home.html";
  let searchHref;
  if (isRoomies) {
    const searchQuery = new URLSearchParams();
    if (query.has("zona")) searchQuery.set("zona", query.get("zona"));
    searchHref = `search.html${searchQuery.toString() ? `?${searchQuery}` : ""}`;
  } else if (isRooms) {
    const searchQuery = new URLSearchParams();
    if (query.has("ubicacion")) searchQuery.set("ubicacion", query.get("ubicacion"));
    searchHref = `search.html${searchQuery.toString() ? `?${searchQuery}` : ""}`;
  } else {
    searchHref = "home.html#rooms-heading";
  }

  let messagesHref = section === "roomies" ? "messages.html" : "../roomies/messages.html";
  if (isRoomies) {
    const messageQuery = new URLSearchParams();
    if (query.has("id")) messageQuery.set("id", query.get("id"));
    if (query.has("zona")) messageQuery.set("zona", query.get("zona"));
    if (messageQuery.toString()) messagesHref += `?${messageQuery}`;
  }
  const profileHref = section === "account" ? "profile.html" : "../account/profile.html";
  const publishHref = section === "account" ? "publish-room.html" : "../account/publish-room.html";

  let nav = document.querySelector(".mobile-bottom-nav");
  if (!nav) {
    nav = document.createElement("nav");
    nav.className = "mobile-bottom-nav";
    nav.setAttribute("aria-label", "Navegación móvil");
    document.body.append(nav);
  }

  const links = [
    { label: "Inicio", href: homeHref, icon: "Inicio.svg", active: isHome },
    { label: "Buscar", href: searchHref, icon: "buscar.svg", active: (isRoomies || isRooms) && !isMessages },
    { label: "Publicar", href: publishHref, icon: "publicar.svg", active: isPublish },
    { label: "Mensajes", href: messagesHref, icon: "mensajes.svg", active: isMessages },
    { label: "Perfil", href: profileHref, icon: "perfil.svg", active: isProfile }
  ];
  nav.setAttribute("aria-label", "Navegación móvil");
  nav.innerHTML = links.map(({ label, href, icon, active }) =>
    `<a href="${href}"${active ? ' aria-current="page"' : ""} aria-label="${label}"><img src="../../img/icons/${icon}" alt=""></a>`
  ).join("");
})();
