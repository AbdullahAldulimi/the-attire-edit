
// ==================================================
// THE ATTIRE EDIT
// The Edit for Every Occasion
// Version 2.0
// ==================================================

const INSTAGRAM = "https://www.instagram.com/theattire.edit/";
const IMAGE_PATH = "assets/images/";

// ==================================================
// VERIFIED DRESS COLLECTION
// ==================================================

const dresses = [
    {
        id: 1,
        name: "Agnetha Maxi",
        colour: "Leopard",
        size: "XS",
        price: 70,
        file: "agnetha-maxi",
        photos: 3
    },
    {
        id: 2,
        name: "Ella Maxi",
        colour: "Olive Green",
        size: "XS",
        price: 110,
        file: "lia-maxi",
        photos: 4
    },
    {
        id: 3,
        name: "Gia Maxi",
        colour: "Cherry Lacquer",
        size: "S",
        price: 80,
        file: "gia-maxi",
        photos: 3
    },
    {
        id: 4,
        name: "Veneda Maxi",
        colour: "Cherry Lacquer",
        size: "XS",
        price: 65,
        file: "burgundy-halter-maxi",
        photos: 3
    },
    {
        id: 5,
        name: "Junipia Maxi",
        colour: "Chocolate",
        size: "S",
        price: 60,
        file: "junipia-maxi",
        photos: 3
    },
    {
        id: 6,
        name: "Tamara Maxi",
        colour: "Burgundy",
        size: "S",
        price: 115,
        file: "red-patterned-corset-maxi",
        photos: 3
    },
    {
        id: 7,
        name: "The Cinched Lace Corset Maxi",
        colour: "Yellow",
        size: "6",
        price: 50,
        file: "yellow-corset-maxi",
        photos: 3
    },
    {
        id: 8,
        name: "Sandra Corset Maxi",
        colour: "Leopard",
        size: "6",
        price: 50,
        file: "leopard-corset-maxi",
        photos: 3
    },
    {
        id: 9,
        name: "Sandra Corset Plunge Mini",
        colour: "Brown",
        size: "8",
        price: 40,
        file: "sandra-plunge-mini",
        photos: 3
    },
    {
        id: 10,
        name: "Sandra Corset Mini",
        colour: "Brown",
        size: "10",
        price: 40,
        file: "sandra-mini",
        photos: 3
    },
    {
        id: 11,
        name: "Delilah Maxi",
        colour: "Blush",
        size: "M",
        price: 50,
        file: "delilah-maxi",
        photos: 4
    },
    {
        id: 12,
        name: "Jovanna Mini",
        colour: "Plum Brown",
        size: "S",
        price: 40,
        file: "asymmetric-mini",
        photos: 3
    },
    {
        id: 13,
        name: "Oxa Eliana Corset",
        brand: "Oxa",
        colour: "White",
        size: "XS–S",
        price: 450,
        file: "eliana-corset",
        photos: 3
    },
    {
        id: 14,
        name: "Oxa Elle Corset",
        brand: "Oxa",
        colour: "Blue",
        size: "XS–S",
        price: 320,
        file: "ele-corset",
        photos: 3
    },
    {
        id: 15,
        name: "Sana The Label Rosalie",
        brand: "Sana The Label",
        colour: "Burgundy",
        size: "S–M",
        price: 95,
        file: "rosalie",
        photos: 3
    },
    {
        id: 16,
        name: "Off Shoulder Diamanté Maxi",
        colour: "Grey",
        size: "XXS–XS",
        price: 85,
        file: "diamante-maxi",
        photos: 3
    },
    {
        id: 17,
        name: "Kody Satin Lace Asymmetrical Maxi",
        colour: "Green",
        size: "6",
        price: 63,
        file: "green-asymmetric-maxi",
        photos: 3
    },
    {
        id: 18,
        name: "Strapless Bodice Maxi",
        colour: "Red",
        size: "6",
        price: 70,
        file: "red-strapless-maxi",
        photos: 3
    },
    {
        id: 19,
        name: "Camilla Waistband Sisi Society Maxi",
        brand: "Camilla",
        colour: "Multicolour",
        size: "XXS",
        price: 250,
        file: "camilla-maxi",
        photos: 5
    },
    {
        id: 20,
        name: "Rosii Maxi",
        colour: "Cream",
        size: "XL",
        price: 50,
        file: "rosi-maxi",
        photos: 3
    }
].map(dress => ({
    ...dress,
    image: `${IMAGE_PATH}${dress.file}.jpg`,
    images: Array.from(
        { length: dress.photos },
        (_, i) =>
            `${IMAGE_PATH}${dress.file}${i === 0 ? "" : `-${i + 1}`}.jpg`
    )
}));

