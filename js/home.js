// Interacciones del inicio para usuarios autenticados.
const homeSearchForm = document.querySelector(".search-panel__form");

if (homeSearchForm) {
    const locationInput = homeSearchForm.querySelector("#ubicacion");
    const searchTypeButtons = Array.from(
        document.querySelectorAll("[data-search-type]")
    );
    const popularLocations = document.querySelectorAll(
        "[data-search-location]"
    );

    const searchDestinations = {
        rooms: {
            path: "../rooms/search.html",
            parameter: "ubicacion"
        },
        roomies: {
            path: "../roomies/search.html",
            parameter: "zona"
        }
    };

    let selectedSearchType = "rooms";

    const selectSearchType = (type) => {
        if (!searchDestinations[type]) return;

        selectedSearchType = type;

        searchTypeButtons.forEach((button) => {
            const isSelected = button.dataset.searchType === type;

            button.classList.toggle("btn--primary", isSelected);
            button.classList.toggle("btn--outline", !isSelected);
            button.setAttribute("aria-pressed", String(isSelected));
        });
    };

    searchTypeButtons.forEach((button) => {
        button.addEventListener("click", () => {
            selectSearchType(button.dataset.searchType);
        });
    });

    popularLocations.forEach((locationLink) => {
        locationLink.addEventListener("click", () => {
            locationInput.value = locationLink.dataset.searchLocation;
            locationInput.focus();
        });
    });

    homeSearchForm.addEventListener("submit", (event) => {
        event.preventDefault();

        const location = locationInput.value.trim();

        if (!location) {
            locationInput.value = "";
            homeSearchForm.reportValidity();
            return;
        }

        const destination = searchDestinations[selectedSearchType];
        const searchUrl = new URL(destination.path, window.location.href);
        searchUrl.searchParams.set(destination.parameter, location);

        window.location.href = searchUrl.href;
    });
}

const homeRoomsContainer = document.querySelector(".home-discovery__cards--rooms");
const homeRooms = window.SHAREROOM_ROOMS || [];
if (homeRoomsContainer && homeRooms.length) {
    const userRooms = homeRooms
        .filter((room) => String(room.id).startsWith("publication-"))
        .slice()
        .reverse()
        .slice(0, 3);

    if (userRooms.length) {
        const demoCards = Array.from(homeRoomsContainer.children)
            .slice(0, Math.max(0, 3 - userRooms.length));
        const cards = userRooms.map((room) => {
            const article = document.createElement("article");
            article.className = "card room-card";

            const link = document.createElement("a");
            link.href = `../rooms/detail.html?id=${encodeURIComponent(room.id)}`;

            const media = document.createElement("div");
            media.className = "card__media card__media--room";

            const image = document.createElement("img");
            const photo = room.image || "habitacion-01.png";
            image.src = photo.startsWith("data:image/")
                ? photo
                : `../../img/rooms/${photo}`;
            image.alt = room.title;
            media.append(image);

            const info = document.createElement("div");
            info.className = "card__info";
            const title = document.createElement("h3");
            title.textContent = room.title;
            const place = document.createElement("p");
            place.textContent = `${room.district} · S/ ${Number(room.price).toLocaleString("en-US")} / mes`;
            info.append(title, place);

            link.append(media, info);
            article.append(link);
            return article;
        });

        homeRoomsContainer.replaceChildren(...cards, ...demoCards);
    }
}
