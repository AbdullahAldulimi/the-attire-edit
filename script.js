
// THE ATTIRE EDIT
// Website V1.0

const dresses = [
    {
        id: 1,
        name: "Rosi Maxi",
        colour: "Cream",
        size: "XL",
        price: 50,
        image: "assets/images/rosi-maxi.jpg"
    },
    {
        id: 2,
        name: "Camilla Waistband Sisi Society Maxi",
        colour: "Multicolour",
        size: "XXS",
        price: 250,
        image: "assets/images/camilla-maxi.jpg"
    },
    {
        id: 3,
        name: "Rosalie",
        brand: "Sana The Label",
        colour: "Burgundy",
        size: "S–M",
        price: 95,
        image: "assets/images/rosalie.jpg"
    },
    {
        id: 4,
        name: "Ele Corset",
        brand: "Oxa",
        colour: "Blue",
        size: "XS–S",
        price: 320,
        image: "assets/images/ele-corset.jpg"
    },
    {
        id: 5,
        name: "Eliana Corset",
        brand: "Oxa",
        colour: "White",
        size: "XS–S",
        price: 450,
        image: "assets/images/eliana-corset.jpg"
    },
    {
        id: 6,
        name: "Delilah Maxi",
        colour: "Blush",
        size: "M",
        price: 50,
        image: "assets/images/delilah-maxi.jpg"
    },
    {
        id: 7,
        name: "Sandra Corset Mini",
        colour: "Brown",
        size: "8",
        price: 40,
        image: "assets/images/sandra-mini.jpg"
    },
    {
        id: 8,
        name: "Junipia Maxi",
        colour: "Chocolate",
        size: "S",
        price: 60,
        image: "assets/images/junipia-maxi.jpg"
    },
    {
        id: 9,
        name: "Gia Maxi",
        colour: "Cherry Lacquer",
        size: "S",
        price: 80,
        image: "assets/images/gia-maxi.jpg"
    },
    {
        id: 10,
        name: "Agnetha Maxi",
        colour: "Leopard",
        size: "XS",
        price: 70,
        image: "assets/images/agnetha-maxi.jpg"
    }
];

// PRICE FORMAT

function formatPrice(price) {
    return new Intl.NumberFormat("en-AU", {
        style: "currency",
        currency: "AUD"
    }).format(price);
}

// LOAD COLLECTION

const productGrid = document.getElementById("product-grid");

