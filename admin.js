"use strict";

const db = window.supabase.createClient(
    "https://zrcpioweapkrppuofhjn.supabase.co",
    "sb_publishable_ES0a2l8Z9xws5pKa8oxtdA_Cx7M2Nzl"
);

const $ = id => document.getElementById(id);

let dresses = [];
let bookings = [];
let calendarDate = new Date();
let authorised = false;
let toastTimer;

const money = value =>
    new Intl.NumberFormat("en-AU", {
        style: "currency",
        currency: "AUD"
    }).format(Number(value) || 0);

const escapeHTML = value =>
    String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);

const safe = escapeHTML;

function dateKey(date = new Date()) {
    return new Intl.DateTimeFormat("en-CA", {
        timeZone: "Australia/Melbourne",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).format(date);
}

function formatDate(value) {
    if (!value) return "—";

    return new Date(value + "T12:00:00")
        .toLocaleDateString("en-AU", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
}

function addDays(value, days) {
    const date = new Date(value + "T12:00:00Z");
    date.setUTCDate(date.getUTCDate() + Number(days || 0));
    return date.toISOString().slice(0, 10);
}

function dressName(id) {
    return dresses.find(d => String(d.id) === String(id))
        ?.name || "Unknown dress";
}

function bookingPrice(booking) {
    return Number(
        booking.price ??
        booking.hire_price ??
        dresses.find(d => d.id === booking.dress_id)?.price ??
        0
    );
}

function toast(message) {
    $("toast").textContent = message;
    $("toast").hidden = false;

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
        $("toast").hidden = true;
    }, 3500);
}

function loading(show) {
    $("loading-overlay").hidden = !show;
}

function statusBadge(status) {
    const allowed = [
        "pending",
        "confirmed",
        "completed",
        "cancelled"
    ];

    const type = allowed.includes(status) ? status : "";

    return `<span class="status-badge ${type}">
        ${safe(status)}
    </span>`;
}

function emptyRow(columns, message) {
    return `<tr><td colspan="${columns}"
        style="text-align:center;padding:35px;color:#91877c">
        ${safe(message)}
    </td></tr>`;
}

/* ========================================
   AUTHENTICATION
======================================== */

async function checkAdmin() {
    const { data, error } = await db.rpc("is_admin");

    return !error && data === true;
}

async function showDashboard(user) {
    authorised = true;

    $("admin-email").textContent = user.email;
    $("login-screen").hidden = true;
    $("dashboard").hidden = false;

    await loadData();
}

function showLogin() {
    authorised = false;
    dresses = [];
    bookings = [];

    document.querySelectorAll("dialog").forEach(dialog => {
        if (dialog.open) dialog.close();
    });

    [
        "bookings-table",
        "upcoming-bookings",
        "customers-table",
        "admin-dress-grid",
        "calendar-grid",
        "revenue-breakdown"
    ].forEach(id => $(id).replaceChildren());

    $("dashboard").hidden = true;
    $("login-screen").hidden = false;
    $("password").value = "";
}

$("login-form").addEventListener("submit", async event => {
    event.preventDefault();

    $("login-error").textContent = "";
    $("login-button").disabled = true;
    $("login-button").textContent = "SIGNING IN...";

    try {
        const { data, error } =
            await db.auth.signInWithPassword({
                email: $("email").value.trim(),
                password: $("password").value
            });

        if (error) throw error;

        if (!(await checkAdmin())) {
            await db.auth.signOut();
            throw new Error("Administrator access denied.");
        }

        $("password").value = "";

        await showDashboard(data.user);

    } catch (error) {
        $("login-error").textContent = error.message;
    } finally {
        $("login-button").disabled = false;
        $("login-button").textContent = "SIGN IN";
    }
});

$("logout-button").addEventListener("click", async () => {
    const { error } = await db.auth.signOut();

    if (error) {
        toast(error.message);
        return;
    }

    showLogin();
    toast("Signed out successfully.");
});

async function restoreSession() {
    try {
        const { data, error } = await db.auth.getSession();

        if (error) throw error;

        if (!data.session) {
            showLogin();
            return;
        }

        if (!(await checkAdmin())) {
            await db.auth.signOut();
            showLogin();
            return;
        }

        await showDashboard(data.session.user);

    } catch (error) {
        showLogin();
        $("login-error").textContent = error.message;
    }
}

