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