function renderProducts() {
    if (!productGrid) return;

    productGrid.innerHTML = dresses.map(dress => `
        <article class="product-card reveal">

            <div class="product-image">
                <img
                    src="${dress.image}"
                    alt="${dress.name} — ${dress.colour}"
                    loading="lazy"
                    onerror="this.style.display='none'"
                >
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

    document.querySelectorAll("[data-dress]").forEach(button => {
        button.addEventListener("click", () => {
            openDress(Number(button.dataset.dress));
        });
    });
}

renderProducts();

// MOBILE NAVIGATION

const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".navigation");

function closeMenu() {
    menuToggle?.classList.remove("active");
    navigation?.classList.remove("active");
    document.body.classList.remove("menu-open");
    menuToggle?.setAttribute("aria-expanded", "false");
}

menuToggle?.addEventListener("click", () => {
    if (window.innerWidth > 768) {
        navigation?.scrollIntoView({ behavior: "smooth" });
        return;
    }

    const isOpen = navigation.classList.toggle("active");

    menuToggle.classList.toggle("active", isOpen);
    document.body.classList.toggle("menu-open", isOpen);
    menuToggle.setAttribute("aria-expanded", String(isOpen));
});

navigation?.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", closeMenu);
});

window.addEventListener("resize", () => {
    if (window.innerWidth > 768) closeMenu();
});

// PRODUCT PREVIEW STYLING

const modalStyles = document.createElement("style");

modalStyles.textContent = `
    .dress-dialog {
        border: none;
        padding: 0;
        width: min(850px, 94vw);
        max-height: 90dvh;
        margin: auto;
        background: #F5F1E9;
        color: #211D1B;
        overflow-y: auto;
    }

    .dress-dialog::backdrop {
        background: rgba(33, 29, 27, 0.6);
    }

    .dress-modal {
        position: relative;
        display: grid;
        grid-template-columns: 1fr 1fr;
    }

    .dress-modal-image {
        background: #D4C9B9;
        min-height: 480px;
    }

    .dress-modal-image img {
        height: 100%;
        width: 100%;
        object-fit: cover;
    }

    .dress-modal-info {
        padding: 55px 35px;
    }

    .dress-modal-info h2 {
        font-size: 45px;
        line-height: 1;
        margin: 15px 0;
    }

    .dress-modal-info p {
        margin: 12px 0;
    }

    .dress-modal-price {
        font-size: 20px;
        color: #521C2B;
    }

    .modal-close {
        position: absolute;
        right: 15px;
        top: 12px;
        z-index: 2;
        background: #F5F1E9;
        border: none;
        width: 36px;
        height: 36px;
        font-size: 26px;
    }

    .date-label {
        display: block;
        margin: 25px 0 10px;
        font-size: 11px;
        letter-spacing: 2px;
    }

    .event-date {
        width: 100%;
        padding: 15px;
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
        font-size: 12px;
        line-height: 1.6;
        color: #82786E;
    }

    @media (max-width: 650px) {
        .dress-modal {
            grid-template-columns: 1fr;
        }

        .dress-modal-image {
            min-height: 0;
            aspect-ratio: 4 / 5;
        }

        .dress-modal-info {
            padding: 25px;
        }

        .dress-modal-info h2 {
            font-size: 36px;
        }
    }
`;

document.head.appendChild(modalStyles);

// CREATE DRESS PREVIEW

const dialog = document.createElement("dialog");

dialog.className = "dress-dialog";
dialog.setAttribute("aria-labelledby", "dress-title");

document.body.appendChild(dialog);

function localDate() {
    const now = new Date();

    return [
        now.getFullYear(),
        String(now.getMonth() + 1).padStart(2, "0"),
        String(now.getDate()).padStart(2, "0")
    ].join("-");
}

function openDress(id) {

    const dress = dresses.find(item => item.id === id);

    if (!dress) return;

    dialog.innerHTML = `
        <div class="dress-modal">

            <button class="modal-close" aria-label="Close">
                &times;
            </button>

            <div class="dress-modal-image">
                <img
                    src="${dress.image}"
                    alt="${dress.name}"
                    onerror="this.style.display='none'"
                >
            </div>

            <div class="dress-modal-info">

                <p class="eyebrow">
                    ${dress.brand || "The Attire Edit"}
                </p>

                <h2 id="dress-title">${dress.name}</h2>

                <p>${dress.colour}</p>

                <p class="dress-modal-price">
                    ${formatPrice(dress.price)} AUD / Hire
                </p>

                <p>Available size: ${dress.size}</p>

                <form id="booking-form">

                    <label class="date-label" for="event-date">
                        SELECT YOUR EVENT DATE
                    </label>

                    <input
                        type="date"
                        id="event-date"
                        class="event-date"
                        min="${localDate()}"
                        required
                    >

                    <button
                        type="submit"
                        class="primary-button booking-button"
                    >
                        ENQUIRE TO HIRE
                    </button>

                </form>

                <p class="booking-note">
                    Availability and hire details are confirmed
                    through Instagram before booking.
                </p>

                <p class="booking-note" id="enquiry-status"
                   aria-live="polite"></p>

            </div>

        </div>
    `;

    dialog.showModal();

    dialog.querySelector(".modal-close")
        .addEventListener("click", () => dialog.close());

    dialog.querySelector("#booking-form")
        .addEventListener("submit", event => {
            event.preventDefault();
            enquire(dress);
        });
}

dialog.addEventListener("click", event => {
    if (event.target === dialog) dialog.close();
});

// INSTAGRAM BOOKING ENQUIRY

async function enquire(dress) {

    const date = document.getElementById("event-date").value;
    const status = document.getElementById("enquiry-status");

    if (!date || date < localDate()) {
        status.textContent = "Please select a valid event date.";
        return;
    }

    const message =
        `Hi The Attire Edit! I'd love to enquire about hiring ` +
        `the ${dress.name} in ${dress.colour}, size ${dress.size}, ` +
        `for ${date}. Is it available? Thank you!`;

    try {
        await navigator.clipboard.writeText(message);

        status.textContent =
            "Your enquiry has been copied. Paste it into our Instagram DMs.";

    } catch {
        status.textContent = message;
    }

    const instagramLink = document.createElement("a");

    instagramLink.href = "https://www.instagram.com/theattire.edit/";
    instagramLink.target = "_blank";
    instagramLink.rel = "noopener noreferrer";
    instagramLink.textContent = " Open Instagram";
    instagramLink.style.textDecoration = "underline";

    status.appendChild(instagramLink);
}

// SCROLL ANIMATIONS

const revealElements = document.querySelectorAll(
    ".reveal, .section-heading, .step, .about"
);

if ("IntersectionObserver" in window) {

    const observer = new IntersectionObserver(entries => {

        entries.forEach(entry => {

            if (entry.isIntersecting) {
                entry.target.classList.add("visible");
                observer.unobserve(entry.target);
            }

        });

    }, {
        threshold: 0.08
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

// WEBSITE READY

console.log("The Attire Edit — Website Ready");