db.auth.onAuthStateChange(event => {
    if (event === "SIGNED_OUT") {
        showLogin();
    }
});

/* ========================================
   NAVIGATION
======================================== */

const pageNames = {
    overview: "Overview",
    bookings: "Bookings",
    calendar: "Availability Calendar",
    dresses: "Dress Collection",
    customers: "Customers",
    revenue: "Revenue"
};

function openPage(page) {
    if (!authorised || !pageNames[page]) return;

    document.querySelectorAll(".admin-page")
        .forEach(section => {
            section.hidden = true;
        });

    document.querySelectorAll(".nav-item")
        .forEach(button => {
            button.classList.toggle(
                "active",
                button.dataset.page === page
            );
        });

    $("page-" + page).hidden = false;
    $("page-title").textContent = pageNames[page];
    $("sidebar").classList.remove("open");

    if (page === "calendar") renderCalendar();

    window.scrollTo(0, 0);
}

document.querySelectorAll("[data-page]")
    .forEach(button => {
        button.addEventListener("click", () => {
            openPage(button.dataset.page);
        });
    });

document.querySelectorAll("[data-open-page]")
    .forEach(button => {
        button.addEventListener("click", () => {
            openPage(button.dataset.openPage);
        });
    });

$("mobile-menu").addEventListener("click", () => {
    $("sidebar").classList.toggle("open");
});

document.querySelector(".main-content")
    .addEventListener("click", event => {
        if (!event.target.closest("#mobile-menu")) {
            $("sidebar").classList.remove("open");
        }
    });

/* ========================================
   LOAD DATABASE
======================================== */

async function loadData() {
    if (!authorised) return;

    loading(true);

    try {
        const [dressResult, bookingResult] =
            await Promise.all([
                db.from("dresses")
                    .select("*")
                    .order("id"),

                db.from("bookings")
                    .select("*")
                    .order("start_date")
            ]);

        if (dressResult.error) throw dressResult.error;
        if (bookingResult.error) throw bookingResult.error;

        if (!authorised) return;

        dresses = dressResult.data || [];
        bookings = bookingResult.data || [];

        populateDressOptions();
        renderOverview();
        renderBookings();
        renderDresses();
        renderCalendar();
        renderCustomers();
        renderRevenue();

    } catch (error) {
        toast("Database error: " + error.message);
        console.error(error);
    } finally {
        loading(false);
    }
}

function populateDressOptions() {
    ["booking-dress", "calendar-dress"].forEach(id => {
        const select = $(id);
        const previous = select.value;

        select.replaceChildren();

        dresses.forEach(dress => {
            const option = document.createElement("option");

            option.value = dress.id;
            option.textContent =
                `${dress.name} — ${dress.size}`;

            select.appendChild(option);
        });

        if ([...select.options].some(o => o.value === previous)) {
            select.value = previous;
        }
    });
}

/* ========================================
   OVERVIEW
======================================== */

function renderOverview() {
    const today = dateKey();

    const confirmed = bookings.filter(
        b => b.status === "confirmed"
    );

    const upcoming = confirmed.filter(
        b => b.end_date >= today
    );

    const pending = bookings.filter(
        b => b.status === "pending"
    );

    const revenue = bookings
        .filter(b =>
            ["confirmed", "completed"].includes(b.status)
        )
        .reduce((sum, b) => sum + bookingPrice(b), 0);

    $("total-dresses").textContent = dresses.length;
    $("active-bookings").textContent = upcoming.length;
    $("pending-bookings").textContent = pending.length;
    $("total-revenue").textContent = money(revenue);

    $("upcoming-bookings").innerHTML = upcoming.length
        ? upcoming.slice(0, 6).map(b => `
            <tr>
                <td>${safe(b.customer_name)}</td>
                <td>${safe(dressName(b.dress_id))}</td>
                <td>${formatDate(b.start_date)}</td>
                <td>${formatDate(b.end_date)}</td>
                <td>${statusBadge(b.status)}</td>
            </tr>
        `).join("")
        : emptyRow(5, "No upcoming bookings.");
}