// ==================================================
// HELPERS
// ==================================================

function formatPrice(price) {
    return new Intl.NumberFormat("en-AU", {
        style: "currency",
        currency: "AUD",
        maximumFractionDigits: 0
    }).format(price);
}

function localDate() {
    const date = new Date();

    return [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, "0"),
        String(date.getDate()).padStart(2, "0")
    ].join("-");
}

// ==================================================
// INITIALISE WEBSITE
// ==================================================

function initialiseWebsite() {

    const productGrid = document.getElementById("product-grid")
        || document.querySelector(".product-grid");

    if (!productGrid) {
        console.error("Product grid could not be found.");
        return;
    }

    // ==================================================
    // ADD INTERACTIVE STYLING
    // ==================================================

    const styles = document.createElement("style");

    styles.textContent = `

        .collection-toolbar {
            display: grid;
            grid-template-columns: 2fr 1fr 1fr 1fr;
            gap: 12px;
            margin-bottom: 20px;
        }

        .collection-toolbar input,
        .collection-toolbar select {
            width: 100%;
            min-width: 0;
            padding: 14px;
            background: transparent;
            border: 1px solid #D4C9B9;
            border-radius: 0;
            color: #211D1B;
            font-family: inherit;
            font-size: 13px;
            outline: none;
        }

        .collection-toolbar input:focus,
        .collection-toolbar select:focus {
            border-color: #521C2B;
        }

        .collection-results {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 25px;
            color: #82786E;
            font-size: 12px;
        }

        .reset-filters {
            background: transparent;
            border: none;
            color: #521C2B;
            text-decoration: underline;
            font-size: 12px;
        }

        .product-image {
            cursor: pointer;
        }

        .product-image-button {
            display: block;
            width: 100%;
            height: 100%;
            padding: 0;
            border: none;
            background: transparent;
        }

        .product-info h3 {
            min-height: 2.2em;
        }

        .product-price {
            margin-top: 8px;
        }

        .empty-collection {
            grid-column: 1 / -1;
            text-align: center;
            padding: 65px 20px;
            color: #82786E;
        }

        .empty-collection h3 {
            font-size: 36px;
            color: #211D1B;
            margin-bottom: 12px;
        }

        .dress-dialog {
            border: none;
            padding: 0;
            margin: auto;
            width: min(1000px, 94vw);
            max-height: 92dvh;
            background: #F5F1E9;
            color: #211D1B;
            overflow-y: auto;
        }

        .dress-dialog::backdrop {
            background: rgba(25, 20, 20, 0.65);
            backdrop-filter: blur(4px);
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
            z-index: 10;
            width: 38px;
            height: 38px;
            background: #FCFAF6;
            border: 1px solid #DED6CA;
            font-size: 25px;
            color: #211D1B;
        }

        .gallery {
            background: #E9E0D4;
            min-width: 0;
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
            background: rgba(252,250,246,.94);
            border: none;
            color: #211D1B;
            font-size: 24px;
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
            background: rgba(252,250,246,.9);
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
            background: #D4C9B9;
            opacity: .65;
            transition: opacity .2s;
        }

        .gallery-thumbnail.active {
            border: 1px solid #521C2B;
            opacity: 1;
        }

        .gallery-thumbnail img {
            width: 100%;
            height: 100%;
            object-fit: cover;
        }

        .dress-modal-info {
            padding: 60px 35px 35px;
        }

        .dress-modal-info h2 {
            font-size: clamp(32px, 4vw, 48px);
            line-height: 1.05;
            margin: 15px 0;
        }

        .modal-price {
            font-size: 25px;
            color: #521C2B;
            margin: 18px 0;
        }

        .modal-price span {
            font-size: 12px;
            color: #82786E;
        }

        .dress-details {
            border-top: 1px solid #DED6CA;
            border-bottom: 1px solid #DED6CA;
            margin: 25px 0;
            padding: 18px 0;
        }

        .detail-row {
            display: flex;
            justify-content: space-between;
            font-size: 13px;
            padding: 8px 0;
        }

        .detail-row span:first-child {
            color: #82786E;
        }

        .date-label {
            display: block;
            font-size: 10px;
            letter-spacing: 2px;
            margin-bottom: 10px;
        }

        .event-date {
            width: 100%;
            padding: 14px;
            background: transparent;
            border: 1px solid #A99A88;
            font: inherit;
            color: #211D1B;
        }

        .booking-button {
            width: 100%;
            margin-top: 15px;
        }

        .booking-note {
            color: #82786E;
            font-size: 12px;
            line-height: 1.7;
            margin-top: 15px;
        }

        .enquiry-message {
            width: 100%;
            padding: 12px;
            margin-top: 12px;
            background: #FCFAF6;
            border: 1px solid #DED6CA;
            font: inherit;
            font-size: 12px;
            resize: vertical;
        }

        .instagram-enquiry {
            display: block;
            margin-top: 12px;
            color: #521C2B;
            text-decoration: underline;
        }

        .image-unavailable {
            display: grid;
            place-items: center;
            height: 100%;
            min-height: 150px;
            color: #82786E;
            font-size: 12px;
        }

        @media(max-width: 768px) {

            .collection-toolbar {
                grid-template-columns: 1fr 1fr;
                gap: 8px;
            }

            .collection-toolbar input {
                grid-column: 1 / -1;
            }

            .collection-toolbar select:last-child {
                grid-column: 1 / -1;
            }

            .collection-toolbar input,
            .collection-toolbar select {
                padding: 12px;
                font-size: 13px;
            }

            .dress-modal {
                grid-template-columns: 1fr;
            }

            .dress-modal-info {
                padding: 25px;
            }

            .gallery-main {
                aspect-ratio: 4 / 5;
            }

            .gallery-thumbnail {
                flex-basis: 55px;
                height: 70px;
            }

            .dress-dialog {
                width: 95vw;
                max-height: 94dvh;
            }

            .product-info h3 {
                min-height: 0;
            }
        }
    `;

    document.head.appendChild(styles);

    // ==================================================
    // SEARCH AND FILTERS
    // ==================================================

    const toolbar = document.createElement("div");
    toolbar.className = "collection-toolbar";

    const sizes = [
        "XXS", "XS", "S", "M", "XL", "6", "8", "10"
    ];

    const colours = [...new Set(
        dresses.map(dress => dress.colour)
    )].sort();

    toolbar.innerHTML = `
        <input
            type="search"
            id="dress-search"
            placeholder="Find your perfect dress..."
            aria-label="Search dresses"
        >

        <select id="size-filter" aria-label="Filter by size">
            <option value="">All sizes</option>
            ${sizes.map(size =>
                `<option value="${size}">${size}</option>`
            ).join("")}
        </select>

        <select id="colour-filter" aria-label="Filter by colour">
            <option value="">All colours</option>
            ${colours.map(colour =>
                `<option value="${colour}">${colour}</option>`
            ).join("")}
        </select>

        <select id="sort-filter" aria-label="Sort dresses">
            <option value="featured">Featured</option>
            <option value="low">Price: Low to high</option>
            <option value="high">Price: High to low</option>
            <option value="az">Name: A–Z</option>
        </select>
    `;

    const results = document.createElement("div");
    results.className = "collection-results";

    results.innerHTML = `
        <span id="dress-count" aria-live="polite">
            20 pieces
        </span>
        <button class="reset-filters">
            Clear filters
        </button>
    `;

    productGrid.before(toolbar, results);

    const search = toolbar.querySelector("#dress-search");
    const sizeFilter = toolbar.querySelector("#size-filter");
    const colourFilter = toolbar.querySelector("#colour-filter");
    const sortFilter = toolbar.querySelector("#sort-filter");

    // ==================================================
    // RENDER PRODUCTS
    // ==================================================

    function renderProducts(collection) {

        results.querySelector("#dress-count").textContent =
            `${collection.length} ${collection.length === 1 ? "piece" : "pieces"}`;

        if (!collection.length) {
            productGrid.innerHTML = `
                <div class="empty-collection">
                    <h3>No dresses found.</h3>
                    <p>Try another size, colour or search.</p>
                </div>
            `;
            return;
        }

        productGrid.innerHTML = collection.map(dress => `
            <article class="product-card">

                <div class="product-image">
                    <button
                        class="product-image-button"
                        data-dress="${dress.id}"
                        aria-label="View ${dress.name}"
                    >
                        <img
                            src="${dress.image}"
                            alt="${dress.name} — ${dress.colour}"
                            loading="lazy"
                        >
                    </button>
                </div>

                <div class="product-info">

                    <p class="product-brand">
                        ${dress.brand || "The Attire Edit"}
                    </p>

                    <h3>${dress.name}</h3>

                    <p class="product-size">
                        ${dress.colour} · Size ${dress.size}
                    </p>

                    <p class="product-price">
                        ${formatPrice(dress.price)} AUD / Hire
                    </p>

                    <button
                        class="product-button"
                        data-dress="${dress.id}"
                    >
                        VIEW DRESS
                    </button>

                </div>

            </article>
        `).join("");

        productGrid.querySelectorAll("img").forEach(img => {
            img.addEventListener("error", () => {
                const placeholder = document.createElement("span");
                placeholder.className = "image-unavailable";
                placeholder.textContent = "Photo unavailable";
                img.replaceWith(placeholder);
            }, { once: true });
        });
    }

    function applyFilters() {

        const query = search.value.trim().toLowerCase();

        let filtered = dresses.filter(dress => {

            const searchable = [
                dress.name,
                dress.colour,
                dress.size,
                dress.brand || ""
            ].join(" ").toLowerCase();

            const matchesSearch = searchable.includes(query);

            const matchesSize =
                !sizeFilter.value ||
                dress.size.split(/[–-]/).includes(sizeFilter.value);

            const matchesColour =
                !colourFilter.value ||
                dress.colour === colourFilter.value;

            return matchesSearch && matchesSize && matchesColour;
        });

        switch (sortFilter.value) {
            case "low":
                filtered.sort((a, b) => a.price - b.price);
                break;
            case "high":
                filtered.sort((a, b) => b.price - a.price);
                break;
            case "az":
                filtered.sort((a, b) =>
                    a.name.localeCompare(b.name)
                );
                break;
        }

        renderProducts(filtered);
    }

    search.addEventListener("input", applyFilters);
    sizeFilter.addEventListener("change", applyFilters);
    colourFilter.addEventListener("change", applyFilters);
    sortFilter.addEventListener("change", applyFilters);

    results.querySelector(".reset-filters")
        .addEventListener("click", () => {
            search.value = "";
            sizeFilter.value = "";
            colourFilter.value = "";
            sortFilter.value = "featured";
            applyFilters();
        });

    // ==================================================
    // DRESS PREVIEW WINDOW
    // ==================================================

    const dialog = document.createElement("dialog");

    dialog.className = "dress-dialog";
    dialog.setAttribute("aria-labelledby", "dress-title");

    document.body.appendChild(dialog);

    let activeDress = null;
    let activeImages = [];
    let activeImage = 0;
    let lastTrigger = null;
    let previousOverflow = "";

    function updateGallery() {

        if (!activeDress || !activeImages.length) return;

        const mainImage = dialog.querySelector("#gallery-image");

        mainImage.src = activeImages[activeImage];

        mainImage.alt =
            `${activeDress.name} — Photo ${activeImage + 1}`;

        dialog.querySelector(".gallery-counter").textContent =
            `${activeImage + 1} / ${activeImages.length}`;

        dialog.querySelectorAll(".gallery-thumbnail")
            .forEach(button => {
                const selected =
                    Number(button.dataset.photo) === activeImage;

                button.classList.toggle("active", selected);
                button.setAttribute("aria-pressed", String(selected));
            });
    }

    function moveGallery(direction) {

        if (activeImages.length < 2) return;

        activeImage = (
            activeImage + direction + activeImages.length
        ) % activeImages.length;

        updateGallery();
    }

    function openDress(id) {

        activeDress = dresses.find(dress => dress.id === id);

        if (!activeDress) return;

        activeImages = [...activeDress.images];
        activeImage = 0;

        const dress = activeDress;

        dialog.innerHTML = `
            <div class="dress-modal">

                <button
                    class="modal-close"
                    aria-label="Close dress preview"
                >
                    &times;
                </button>

                <div class="gallery">

                    <div class="gallery-main">

                        <img
                            id="gallery-image"
                            src="${dress.image}"
                            alt="${dress.name}"
                        >

                        <button
                            class="gallery-arrow gallery-prev"
                            aria-label="Previous photograph"
                        >
                            &#8249;
                        </button>

                        <button
                            class="gallery-arrow gallery-next"
                            aria-label="Next photograph"
                        >
                            &#8250;
                        </button>

                        <span class="gallery-counter"></span>

                    </div>

                    <div class="gallery-thumbnails"></div>

                </div>

                <div class="dress-modal-info">

                    <p class="eyebrow">
                        ${dress.brand || "The Attire Edit"}
                    </p>

                    <h2 id="dress-title">
                        ${dress.name}
                    </h2>

                    <p class="modal-price">
                        ${formatPrice(dress.price)}
                        <span>AUD / Hire</span>
                    </p>

                    <div class="dress-details">

                        <div class="detail-row">
                            <span>Colour</span>
                            <span>${dress.colour}</span>
                        </div>

                        <div class="detail-row">
                            <span>Size</span>
                            <span>${dress.size}</span>
                        </div>

                        <div class="detail-row">
                            <span>Availability</span>
                            <span>Enquire to confirm</span>
                        </div>

                    </div>

                    <form id="booking-form">

                        <label
                            class="date-label"
                            for="event-date"
                        >
                            YOUR EVENT DATE
                        </label>

                        <input
                            type="date"
                            id="event-date"
                            class="event-date"
                            min="${localDate()}"
                            required
                        >

                        <button
                            class="primary-button booking-button"
                            type="submit"
                        >
                            ENQUIRE TO HIRE
                        </button>

                    </form>

                    <p class="booking-note">
                        Please enquire through Instagram to confirm
                        availability and hire arrangements before booking.
                    </p>

                    <div
                        id="enquiry-status"
                        class="booking-note"
                        aria-live="polite"
                    ></div>

                </div>

            </div>
        `;

        function renderThumbnails() {

            const thumbnails =
                dialog.querySelector(".gallery-thumbnails");

            thumbnails.innerHTML = activeImages.map((image, i) => `
                <button
                    class="gallery-thumbnail"
                    data-photo="${i}"
                    aria-label="View photo ${i + 1}"
                >
                    <img src="${image}" alt="">
                </button>
            `).join("");

            thumbnails.querySelectorAll("button").forEach(button => {

                button.addEventListener("click", () => {
                    activeImage = Number(button.dataset.photo);
                    updateGallery();
                });

                button.querySelector("img")
                    .addEventListener("error", () => {
                        button.hidden = true;
                    }, { once: true });
            });
        }

        renderThumbnails();

        dialog.querySelector("#gallery-image")
            .addEventListener("error", event => {

                const failed = activeImages[activeImage];

                activeImages = activeImages.filter(
                    image => image !== failed
                );

                if (!activeImages.length) {
                    event.target.removeAttribute("src");
                    event.target.alt = "Photo unavailable";
                    dialog.querySelector(".gallery-counter").textContent =
                        "No photos";
                    renderThumbnails();
                    return;
                }

                activeImage = Math.min(
                    activeImage,
                    activeImages.length - 1
                );

                renderThumbnails();
                updateGallery();
            });

        dialog.querySelector(".modal-close")
            .addEventListener("click", () => dialog.close());

        dialog.querySelector(".gallery-prev")
            .addEventListener("click", () => moveGallery(-1));

        dialog.querySelector(".gallery-next")
            .addEventListener("click", () => moveGallery(1));

        // Mobile swipe controls

        const gallery = dialog.querySelector(".gallery-main");

        let touchStart = 0;

        gallery.addEventListener("touchstart", event => {
            touchStart = event.changedTouches[0].clientX;
        }, { passive: true });

        gallery.addEventListener("touchend", event => {

            const difference =
                touchStart - event.changedTouches[0].clientX;

            if (Math.abs(difference) > 45) {
                moveGallery(difference > 0 ? 1 : -1);
            }

        }, { passive: true });

        dialog.querySelector("#booking-form")
            .addEventListener("submit", event => {
                event.preventDefault();
                createEnquiry(dress);
            });

        previousOverflow = document.body.style.overflow;

        dialog.showModal();

        document.body.style.overflow = "hidden";

        updateGallery();
    }

    // Open dress using photograph or button

    productGrid.addEventListener("click", event => {

        const trigger = event.target.closest("[data-dress]");

        if (!trigger) return;

        lastTrigger = trigger;

        openDress(Number(trigger.dataset.dress));
    });

    // Close preview by clicking outside

    dialog.addEventListener("click", event => {
        if (event.target === dialog) {
            dialog.close();
        }
    });

    dialog.addEventListener("close", () => {
        document.body.style.overflow = previousOverflow;
        lastTrigger?.focus();
        activeDress = null;
    });

    // Keyboard gallery navigation

    document.addEventListener("keydown", event => {

        if (!dialog.open) return;

        if (event.target.matches("input, textarea, select")) return;

        if (event.key === "ArrowLeft") {
            event.preventDefault();
            moveGallery(-1);
        }

        if (event.key === "ArrowRight") {
            event.preventDefault();
            moveGallery(1);
        }
    });

    // ==================================================
    // INSTAGRAM HIRE ENQUIRIES
    // ==================================================

    async function createEnquiry(dress) {

        const date = dialog.querySelector("#event-date").value;
        const status = dialog.querySelector("#enquiry-status");

        if (!date || date < localDate()) {
            status.textContent =
                "Please select a valid event date.";
            return;
        }

        const [year, month, day] = date.split("-");

        const formattedDate = `${day}/${month}/${year}`;

        const message =
            `Hi The Attire Edit!\n\n` +
            `I'd love to enquire about hiring the following dress:\n\n` +
            `Dress: ${dress.name}\n` +
            `Colour: ${dress.colour}\n` +
            `Size: ${dress.size}\n` +
            `Hire price: ${formatPrice(dress.price)} AUD\n` +
            `Event date: ${formattedDate}\n\n` +
            `Is this dress available for my event?\n\n` +
            `Thank you!`;

        status.replaceChildren();

        const instruction = document.createElement("p");

        try {
            await navigator.clipboard.writeText(message);

            instruction.textContent =
                "Your enquiry has been copied. Open Instagram and paste it into our DMs.";

        } catch {
            instruction.textContent =
                "Copy the message below and send it to us on Instagram.";
        }

        const messageBox = document.createElement("textarea");

        messageBox.className = "enquiry-message";
        messageBox.value = message;
        messageBox.readOnly = true;
        messageBox.rows = 7;
        messageBox.setAttribute("aria-label", "Your hire enquiry");

        const instagram = document.createElement("a");

        instagram.href = INSTAGRAM;
        instagram.target = "_blank";
        instagram.rel = "noopener noreferrer";
        instagram.className = "instagram-enquiry";
        instagram.textContent = "OPEN INSTAGRAM";

        status.append(instruction, messageBox, instagram);
    }

    // ==================================================
    // MOBILE NAVIGATION
    // ==================================================

    const menuToggle = document.querySelector(".menu-toggle");
    const navigation = document.querySelector(".navigation");

    function closeMenu() {

        menuToggle?.classList.remove("active");
        navigation?.classList.remove("active");
        document.body.classList.remove("menu-open");

        menuToggle?.setAttribute("aria-expanded", "false");
    }

    menuToggle?.addEventListener("click", () => {

        if (!navigation) return;

        if (window.innerWidth > 768) {

            navigation.scrollIntoView({
                behavior: "smooth"
            });

            return;
        }

        const open = navigation.classList.toggle("active");

        menuToggle.classList.toggle("active", open);
        document.body.classList.toggle("menu-open", open);

        menuToggle.setAttribute(
            "aria-expanded",
            String(open)
        );
    });

    navigation?.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", closeMenu);
    });

    window.addEventListener("resize", () => {
        if (window.innerWidth > 768) {
            closeMenu();
        }
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Escape" && !dialog.open) {
            closeMenu();
        }
    });

    // ==================================================
    // SCROLL ANIMATIONS
    // ==================================================

    const revealElements = document.querySelectorAll(
        ".reveal, .section-heading, .step, .about"
    );

    if (
        "IntersectionObserver" in window &&
        !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {

        const observer = new IntersectionObserver(entries => {

            entries.forEach(entry => {

                if (entry.isIntersecting) {

                    entry.target.classList.add("visible");

                    observer.unobserve(entry.target);
                }
            });

        }, {
            threshold: 0.05
        });

        revealElements.forEach(element => {
            element.classList.add("reveal");
            observer.observe(element);
        });

    } else {

        revealElements.forEach(element => {
            element.classList.add("visible");
        });
    }

    // ==================================================
    // START WEBSITE
    // ==================================================

    renderProducts(dresses);

    console.log(
        "THE ATTIRE EDIT — Version 2.0"
    );

    console.log(
        `${dresses.length} dresses successfully loaded.`
    );
}

if (document.readyState === "loading") {
    document.addEventListener(
        "DOMContentLoaded",
        initialiseWebsite
    );
} else {
    initialiseWebsite();
}
