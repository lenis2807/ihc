/* Historial local de conversaciones de roomies. */
(() => {
  const key = "shareroom-roomie-conversations-v1";
  const profiles = window.SHAREROOM_ROOMIES || [];
  let memory = null;

  const seed = () => Object.fromEntries(profiles.map((person, profileIndex) => [person.id,
    (person.initialMessages || []).map((message, index, messages) => ({
      sender: message.sender,
      text: message.text,
      sentAt: new Date(Date.now() - profileIndex * 86400000 - (messages.length - index) * 3600000).toISOString()
    }))
  ]));

  const read = () => {
    if (memory) return memory;
    try {
      const saved = JSON.parse(localStorage.getItem(key) || "null");
      memory = saved && typeof saved === "object" ? saved : seed();
    } catch {
      memory = seed();
    }
    profiles.forEach((person) => {
      if (!Array.isArray(memory[person.id])) memory[person.id] = seed()[person.id] || [];
    });
    persist();
    return memory;
  };

  const persist = () => {
    try { localStorage.setItem(key, JSON.stringify(memory)); } catch { /* Mantener la sesión en memoria si el navegador bloquea el almacenamiento. */ }
  };

  const store = {
    getAll() {
      const conversations = read();
      return profiles.map((person) => ({ person, messages: conversations[person.id] || [] }))
        .sort((a, b) => (b.messages.at(-1)?.sentAt || "").localeCompare(a.messages.at(-1)?.sentAt || ""));
    },
    getMessages(id) { return [...(read()[String(id)] || [])]; },
    append(id, text) {
      const personId = String(id);
      if (!profiles.some((person) => person.id === personId) || !String(text).trim()) return false;
      const conversations = read();
      conversations[personId] ||= [];
      conversations[personId].push({ sender: "me", text: String(text).trim(), sentAt: new Date().toISOString() });
      persist();
      window.dispatchEvent(new CustomEvent("shareroom:roomie-message", { detail: { id: personId } }));
      return true;
    }
  };
  window.SHAREROOM_MESSAGE_STORE = store;
})();