/* ========================================
   BOOKING MANAGEMENT
======================================== */

function renderBookings() {
    const search = $("booking-search")
        .value.toLowerCase().trim();

    const filter = $("booking-filter").value;

    const results = bookings.filter(booking => {
        const text = [
            booking.customer_name,
            booking.customer_email,
            booking.customer_phone,
            dressName(booking.dress_id)
        ].join(" ").toLowerCase();

        return text.includes(search) &&
            (filter === "all" || booking.status === filter);
    });

    $("bookings-table").innerHTML = results.length
        ? results.map(b => `
            <tr>
                <td>
                    <strong>${safe(b.customer_name)}</strong>
                    <div style="color:#91877c;font-size:11px">
                        ${safe(b.customer_email)}
                    </div>
                </td>

                <td>${safe(dressName(b.dress_id))}</td>
                <td>${formatDate(b.start_date)}</td>
                <td>${formatDate(b.end_date)}</td>
                <td>${money(bookingPrice(b))}</td>
                <td>${statusBadge(b.status)}</td>

                <td>
                    ${b.status === "pending" ? `
                        <button data-booking="${safe(b.id)}"
                            data-status="confirmed">
                            Confirm
                        </button>
                    ` : ""}

                    ${b.status === "confirmed" ? `
                        <button data-booking="${safe(b.id)}"
                            data-status="completed">
                            Complete
                        </button>
                    ` : ""}

                    ${["pending", "confirmed"].includes(b.status) ? `
                        <button data-booking="${safe(b.id)}"
                            data-status="cancelled">
                            Cancel
                        </button>
                    ` : ""}
                </td>
            </tr>
        `).join("")
        : emptyRow(7, "No bookings found.");
}

$("booking-search").addEventListener(
    "input", renderBookings
);

$("booking-filter").addEventListener(
    "change", renderBookings
);

$("bookings-table").addEventListener("click", async event => {
    const button = event.target.closest("[data-booking]");

    if (!button || !authorised) return;

    const status = button.dataset.status;

    if (!confirm(`Change this booking to ${status}?`)) return;

    button.disabled = true;

    try {
        const { error } = await db
            .from("bookings")
            .update({ status })
            .eq("id", button.dataset.booking)
            .select("id")
            .single();

        if (error) throw error;

        toast("Booking updated.");
        await loadData();

    } catch (error) {
        toast(error.code === "23P01"
            ? "These dates overlap an existing booking."
            : error.message);
    } finally {
        button.disabled = false;
    }
});

/* ========================================
   CREATE MANUAL BOOKING
======================================== */

function openBookingModal() {
    if (!authorised) return;

    $("booking-form").reset();
    $("booking-error").textContent = "";

    $("start-date").min = dateKey();
    $("start-date").value = dateKey();
    $("end-date").min = dateKey();
    $("end-date").value = dateKey();

    $("cleaning-days").value = 1;
    $("booking-status").value = "confirmed";

    updateBookingPrice();

    $("booking-modal").showModal();
}

function updateBookingPrice() {
    const dress = dresses.find(
        d => String(d.id) === $("booking-dress").value
    );

    $("booking-price").value = dress?.price ?? 0;
}

$("booking-dress").addEventListener(
    "change", updateBookingPrice
);

$("quick-booking-button").addEventListener(
    "click", openBookingModal
);

$("new-booking-button").addEventListener(
    "click", openBookingModal
);

$("start-date").addEventListener("change", () => {
    $("end-date").min = $("start-date").value;

    if ($("end-date").value < $("start-date").value) {
        $("end-date").value = $("start-date").value;
    }
});

