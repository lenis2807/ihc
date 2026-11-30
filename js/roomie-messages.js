(() => {
  const profiles = window.SHAREROOM_ROOMIES || [];
  const store = window.SHAREROOM_MESSAGE_STORE;
  const params = new URLSearchParams(window.location.search);
  const list = document.querySelector("[data-message-list]");
  const chat = document.querySelector("[data-chat]");
  const empty = document.querySelector("[data-message-empty]");
  const conversationList = document.querySelector("[data-conversation-list]");
  const form = document.querySelector("[data-message-form]");
  const textarea = document.querySelector("[data-message-input]");
  if (!store || !list || !chat || !conversationList) return;

  let selectedId = profiles.some((person) => person.id === params.get("id"))
    ? params.get("id")
    : "";
  const zone = params.get("zona");
  document.querySelectorAll("[data-search-link]").forEach((searchLink) => {
    if (zone) searchLink.href = `search.html?zona=${encodeURIComponent(zone)}`;
  });
  const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
  const time = (value) => new Intl.DateTimeFormat("es-PE", { hour: "2-digit", minute: "2-digit" }).format(new Date(value));
  const personUrl = (person) => {
    const query = new URLSearchParams({ id: person.id });
    if (zone) query.set("zona", zone);
    return `detail.html?${query.toString()}`;
  };
  const syncUrl = (id) => {
    const url = new URL(window.location.href);
    if (id) url.searchParams.set("id", id);
    else url.searchParams.delete("id");
    window.history.replaceState({}, "", url);
  };

  const renderList = () => {
    const search = (document.querySelector("[data-conversation-search]")?.value || "").trim().toLocaleLowerCase("es");
    const items = store.getAll().filter(({ person }) => person.name.toLocaleLowerCase("es").includes(search));
    conversationList.innerHTML = items.map(({ person, messages }) => {
      const last = messages.at(-1);
      return `<button class="roomie-messages__conversation${person.id === selectedId ? " is-active" : ""}" type="button" data-select-id="${esc(person.id)}" aria-current="${person.id === selectedId ? "true" : "false"}">
        <img src="${esc(person.image)}" alt=""><span class="roomie-messages__conversation-copy"><strong>${esc(person.name)}</strong><small>${esc(last?.text || "Inicia la conversación")}</small></span><time>${last ? time(last.sentAt) : ""}</time>
      </button>`;
    }).join("");
    document.querySelector("[data-conversations-empty]").hidden = items.length !== 0;
  };

  const renderChat = () => {
    const person = profiles.find((item) => item.id === selectedId);
    if (!person) {
      chat.hidden = true;
      empty.hidden = false;
      document.querySelector("[data-roomie-sidebar]").hidden = true;
      document.querySelector(".roomie-messages").classList.remove("has-selection");
      return;
    }
    chat.hidden = false;
    empty.hidden = true;
    document.querySelector("[data-roomie-sidebar]").hidden = false;
    document.querySelector(".roomie-messages").classList.add("has-selection");
    chat.querySelector("[data-chat-name]").textContent = person.name;
    chat.querySelector("[data-chat-image]").src = person.image;
    chat.querySelector("[data-chat-image]").alt = `Foto de ${person.name}`;
    const activity = chat.querySelector("[data-chat-activity]");
    activity.textContent = person.activity || "";
    activity.hidden = !person.activity;
    const profileLink = chat.querySelector("[data-chat-profile]");
    profileLink.href = personUrl(person);
    const messages = store.getMessages(person.id);
    list.innerHTML = messages.map((message) => `<article class="roomie-messages__bubble roomie-messages__bubble--${message.sender === "me" ? "sent" : "received"}"><p>${esc(message.text).replace(/\n/g, "<br>")}</p><time>${time(message.sentAt)}</time></article>`).join("");
    list.scrollTop = list.scrollHeight;

    const side = document.querySelector("[data-roomie-sidebar]");
    side.querySelector("[data-side-name]").textContent = person.name;
    side.querySelector("[data-side-identity]").textContent = [person.age && `${person.age} años`, person.study, person.institution].filter(Boolean).join(" · ");
    side.querySelector("[data-side-image]").src = person.image;
    side.querySelector("[data-side-image]").alt = `Foto de ${person.name}`;
    side.querySelector("[data-side-locations]").textContent = (person.locations || []).join(" · ");
    side.querySelector("[data-side-profile]").href = personUrl(person);
  };

  const select = (id) => {
    selectedId = id;
    syncUrl(id);
    renderList();
    renderChat();
  };
  conversationList.addEventListener("click", (event) => {
    const button = event.target.closest("[data-select-id]");
    if (button) select(button.dataset.selectId);
  });
  document.querySelector("[data-conversation-search]")?.addEventListener("input", renderList);
  document.querySelector("[data-chat-back]")?.addEventListener("click", () => select(""));
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const value = textarea.value.trim();
    if (!selectedId || !value) return;
    store.append(selectedId, value);
    textarea.value = "";
    textarea.focus();
    renderList();
    renderChat();
  });
  textarea.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      form.requestSubmit();
    }
  });
  window.addEventListener("shareroom:roomie-message", renderList);
  window.addEventListener("popstate", () => {
    selectedId = new URLSearchParams(window.location.search).get("id") || "";
    renderList();
    renderChat();
  });
  renderList();
  renderChat();
})();
