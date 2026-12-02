// ==================================================
// THE ATTIRE EDIT — VERSION 3.0
// Full catalogue and live availability
// ==================================================

(() => {
    "use strict";

    const INSTAGRAM =
        "https://www.instagram.com/theattire.edit/";

    const CLEANING_DAYS = 1;

    // ==============================================
    // DRESS COLLECTION
    // ==============================================

    let dresses = [];

    const escapeHTML = value => String(value ?? "").replace(/[&<>"']/g, c => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[c]);

    const placeholder = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400"><rect width="300" height="400" fill="#e9e0d4"/><text x="150" y="200" text-anchor="middle" fill="#51483e" font-size="16">Photo coming soon</text></svg>');

    function imageURL(path) {
   function imageURL(path) {
    if (typeof path !== "string" || !path.trim()) {
        return null;
    }

    try {
        const url = new URL(path, location.href);

        const localImage =
            url.origin === location.origin &&
            ["http:", "https:"].includes(url.protocol);

        const storageImage =
            url.origin === "https://zrcpioweapkrppuofhjn.supabase.co" &&
            url.pathname.startsWith(
                "/storage/v1/object/public/dress-images/"
            );

        return localImage || storageImage
            ? url.href
            : null;

    } catch {
        return null;
    }
}
    async function loadCatalogue() {
        const client = window.supabase.createClient(
            "https://zrcpioweapkrppuofhjn.supabase.co",
            "sb_publishable_ES0a2l8Z9xws5pKa8oxtdA_Cx7M2Nzl",
            { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } }
        );
        const { data, error } = await client.from("dresses")
            .select("id,name,colour,size,price,image_path,images")
            .eq("active", true).order("id");
        if (error) throw error;
        dresses = data.map(row => {
            const images = [...new Set([row.image_path, ...(Array.isArray(row.images) ? row.images : [])].map(imageURL).filter(Boolean))];
            return { id: Number(row.id), name: row.name, colour: row.colour || "Unspecified", size: row.size, price: Number(row.price), images: images.length ? images : [placeholder] };
        });
    }

    // ==============================================
    // HELPERS
    // ==============================================

    function formatPrice(price) {
        return new Intl.NumberFormat("en-AU", {
            style: "currency",
            currency: "AUD",
            minimumFractionDigits: 0,
            maximumFractionDigits: 2
        }).format(price);
    }

    function today() {
        const parts = new Intl.DateTimeFormat("en-AU", {
            timeZone: "Australia/Melbourne",
            year: "numeric",
            month: "2-digit",
            day: "2-digit"
        }).formatToParts(new Date());

        const values = Object.fromEntries(
            parts.map(part => [part.type, part.value])
        );

        return `${values.year}-${values.month}-${values.day}`;
    }

    function dateString(date) {
        return [
            date.getFullYear(),
            String(date.getMonth() + 1).padStart(2, "0"),
            String(date.getDate()).padStart(2, "0")
        ].join("-");
    }

    function addDays(value, days) {
        const date = new Date(value + "T12:00:00");
        date.setDate(date.getDate() + days);
        return dateString(date);
    }

    function prettyDate(value) {
        if (!value) return "Select date";

        return new Date(value + "T12:00:00")
            .toLocaleDateString("en-AU", {
                day: "numeric",
                month: "long",
                year: "numeric"
            });
    }

    async function loadAvailability(id) {
        const rows = await getDressAvailability(id);

        if (!Array.isArray(rows)) {
            throw new Error("Invalid availability response");
        }

        return rows.map(row => ({
            start: row.unavailable_from,
            end: row.unavailable_until
        }));
    }

    // ==============================================
    // STYLING
    // ==============================================

    function installStyles() {
        const style = document.createElement("style");

        style.textContent = `
            .collection-toolbar {
                display: grid;
                grid-template-columns: 2fr 1fr 1fr 1fr;
                gap: 12px;
                margin: 30px 0 20px;
            }

            .collection-toolbar input,
            .collection-toolbar select {
                width: 100%;
                min-width: 0;
                padding: 14px;
                background: transparent;
                border: 1px solid #d4c9b9;
                color: #211d1b;
                font: inherit;
                font-size: 13px;
                border-radius: 0;
            }

            .collection-results {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 24px;
                font-size: 12px;
                color: #82786e;
            }

            .reset-filters {
                border: none;
                background: transparent;
                text-decoration: underline;
                color: #521c2b;
                cursor: pointer;
            }

            .product-image-button {
                display: block;
                width: 100%;
                height: 100%;
                padding: 0;
                border: none;
                background: transparent;
                cursor: pointer;
            }

            .product-image-button img {
                width: 100%;
                height: 100%;
                object-fit: cover;
            }

            .product-info h3 {
                min-height: 2.2em;
            }

            .product-button {
                display: block;
                width: 100%;
                padding: 14px;
                margin-top: 16px;
                border: 1px solid #75695c;
                background: transparent;
                color: #51483e;
                font: inherit;
                font-size: 11px;
                letter-spacing: 2px;
                cursor: pointer;
                transition: .2s;
            }

            .product-button:hover {
                background: #51483e;
                color: white;
            }

            .empty-collection {
                grid-column: 1 / -1;
                padding: 60px 20px;
                text-align: center;
            }

            .dress-dialog {
                width: min(1050px, 94vw);
                max-height: 92dvh;
                padding: 0;
                margin: auto;
                border: none;
                background: #f5f1e9;
                color: #211d1b;
                overflow-y: auto;
            }

            .dress-dialog::backdrop {
                background: rgba(25,20,20,.7);
                backdrop-filter: blur(5px);
            }

            .dress-modal {
                display: grid;
                grid-template-columns: 1fr 1fr;
                position: relative;
            }

            .modal-close {
                position: absolute;
                top: 14px;
                right: 14px;
                width: 38px;
                height: 38px;
                z-index: 20;
                border: 1px solid #d4c9b9;
                background: #fcfaf6;
                font-size: 25px;
                cursor: pointer;
            }

            .gallery {
                min-width: 0;
                background: #e9e0d4;
            }

            .gallery-main {
                position: relative;
                aspect-ratio: 3 / 4;
                overflow: hidden;
                touch-action: pan-y;
            }

            .gallery-main img {
                width: 100%;
                height: 100%;
                object-fit: contain;
            }

            .gallery-arrow {
                position: absolute;
                top: 50%;
                transform: translateY(-50%);
                width: 36px;
                height: 36px;
                background: #fcfaf6;
                border: none;
                font-size: 25px;
                cursor: pointer;
            }

            .gallery-prev {
                left: 12px;
            }

            .gallery-next {
                right: 12px;
            }

            .gallery-counter {
                position: absolute;
                bottom: 12px;
                right: 12px;
                background: #fcfaf6;
                padding: 7px 12px;
                font-size: 11px;
            }

            .gallery-thumbnails {
                display: flex;
                gap: 8px;
                padding: 12px;
                overflow-x: auto;
            }

            .gallery-thumbnail {
                flex: 0 0 65px;
                height: 85px;
                padding: 0;
                border: 1px solid transparent;
                opacity: .6;
                cursor: pointer;
                background: transparent;
            }

            .gallery-thumbnail.active {
                opacity: 1;
                border-color: #521c2b;
            }

            .gallery-thumbnail img {
                width: 100%;
                height: 100%;
                object-fit: cover;
            }

            .dress-modal-info {
                min-width: 0;
                padding: 55px 32px 32px;
            }

            .dress-modal-info h2 {
                font-family: "Cormorant Garamond", serif;
                font-size: clamp(30px, 4vw, 46px);
                line-height: 1.1;
                margin: 12px 0;
                font-weight: 400;
            }

            .modal-price {
                font-size: 23px;
                margin: 15px 0;
            }

            .detail-row {
                display: flex;
                justify-content: space-between;
                gap: 15px;
                padding: 12px 0;
                border-bottom: 1px solid #ded6ca;
                font-size: 13px;
            }

            .live-calendar {
                padding: 18px;
                margin: 24px 0;
                border: 1px solid #d4c9b9;
                background: #fcfaf6;
            }

            .calendar-heading {
                display: flex;
                align-items: center;
                justify-content: space-between;
                margin-bottom: 18px;
            }

            .calendar-heading h3 {
                margin: 0;
                font-family: "Cormorant Garamond", serif;
                font-size: 25px;
                font-weight: 500;
            }

            .calendar-arrow {
                width: 32px;
                height: 32px;
                background: transparent;
                border: 1px solid #d4c9b9;
                font-size: 20px;
                cursor: pointer;
            }

            .calendar-grid {
                display: grid;
                grid-template-columns: repeat(7, 1fr);
                gap: 4px;
            }

            .calendar-weekday {
                text-align: center;
                font-size: 11px;
                padding: 8px 0;
                color: #82786e;
            }

            .calendar-day {
                min-width: 0;
                aspect-ratio: 1;
                border: 1px solid #e2d9cd;
                background: transparent;
                color: #51483e;
                font: inherit;
                font-size: 12px;
                cursor: pointer;
                transition: .2s;
            }

            .calendar-day:not(:disabled):hover {
                background: #ded4c6;
            }

            .calendar-day.selected {
                background: #521c2b;
                border-color: #521c2b;
                color: white;
            }

            .calendar-day.in-range {
                background: #e8d5d9;
            }

            .calendar-day.booked {
                background: #521c2b;
                color: white;
                text-decoration: line-through;
                cursor: not-allowed;
            }

            .calendar-day.past {
                opacity: .25;
                cursor: not-allowed;
            }

            .calendar-day:disabled {
                cursor: not-allowed;
            }

            .calendar-legend {
                display: flex;
                flex-wrap: wrap;
                gap: 14px;
                margin-top: 16px;
                font-size: 10px;
            }

            .legend-item {
                display: flex;
                align-items: center;
                gap: 6px;
            }

            .legend-colour {
                width: 10px;
                height: 10px;
                border: 1px solid #d4c9b9;
            }

            .booking-fields {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 12px;
            }

            .date-label {
                display: block;
                font-size: 10px;
                letter-spacing: 1px;
                margin-bottom: 8px;
            }

            .event-date {
                width: 100%;
                min-width: 0;
                padding: 12px;
                border: 1px solid #d4c9b9;
                background: transparent;
                color: #51483e;
                font: inherit;
                font-size: 12px;
                box-sizing: border-box;
            }

            .booking-button {
                width: 100%;
                margin-top: 20px;
                cursor: pointer;
            }

            .booking-button:disabled {
                opacity: .45;
                cursor: not-allowed;
            }

            .booking-note {
                color: #82786e;
                font-size: 12px;
                line-height: 1.7;
                margin-top: 12px;
            }

            .booking-status {
                padding: 12px;
                margin-top: 15px;
                font-size: 12px;
                background: #eee5d9;
                line-height: 1.6;
            }

            .booking-status.error {
                color: #8a253a;
                background: #f2dfe3;
            }

            .booking-status.success {
                color: #365c39;
                background: #e3ede1;
            }

            .enquiry-message {
                width: 100%;
                min-height: 140px;
                padding: 12px;
                margin-top: 15px;
                border: 1px solid #d4c9b9;
                background: #fcfaf6;
                font: inherit;
                font-size: 12px;
                box-sizing: border-box;
            }

            @media(max-width: 750px) {
                .collection-toolbar {
                    grid-template-columns: 1fr 1fr;
                }

                .collection-toolbar input {
                    grid-column: 1 / -1;
                }

                .dress-modal {
                    grid-template-columns: 1fr;
                }

                .dress-modal-info {
                    padding: 28px 20px;
                }

                .dress-dialog {
                    width: 95vw;
                }

                .gallery-main {
                    max-height: 55vh;
                }

                .live-calendar {
                    padding: 12px;
                }
            }
        `;

        document.head.appendChild(style);
    }

    // ==============================================
    // INITIALISE WEBSITE
    // ==============================================

    async function initialiseWebsite() {
        const grid = document.getElementById("product-grid");

        if (!grid) {
            console.error("Product grid not found");
            return;
        }

        installStyles();
        grid.textContent = "Loading the collection...";
        try {
            await loadCatalogue();
        } catch (error) {
            console.error("Catalogue error:", error);
            grid.textContent = "Unable to load the collection. Please refresh to try again.";
            return;
        }

        // ==========================================
        // SEARCH AND FILTERS
        // ==========================================

        const toolbar = document.createElement("div");

        toolbar.className = "collection-toolbar";

        const sizes = [...new Set(dresses.map(d => d.size))];
        const colours = [...new Set(dresses.map(d => d.colour))]
            .sort();

        toolbar.innerHTML = `
            <input
                type="search"
                id="dress-search"
                placeholder="Search the collection..."
                aria-label="Search dresses"
            >

            <select id="size-filter" aria-label="Filter by size">
                <option value="">All sizes</option>
                ${sizes.map(size =>
                    `<option value="${escapeHTML(size)}">${escapeHTML(size)}</option>`
                ).join("")}
            </select>

            <select id="colour-filter" aria-label="Filter by colour">
                <option value="">All colours</option>
                ${colours.map(colour =>
                    `<option value="${escapeHTML(colour)}">${escapeHTML(colour)}</option>`
                ).join("")}
            </select>

            <select id="sort-filter" aria-label="Sort dresses">
                <option value="default">Featured</option>
                <option value="low">Price: Low to high</option>
                <option value="high">Price: High to low</option>
                <option value="name">Name: A–Z</option>
            </select>
        `;

        grid.before(toolbar);

        const results = document.createElement("div");

        results.className = "collection-results";

        results.innerHTML = `
            <span id="result-count"></span>
            <button type="button" class="reset-filters">
                Clear filters
            </button>
        `;

        grid.before(results);

        const search = toolbar.querySelector("#dress-search");
        const sizeFilter = toolbar.querySelector("#size-filter");
        const colourFilter = toolbar.querySelector("#colour-filter");
        const sortFilter = toolbar.querySelector("#sort-filter");

        // ==========================================
        // DISPLAY DRESSES
        // ==========================================

        function renderDresses() {
            const query = search.value.toLowerCase().trim();

            let filtered = dresses.filter(dress => {
                const matchesSearch =
                    `${dress.name} ${dress.colour} ${dress.size}`
                        .toLowerCase()
                        .includes(query);

                const matchesSize =
                    !sizeFilter.value ||
                    dress.size === sizeFilter.value;

                const matchesColour =
                    !colourFilter.value ||
                    dress.colour === colourFilter.value;

                return matchesSearch &&
                    matchesSize &&
                    matchesColour;
            });

            if (sortFilter.value === "low") {
                filtered.sort((a, b) => a.price - b.price);
            }

            if (sortFilter.value === "high") {
                filtered.sort((a, b) => b.price - a.price);
            }

            if (sortFilter.value === "name") {
                filtered.sort((a, b) =>
                    a.name.localeCompare(b.name)
                );
            }

            results.querySelector("#result-count").textContent =
                `${filtered.length} pieces`;

            if (!filtered.length) {
                grid.innerHTML = `
                    <div class="empty-collection">
                        <h3>No pieces found</h3>
                        <p>Try changing your filters.</p>
                    </div>
                `;

                return;
            }

            grid.innerHTML = filtered.map(dress => `
                <article class="product-card">

                    <div class="product-image">
                        <button
                            type="button"
                            class="product-image-button"
                            data-dress="${dress.id}"
                            aria-label="View ${escapeHTML(dress.name)}"
                        >
                            <img
                                src="${escapeHTML(dress.images[0])}"
                                alt="${escapeHTML(dress.name)}"
                                loading="lazy"
                            >
                        </button>
                    </div>

                    <div class="product-info">

                        <p class="product-brand">
                            THE ATTIRE EDIT
                        </p>

                        <h3>${escapeHTML(dress.name)}</h3>

                        <p class="product-size">
                            ${escapeHTML(dress.colour)} · Size ${escapeHTML(dress.size)}
                        </p>

                        <p class="product-price">
                            ${formatPrice(dress.price)} AUD / Hire
                        </p>

                        <button
                            type="button"
                            class="product-button"
                            data-dress="${dress.id}"
                        >
                            VIEW DRESS
                        </button>

                    </div>

                </article>
            `).join("");
        }

        search.addEventListener("input", renderDresses);
        sizeFilter.addEventListener("change", renderDresses);
        colourFilter.addEventListener("change", renderDresses);
        sortFilter.addEventListener("change", renderDresses);

        results.querySelector(".reset-filters")
            .addEventListener("click", () => {
                search.value = "";
                sizeFilter.value = "";
                colourFilter.value = "";
                sortFilter.value = "default";

                renderDresses();
            });

        grid.addEventListener("click", event => {
            const button = event.target.closest("[data-dress]");

            if (!button) return;

            const dress = dresses.find(
                item => item.id === Number(button.dataset.dress)
            );

            if (dress) openDress(dress);
        });

        // ==========================================
        // DRESS MODAL
        // ==========================================

        const dialog = document.createElement("dialog");

        dialog.className = "dress-dialog";

        document.body.appendChild(dialog);

        let activeSession = 0;

        dialog.addEventListener("close", () => {
            activeSession++;
            document.body.style.overflow = "";
        });

        dialog.addEventListener("click", event => {
            if (event.target === dialog) {
                dialog.close();
            }
        });

        function openDress(dress) {
            const session = ++activeSession;

            let imageIndex = 0;
            let blockedRanges = [];
            let availabilityReady = false;
            let submitting = false;

            let startDate = "";
            let endDate = "";

            const current = new Date(today() + "T12:00:00");

            let calendarMonth = new Date(
                current.getFullYear(),
                current.getMonth(),
                1
            );

            dialog.innerHTML = `
                <div class="dress-modal">

                    <button
                        type="button"
                        class="modal-close"
                        aria-label="Close dress"
                    >×</button>

                    <div class="gallery">

                        <div class="gallery-main">

                            <img
                                id="main-dress-image"
                                src="${escapeHTML(dress.images[0])}"
                                alt="${escapeHTML(dress.name)}"
                            >

                            <button
                                type="button"
                                class="gallery-arrow gallery-prev"
                                aria-label="Previous photo"
                            >‹</button>

                            <button
                                type="button"
                                class="gallery-arrow gallery-next"
                                aria-label="Next photo"
                            >›</button>

                            <span class="gallery-counter"></span>

                        </div>

                        <div class="gallery-thumbnails">

                            ${dress.images.map((image, i) => `
                                <button
                                    type="button"
                                    class="gallery-thumbnail ${i === 0 ? "active" : ""}"
                                    data-image="${i}"
                                    aria-label="View photo ${i + 1}"
                                >
                                    <img src="${escapeHTML(image)}" alt="${escapeHTML(dress.name)} photo ${i + 1}">
                                </button>
                            `).join("")}

                        </div>

                    </div>

                    <div class="dress-modal-info">

                        <p class="eyebrow">THE ATTIRE EDIT</p>

                        <h2>${escapeHTML(dress.name)}</h2>

                        <p class="modal-price">
                            ${formatPrice(dress.price)} AUD / Hire
                        </p>

                        <div class="dress-details">

                            <div class="detail-row">
                                <span>Colour</span>
                                <span>${escapeHTML(dress.colour)}</span>
                            </div>

                            <div class="detail-row">
                                <span>Size</span>
                                <span>${escapeHTML(dress.size)}</span>
                            </div>

                            <div class="detail-row">
                                <span>Availability</span>
                                <span id="live-availability">
                                    Checking...
                                </span>
                            </div>

                        </div>

                        <div class="live-calendar">

                            <div class="calendar-heading">

                                <button
                                    type="button"
                                    class="calendar-arrow"
                                    id="previous-month"
                                    aria-label="Previous month"
                                >‹</button>

                                <h3 id="calendar-title"></h3>

                                <button
                                    type="button"
                                    class="calendar-arrow"
                                    id="next-month"
                                    aria-label="Next month"
                                >›</button>

                            </div>

                            <div
                                class="calendar-grid"
                                id="calendar-grid"
                            ></div>

                            <div class="calendar-legend">

                                <span class="legend-item">
                                    <span class="legend-colour"></span>
                                    Available
                                </span>

                                <span class="legend-item">
                                    <span
                                        class="legend-colour"
                                        style="background:#521c2b"
                                    ></span>
                                    Unavailable
                                </span>

                                <span class="legend-item">
                                    <span
                                        class="legend-colour"
                                        style="background:#e8d5d9"
                                    ></span>
                                    Selected period
                                </span>

                            </div>

                            <p class="booking-note">
                                Select your collection date,
                                then your return date.
                            </p>

                        </div>

                        <div class="booking-fields">

                            <div>
                                <label
                                    class="date-label"
                                    for="event-date"
                                >
                                    COLLECTION DATE
                                </label>

                                <input
                                    type="date"
                                    id="event-date"
                                    class="event-date"
                                    min="${today()}"
                                    disabled
                                >
                            </div>

                            <div>
                                <label
                                    class="date-label"
                                    for="return-date"
                                >
                                    RETURN DATE
                                </label>

                                <input
                                    type="date"
                                    id="return-date"
                                    class="event-date"
                                    min="${today()}"
                                    disabled
                                >
                            </div>

                        </div>

                        <div
                            id="booking-status"
                            class="booking-status"
                            role="status"
                        >
                            Loading live availability...
                        </div>

                        <button
                            type="button"
                            class="primary-button booking-button"
                            id="booking-button"
                            disabled
                        >
                            REQUEST TO BOOK
                        </button>

                        <p class="booking-note">
                            Your booking is subject to confirmation.
                            One cleaning day is included after return.
                            Sending an enquiry does not reserve the dress.
                        </p>

                        <div id="enquiry-container"></div>

                    </div>

                </div>
            `;

            if (!dialog.open) dialog.showModal();

            dialog.scrollTop = 0;

            document.body.style.overflow = "hidden";

            const calendarGrid =
                dialog.querySelector("#calendar-grid");

            const calendarTitle =
                dialog.querySelector("#calendar-title");

            const startInput =
                dialog.querySelector("#event-date");

            const endInput =
                dialog.querySelector("#return-date");

            const bookingButton =
                dialog.querySelector("#booking-button");

            const bookingStatus =
                dialog.querySelector("#booking-status");

            const liveStatus =
                dialog.querySelector("#live-availability");

            const enquiryContainer =
                dialog.querySelector("#enquiry-container");

            // ======================================
            // PHOTO GALLERY
            // ======================================

            function updateGallery(index) {
                imageIndex =
                    (index + dress.images.length) %
                    dress.images.length;

                dialog.querySelector("#main-dress-image").src =
                    dress.images[imageIndex];

                dialog.querySelector(".gallery-counter").textContent =
                    `${imageIndex + 1} / ${dress.images.length}`;

                dialog.querySelectorAll(".gallery-thumbnail")
                    .forEach((thumbnail, i) => {
                        thumbnail.classList.toggle(
                            "active",
                            i === imageIndex
                        );
                    });
            }

            dialog.querySelector(".gallery-prev")
                .addEventListener("click", () => {
                    updateGallery(imageIndex - 1);
                });

            dialog.querySelector(".gallery-next")
                .addEventListener("click", () => {
                    updateGallery(imageIndex + 1);
                });

            dialog.querySelectorAll("[data-image]")
                .forEach(button => {
                    button.addEventListener("click", () => {
                        updateGallery(Number(button.dataset.image));
                    });
                });

            let touchStart = 0;

            const gallery = dialog.querySelector(".gallery-main");

            gallery.addEventListener("touchstart", event => {
                touchStart = event.changedTouches[0].clientX;
            }, { passive: true });

            gallery.addEventListener("touchend", event => {
                const distance =
                    event.changedTouches[0].clientX - touchStart;

                if (Math.abs(distance) > 50) {
                    updateGallery(
                        imageIndex + (distance < 0 ? 1 : -1)
                    );
                }
            }, { passive: true });

            dialog.querySelector(".modal-close")
                .addEventListener("click", () => {
                    dialog.close();
                });

            updateGallery(0);

            // ======================================
            // LIVE AVAILABILITY
            // ======================================

            function isBlocked(date) {
                return blockedRanges.some(range =>
                    date >= range.start &&
                    date <= range.end
                );
            }

            function overlapsBooking(start, end) {
                const cleaningEnd = addDays(end, CLEANING_DAYS);

                return blockedRanges.some(range =>
                    start <= range.end &&
                    cleaningEnd >= range.start
                );
            }

            function setStatus(message, type = "") {
                bookingStatus.textContent = message;

                bookingStatus.className =
                    `booking-status ${type}`;
            }

            function validateSelection() {
                bookingButton.disabled = true;

                if (!availabilityReady) {
                    return false;
                }

                if (!startDate || !endDate) {
                    setStatus(
                        "Please select your collection and return dates."
                    );

                    return false;
                }

                if (startDate < today()) {
                    setStatus(
                        "Please select a future or current date.",
                        "error"
                    );

                    return false;
                }

                if (endDate < startDate) {
                    setStatus(
                        "Return date cannot be before collection.",
                        "error"
                    );

                    return false;
                }

                if (overlapsBooking(startDate, endDate)) {
                    setStatus(
                        "These dates overlap an existing booking or cleaning period. Please choose different dates.",
                        "error"
                    );

                    return false;
                }

                setStatus(
                    "Your selected dates are currently available.",
                    "success"
                );

                bookingButton.disabled = submitting;

                return true;
            }

            // ======================================
            // RENDER CALENDAR
            // ======================================

            function renderCalendar() {
                const year = calendarMonth.getFullYear();
                const month = calendarMonth.getMonth();

                calendarTitle.textContent =
                    calendarMonth.toLocaleDateString("en-AU", {
                        month: "long",
                        year: "numeric"
                    });

                calendarGrid.innerHTML = "";

                const weekdays = [
                    "Mon", "Tue", "Wed", "Thu",
                    "Fri", "Sat", "Sun"
                ];

                weekdays.forEach(day => {
                    const label = document.createElement("span");

                    label.className = "calendar-weekday";
                    label.textContent = day;

                    calendarGrid.appendChild(label);
                });

                const firstDay =
                    (new Date(year, month, 1).getDay() + 6) % 7;

                const totalDays =
                    new Date(year, month + 1, 0).getDate();

                for (let i = 0; i < firstDay; i++) {
                    calendarGrid.appendChild(
                        document.createElement("span")
                    );
                }

                for (let day = 1; day <= totalDays; day++) {
                    const value = dateString(
                        new Date(year, month, day)
                    );

                    const button = document.createElement("button");

                    button.type = "button";
                    button.className = "calendar-day";
                    button.textContent = day;
                    button.dataset.date = value;

                    button.setAttribute(
                        "aria-label",
                        prettyDate(value)
                    );

                    if (!availabilityReady || submitting) {
                        button.disabled = true;
                    }

                    if (value < today()) {
                        button.classList.add("past");
                        button.disabled = true;
                    }

                    if (isBlocked(value)) {
                        button.classList.add("booked");
                        button.disabled = true;
                        button.title = "Unavailable";
                    }

                    if (
                        startDate &&
                        endDate &&
                        value > startDate &&
                        value < endDate
                    ) {
                        button.classList.add("in-range");
                    }

                    if (value === startDate || value === endDate) {
                        button.classList.add("selected");
                    }

                    button.addEventListener("click", () => {
                        selectDate(value);
                    });

                    calendarGrid.appendChild(button);
                }

                const firstCurrentMonth = new Date(
                    current.getFullYear(),
                    current.getMonth(),
                    1
                );

                dialog.querySelector("#previous-month").disabled =
                    calendarMonth <= firstCurrentMonth;
            }

            // ======================================
            // DATE SELECTION
            // ======================================

            function selectDate(value) {
                if (
                    !availabilityReady ||
                    submitting ||
                    value < today() ||
                    isBlocked(value)
                ) {
                    return;
                }

                enquiryContainer.innerHTML = "";

                if (!startDate || endDate || value < startDate) {
                    startDate = value;
                    endDate = "";
                } else {
                    endDate = value;
                }

                syncDates();
            }

            function syncDates() {
                startInput.value = startDate;
                endInput.value = endDate;
                endInput.min = startDate || today();

                renderCalendar();
                validateSelection();
            }

            startInput.addEventListener("change", () => {
                startDate = startInput.value;

                if (endDate && endDate < startDate) {
                    endDate = "";
                }

                enquiryContainer.innerHTML = "";

                if (startDate) {
                    const date =
                        new Date(startDate + "T12:00:00");

                    calendarMonth = new Date(
                        date.getFullYear(),
                        date.getMonth(),
                        1
                    );
                }

                syncDates();
            });

            endInput.addEventListener("change", () => {
                endDate = endInput.value;

                enquiryContainer.innerHTML = "";

                syncDates();
            });

            dialog.querySelector("#previous-month")
                .addEventListener("click", () => {
                    calendarMonth = new Date(
                        calendarMonth.getFullYear(),
                        calendarMonth.getMonth() - 1,
                        1
                    );

                    renderCalendar();
                });

            dialog.querySelector("#next-month")
                .addEventListener("click", () => {
                    calendarMonth = new Date(
                        calendarMonth.getFullYear(),
                        calendarMonth.getMonth() + 1,
                        1
                    );

                    renderCalendar();
                });

            // ======================================
            // FETCH BOOKINGS FROM SUPABASE
            // ======================================

            async function refreshAvailability() {
                availabilityReady = false;

                startInput.disabled = true;
                endInput.disabled = true;
                bookingButton.disabled = true;

                liveStatus.textContent = "Checking...";

                renderCalendar();

                try {
                    const ranges =
                        await loadAvailability(dress.id);

                    if (session !== activeSession) return false;

                    blockedRanges = ranges;

                    availabilityReady = true;

                    startInput.disabled = submitting;
                    endInput.disabled = submitting;

                    liveStatus.textContent = "Live calendar";

                    renderCalendar();
                    validateSelection();

                    return true;

                } catch (error) {
                    if (session !== activeSession) return false;

                    availabilityReady = false;

                    liveStatus.textContent = "Unable to check";

                    setStatus(
                        "Availability could not be loaded. Please refresh the page and try again.",
                        "error"
                    );

                    console.error(
                        "Availability error:",
                        error
                    );

                    renderCalendar();

                    return false;
                }
            }

            // ======================================
            // BOOKING ENQUIRY
            // ======================================

            bookingButton.addEventListener("click", async () => {
                if (submitting || !validateSelection()) {
                    return;
                }

                submitting = true;

                bookingButton.disabled = true;
                bookingButton.textContent = "CHECKING DATES...";

                enquiryContainer.innerHTML = "";

                try {
                    const loaded = await refreshAvailability();

                    if (session !== activeSession) return;

                    if (!loaded || !validateSelection()) {
                        return;
                    }

                    const message = [
                        "Hi The Attire Edit!",
                        "",
                        "I would like to enquire about hiring:",
                        "",
                        `Dress: ${dress.name}`,
                        `Colour: ${dress.colour}`,
                        `Size: ${dress.size}`,
                        `Hire price: ${formatPrice(dress.price)} AUD`,
                        "",
                        `Collection: ${prettyDate(startDate)}`,
                        `Return: ${prettyDate(endDate)}`,
                        "",
                        "Could you please confirm my booking?"
                    ].join("\n");

                    enquiryContainer.innerHTML = `
                        <p class="booking-note">
                            Copy your enquiry and send it to us
                            on Instagram to request confirmation.
                        </p>

                        <textarea
                            class="enquiry-message"
                            readonly
                            aria-label="Booking enquiry"
                        ></textarea>

                        <button
                            type="button"
                            class="product-button"
                            id="copy-enquiry"
                        >
                            COPY ENQUIRY
                        </button>

                        <a
                            href="${INSTAGRAM}"
                            target="_blank"
                            rel="noopener noreferrer"
                            class="primary-button booking-button"
                        >
                            OPEN INSTAGRAM
                        </a>
                    `;

                    enquiryContainer.querySelector("textarea")
                        .value = message;

                    const copyButton =
                        enquiryContainer.querySelector("#copy-enquiry");

                    copyButton.addEventListener("click", async () => {
                        try {
                            await navigator.clipboard.writeText(
                                message
                            );

                            copyButton.textContent = "COPIED";

                        } catch {
                            const textarea =
                                enquiryContainer.querySelector("textarea");

                            textarea.focus();
                            textarea.select();

                            copyButton.textContent =
                                "SELECTED — COPY TEXT";
                        }
                    });

                    setStatus(
                        "Dates are currently available. Send your enquiry to request confirmation. No reservation has been created.",
                        "success"
                    );

                } finally {
                    if (session === activeSession) {
                        submitting = false;

                        bookingButton.textContent =
                            "REQUEST TO BOOK";

                        startInput.disabled = !availabilityReady;
                        endInput.disabled = !availabilityReady;

                        bookingButton.disabled =
                            !availabilityReady ||
                            !startDate ||
                            !endDate ||
                            startDate < today() ||
                            endDate < startDate ||
                            overlapsBooking(startDate, endDate);

                        renderCalendar();
                    }
                }
            });

            renderCalendar();
            refreshAvailability();
        }

        // ==========================================
        // MOBILE NAVIGATION
        // ==========================================

        const menuToggle =
            document.querySelector(".menu-toggle");

        const navigation =
            document.querySelector(".navigation");

        if (menuToggle && navigation) {
            menuToggle.addEventListener("click", () => {
                const expanded =
                    menuToggle.getAttribute("aria-expanded") === "true";

                menuToggle.setAttribute(
                    "aria-expanded",
                    String(!expanded)
                );

                navigation.classList.toggle("active", !expanded);
                navigation.classList.toggle("open", !expanded);
                menuToggle.classList.toggle("active", !expanded);
            });

            navigation.querySelectorAll("a")
                .forEach(link => {
                    link.addEventListener("click", () => {
                        navigation.classList.remove("active", "open");

                        menuToggle.classList.remove("active");

                        menuToggle.setAttribute(
                            "aria-expanded",
                            "false"
                        );
                    });
                });
        }

        // ==========================================
        // SMOOTH SCROLLING
        // ==========================================

        document.querySelectorAll('a[href^="#"]')
            .forEach(link => {
                link.addEventListener("click", event => {
                    const id = link.getAttribute("href").slice(1);

                    const target = document.getElementById(id);

                    if (!target) return;

                    event.preventDefault();

                    target.scrollIntoView({
                        behavior: "smooth",
                        block: "start"
                    });
                });
            });

        // ==========================================
        // START WEBSITE
        // ==========================================

        renderDresses();

        console.log("THE ATTIRE EDIT — Version 3.0");
        console.log(`${dresses.length} dresses successfully loaded.`);
        console.log("Live availability calendar enabled.");
    }

    if (document.readyState === "loading") {
        document.addEventListener(
            "DOMContentLoaded",
            initialiseWebsite
        );
    } else {
        initialiseWebsite();
    }

})();