$("booking-form").addEventListener("submit", async event => {
    event.preventDefault();

    if (!authorised) return;

    const button = event.target.querySelector(
        'button[type="submit"]'
    );

    $("booking-error").textContent = "";

    const start = $("start-date").value;
    const end = $("end-date").value;
    const cleaning = Number($("cleaning-days").value);
    const price = Number($("booking-price").value);
    const dressId = Number($("booking-dress").value);
    const status = $("booking-status").value;

    if (
        !start || !end ||
        start < dateKey() ||
        end < start ||
        !Number.isInteger(cleaning) ||
        cleaning < 0 ||
        !Number.isFinite(price) ||
        price < 0
    ) {
        $("booking-error").textContent =
            "Please check the dates, price and cleaning days.";
        return;
    }

    const blockedUntil = addDays(end, cleaning);

    const conflict = bookings.some(b =>
        Number(b.dress_id) === dressId &&
        ["confirmed", "completed"].includes(b.status) &&
        start <= addDays(b.end_date, b.cleaning_days) &&
        blockedUntil >= b.start_date
    );

    if (conflict && status === "confirmed") {
        $("booking-error").textContent =
            "This dress is already reserved during these dates.";
        return;
    }

    const booking = {
        dress_id: dressId,
        customer_name: $("customer-name").value.trim(),
        customer_email: $("customer-email").value.trim(),
        customer_phone: $("customer-phone").value.trim(),
        start_date: start,
        end_date: end,
        cleaning_days: cleaning,
        price: price,
        status: status,
        notes: $("booking-notes").value.trim()
    };

    button.disabled = true;
    button.textContent = "SAVING...";

    try {
        const { error } = await db
            .from("bookings")
            .insert(booking);

        if (error) throw error;

        $("booking-modal").close();

        toast("Booking created successfully.");

        await loadData();

    } catch (error) {
        $("booking-error").textContent =
            error.code === "23P01"
                ? "This dress is already booked for those dates."
                : error.message;
    } finally {
        button.disabled = false;
        button.textContent = "SAVE BOOKING";
    }
});

/* ========================================
   AVAILABILITY CALENDAR
======================================== */

function renderCalendar() {
    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();

    const selectedDress = Number(
        $("calendar-dress").value
    );

    const today = dateKey();

    $("calendar-month").textContent =
        calendarDate.toLocaleDateString("en-AU", {
            month: "long",
            year: "numeric"
        });

    const firstDay =
        (new Date(year, month, 1).getDay() + 6) % 7;

    const totalDays =
        new Date(year, month + 1, 0).getDate();

    const relevant = bookings.filter(b =>
        Number(b.dress_id) === selectedDress &&
        ["confirmed", "completed"].includes(b.status)
    );

    let html = "";

    for (let i = 0; i < firstDay; i++) {
        html += '<div class="calendar-day empty"></div>';
    }

    for (let day = 1; day <= totalDays; day++) {
        const date = [
            year,
            String(month + 1).padStart(2, "0"),
            String(day).padStart(2, "0")
        ].join("-");

        let type = "available";
        let label = "Available";

        const booked = relevant.find(b =>
            date >= b.start_date &&
            date <= b.end_date
        );

        const cleaning = relevant.find(b =>
            date > b.end_date &&
            date <= addDays(b.end_date, b.cleaning_days)
        );

        if (booked) {
            type = "booked";
            label = "Booked";
        } else if (cleaning) {
            type = "cleaning";
            label = "Cleaning";
        } else if (date < today) {
            type = "past";
            label = "Past";
        }

        html += `
            <div class="calendar-day ${type}
                ${date === today ? "today" : ""}">
                <strong>${day}</strong>
                <div style="font-size:10px;margin-top:8px">
                    ${label}
                </div>
            </div>
        `;
    }

    $("calendar-grid").innerHTML = html;
}

$("calendar-dress").addEventListener(
    "change", renderCalendar
);

$("previous-month").addEventListener("click", () => {
    calendarDate = new Date(
        calendarDate.getFullYear(),
        calendarDate.getMonth() - 1,
        1
    );

    renderCalendar();
});

$("next-month").addEventListener("click", () => {
    calendarDate = new Date(
        calendarDate.getFullYear(),
        calendarDate.getMonth() + 1,
        1
    );

    renderCalendar();
});

/* ========================================
   DRESS MANAGEMENT
======================================== */

function safeImage(path) {
    if (!path) return "";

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

        if (localImage || storageImage) {
            return safe(url.href);
        }
    } catch {}

    return "";
}
    if (!path) return "";

    try {
        const url = new URL(path, location.href);

        if (
            url.origin === location.origin &&
            ["http:", "https:"].includes(url.protocol)
        ) {
            return safe(url.href);
        }
    } catch {}

    return "";
}

function renderDresses() {
    const search = $("dress-search")
        .value.toLowerCase().trim();

    const results = dresses.filter(d =>
        [d.name, d.colour, d.color, d.size]
            .join(" ")
            .toLowerCase()
            .includes(search)
    );

    $("admin-dress-grid").innerHTML = results.length
        ? results.map(dress => {
            const image = safeImage(
                dress.image || dress.image_path
            );

            return `
                <article class="dress-card">
                    ${image ? `
                        <img src="${image}"
                            alt="${safe(dress.name)}"
                            loading="lazy">
                    ` : ""}

                    <div class="dress-info">
                        <h3>${safe(dress.name)}</h3>

                        <p>
                            ${safe(dress.colour ?? dress.color)}
                            · Size ${safe(dress.size)}
                        </p>

                        <p><strong>${money(dress.price)}</strong></p>

                        <p>
                            ${dress.active ? "Visible" : "Hidden"}
                        </p>

                        <button data-edit-dress="${safe(dress.id)}">
                            EDIT DRESS
                        </button>
                    </div>
                </article>
            `;
        }).join("")
        : "<p>No dresses found.</p>";
}

$("dress-search").addEventListener(
    "input", renderDresses
);
let dressPhotos = [];
let uploadingPhotos = false;

function renderPhotoPreviews() {
    $("photo-count").textContent =
        `${dressPhotos.length} photos`;

    $("dress-image").value = dressPhotos[0] || "";

    $("photo-preview-grid").innerHTML =
        dressPhotos.map((path, index) => `
            <div class="photo-preview-card">

                <img src="${safeImage(path)}"
                     alt="Dress photo ${index + 1}">

                <span class="photo-label">
                    ${index === 0 ? "COVER PHOTO" : `PHOTO ${index + 1}`}
                </span>

                <div class="photo-actions">

                    ${index !== 0 ? `
                        <button type="button"
                            data-cover-photo="${index}">
                            Set Cover
                        </button>
                    ` : ""}

                    <button type="button"
                        data-remove-photo="${index}">
                        Remove
                    </button>

                </div>

            </div>
        `).join("");
}

$("photo-preview-grid").addEventListener("click", event => {
    if (uploadingPhotos || !authorised) return;

    const cover = event.target.closest("[data-cover-photo]");
    const remove = event.target.closest("[data-remove-photo]");

    if (cover) {
        const index = Number(cover.dataset.coverPhoto);
        const photo = dressPhotos.splice(index, 1)[0];

        dressPhotos.unshift(photo);
    }

    if (remove) {
        const index = Number(remove.dataset.removePhoto);
        dressPhotos.splice(index, 1);
    }

    renderPhotoPreviews();
});

async function uploadDressPhotos(files) {
    if (!authorised || uploadingPhotos) return;
    if (!files.length) return;

    uploadingPhotos = true;

    const saveButton = $("dress-form")
        .querySelector('button[type="submit"]');

    const allowedTypes = {
        "image/jpeg": "jpg",
        "image/png": "png",
        "image/webp": "webp"
    };

    saveButton.disabled = true;
    $("browse-photos").disabled = true;
    $("photo-error").textContent = "";
    $("upload-progress").hidden = false;
    $("upload-progress-bar").style.width = "0%";

    try {
        for (let i = 0; i < files.length; i++) {
            const file = files[i];

            if (!allowedTypes[file.type]) {
                throw new Error(
                    "Only JPG, PNG and WEBP photos are supported."
                );
            }

            if (file.size > 10 * 1024 * 1024) {
                throw new Error(
                    "Each photo must be smaller than 10 MB."
                );
            }
        }

        for (let i = 0; i < files.length; i++) {
            const file = files[i];

            $("upload-status").textContent =
                `Uploading photo ${i + 1} of ${files.length}...`;

            const extension = allowedTypes[file.type];

            const path =
                `collection/${crypto.randomUUID()}.${extension}`;

            const { error } = await db.storage
                .from("dress-images")
                .upload(path, file, {
                    contentType: file.type,
                    upsert: false
                });

            if (error) throw error;

            if (!authorised || !$("dress-modal").open) {
                throw new Error("Upload session closed.");
            }

            const { data } = db.storage
                .from("dress-images")
                .getPublicUrl(path);

            dressPhotos.push(data.publicUrl);

            $("upload-progress-bar").style.width =
                `${((i + 1) / files.length) * 100}%`;

            renderPhotoPreviews();
        }

        $("upload-status").textContent =
            "Photos uploaded successfully.";

        toast("Photos uploaded. Save the dress to publish.");

    } catch (error) {
        $("photo-error").textContent = error.message;

        $("upload-status").textContent =
            "Upload stopped.";

    } finally {
        uploadingPhotos = false;
        saveButton.disabled = false;
        $("browse-photos").disabled = false;
        $("dress-photo-input").value = "";
    }
}

$("browse-photos").addEventListener("click", () => {
    $("dress-photo-input").click();
});

$("dress-photo-input").addEventListener("change", event => {
    uploadDressPhotos([...event.target.files]);
});

const photoDropZone = $("photo-drop-zone");

photoDropZone.addEventListener("dragover", event => {
    event.preventDefault();
    photoDropZone.classList.add("dragging");
});

photoDropZone.addEventListener("dragleave", () => {
    photoDropZone.classList.remove("dragging");
});

photoDropZone.addEventListener("drop", event => {
    event.preventDefault();

    photoDropZone.classList.remove("dragging");

    uploadDressPhotos([...event.dataTransfer.files]);
});

$("dress-modal").addEventListener("cancel", event => {
    if (uploadingPhotos) event.preventDefault();
});

$("dress-modal")
    .querySelector("[data-close-modal]")
    .addEventListener("click", event => {
        if (uploadingPhotos) {
            event.stopImmediatePropagation();
            event.preventDefault();
        }
    }, true);
function openDressModal(dress = null) {
    $("dress-form").reset();
    $("dress-error").textContent = "";

    $("dress-modal-title").textContent =
        dress ? "Edit Dress" : "Add Dress";

    $("dress-id").value = dress?.id ?? "";
    $("dress-name").value = dress?.name ?? "";
    $("dress-colour").value =
        dress?.colour ?? dress?.color ?? "";

    $("dress-size").value = dress?.size ?? "";
    $("dress-price").value = dress?.price ?? "";

    dressPhotos = [...new Set([
    dress?.image_path || dress?.image,
    ...(dress?.images || [])
].filter(path => path && safeImage(path)))];

$("photo-error").textContent = "";
$("upload-progress").hidden = true;
$("upload-progress-bar").style.width = "0%";

renderPhotoPreviews();

    $("dress-active").value =
        String(dress?.active ?? true);

    $("dress-modal").showModal();
}

$("add-dress-button").addEventListener("click", () => {
    if (authorised) openDressModal();
});

$("admin-dress-grid").addEventListener("click", event => {
    const button = event.target.closest("[data-edit-dress]");

    if (!button || !authorised) return;

    const dress = dresses.find(
        d => String(d.id) === button.dataset.editDress
    );

    if (dress) openDressModal(dress);
});

$("dress-form").addEventListener("submit", async event => {
    event.preventDefault();

    if (!authorised) return;

    const id = $("dress-id").value;
    const example = dresses[0] || {};

    const dress = {
        name: $("dress-name").value.trim(),
        size: $("dress-size").value.trim(),
        price: Number($("dress-price").value),
        active: $("dress-active").value === "true"
    };

    if ("colour" in example) {
        dress.colour = $("dress-colour").value.trim();
    } else if ("color" in example) {
        dress.color = $("dress-colour").value.trim();
    }

    if ("image" in example) {
        dress.image = $("dress-image").value.trim();
    } else if ("image_path" in example) {
        dress.image_path = $("dress-image").value.trim();
    }

    const button = event.target.querySelector(
        'button[type="submit"]'
    );

    button.disabled = true;
    $("dress-error").textContent = "";

    try {
        const result = id
            ? await db.from("dresses")
                .update(dress)
                .eq("id", Number(id))
                .select("id")
                .single()
            : await db.from("dresses")
                .insert(dress)
                .select("id")
                .single();

        if (result.error) throw result.error;

        $("dress-modal").close();

        toast("Dress saved successfully.");

        await loadData();

    } catch (error) {
        $("dress-error").textContent = error.message;
    } finally {
        button.disabled = false;
    }
});

/* ========================================
   CUSTOMERS
======================================== */

function renderCustomers() {
    const customers = new Map();

    bookings.forEach(booking => {
        const key =
            booking.customer_email?.trim().toLowerCase() ||
            booking.customer_phone?.trim() ||
            booking.id;

        if (!customers.has(key)) {
            customers.set(key, {
                name: booking.customer_name,
                email: booking.customer_email,
                phone: booking.customer_phone,
                bookings: 0,
                revenue: 0
            });
        }

        const customer = customers.get(key);

        customer.bookings++;

        if (["confirmed", "completed"].includes(booking.status)) {
            customer.revenue += bookingPrice(booking);
        }
    });

    const search = $("customer-search")
        .value.toLowerCase().trim();

    const results = [...customers.values()].filter(c =>
        [c.name, c.email, c.phone]
            .join(" ")
            .toLowerCase()
            .includes(search)
    );

    $("customers-table").innerHTML = results.length
        ? results.map(c => `
            <tr>
                <td>${safe(c.name)}</td>
                <td>${safe(c.email || "—")}</td>
                <td>${safe(c.phone || "—")}</td>
                <td>${c.bookings}</td>
                <td>${money(c.revenue)}</td>
            </tr>
        `).join("")
        : emptyRow(5, "No customers yet.");
}

$("customer-search").addEventListener(
    "input", renderCustomers
);

/* ========================================
   REVENUE ANALYTICS
======================================== */

function renderRevenue() {
    const valid = bookings.filter(b =>
        ["confirmed", "completed"].includes(b.status)
    );

    const total = valid.reduce(
        (sum, b) => sum + bookingPrice(b), 0
    );

    const currentMonth = dateKey().slice(0, 7);

    const monthly = valid
        .filter(b => b.start_date.startsWith(currentMonth))
        .reduce((sum, b) => sum + bookingPrice(b), 0);

    const completed = bookings.filter(
        b => b.status === "completed"
    ).length;

    $("revenue-all").textContent = money(total);
    $("revenue-month").textContent = money(monthly);
    $("completed-hires").textContent = completed;

    $("average-booking").textContent =
        money(valid.length ? total / valid.length : 0);

    const performance = dresses.map(dress => {
        const hires = valid.filter(
            b => Number(b.dress_id) === Number(dress.id)
        );

        return {
            name: dress.name,
            hires: hires.length,
            revenue: hires.reduce(
                (sum, b) => sum + bookingPrice(b), 0
            )
        };
    }).sort((a, b) => b.revenue - a.revenue);

    $("revenue-breakdown").innerHTML =
        performance.map(item => `
            <div class="revenue-row">
                <div style="flex:1">
                    <strong>${safe(item.name)}</strong>

                    <p style="color:#91877c;font-size:12px">
                        ${item.hires} hires
                    </p>

                    <div style="background:#eee5db;
                        margin-top:10px;border-radius:5px">

                        <div class="revenue-bar"
                            style="width:${total
                                ? item.revenue / total * 100
                                : 0}%">
                        </div>

                    </div>
                </div>

                <strong>${money(item.revenue)}</strong>
            </div>
        `).join("");
}

/* ========================================
   MODAL CONTROLS
======================================== */

document.querySelectorAll("[data-close-modal]")
    .forEach(button => {
        button.addEventListener("click", () => {
            $(button.dataset.closeModal).close();
        });
    });

/* ========================================
   REFRESH DATABASE
======================================== */

window.addEventListener("focus", async () => {
    if (!authorised) return;

    if (!(await checkAdmin())) {
        await db.auth.signOut();
        showLogin();
        return;
    }

    await loadData();
});

/* ========================================
   START APPLICATION
======================================== */

restoreSession();

console.log("THE ATTIRE EDIT — ADMIN SYSTEM");
