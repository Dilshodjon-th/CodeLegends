
const API = "/api";

let apartments = [];
let favoriteApartments = [];
let favorites = [];
let currentUser = null;

async function api(path, options = {}) {
    const headers = options.headers || {};
    const token = localStorage.getItem("token");
    if (token) headers.Authorization = "Bearer " + token;

    const res = await fetch(API + path, { ...options, headers });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "Xatolik yuz berdi");
    return data;
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

async function loadUser() {
    if (!localStorage.getItem("token")) return updateHeader();
    try {
        currentUser = await api("/auth/me");
    } catch {
        localStorage.removeItem("token");
        currentUser = null;
    }
    updateHeader();
}

function updateHeader() {
    const authBtn = document.getElementById("authBtn");
    const addBtn = document.getElementById("addBtn");
    const userName = document.getElementById("userName");

    if (currentUser) {
        userName.textContent = currentUser.name +
            (currentUser.role === "landlord" ? " (uy egasi)" : " (ijarachi)");
        authBtn.textContent = "Chiqish";
        addBtn.style.display = currentUser.role === "landlord" ? "" : "none";
    } else {
        userName.textContent = "";
        authBtn.textContent = "Kirish";
        addBtn.style.display = "none";
    }
}

function handleAuthClick() {
    if (currentUser) {
        localStorage.removeItem("token");
        currentUser = null;
        favorites = [];
        favoriteApartments = [];
        updateHeader();
        displayApartments(apartments, "apartmentList");
        displayApartments([], "favoriteList");
    } else {
        window.location.href = "login.html";
    }
}

function displayApartments(list, elementId) {
    const container = document.getElementById(elementId);

    if (list.length === 0) {
        container.innerHTML = '<p class="empty">Kvartira topilmadi.</p>';
        return;
    }

    container.innerHTML = list.map(home => `
        <div class="card">
            <img src="${escapeHTML(home.image)}"
                 alt="Kvartira rasmi"
                 onerror="this.src='https://placehold.co/600x400?text=Apartment'">

            <div class="card-info">
                <h3>${escapeHTML(home.title)}</h3>

                <p class="district-name">📍 ${escapeHTML(home.district)}</p>

                <p class="price">${home.price.toLocaleString("uz-UZ")} so'm / oy</p>

                <div class="card-buttons">
                    <button class="detail-btn" onclick="showDetails(${home.id})">Batafsil</button>
                    <button class="favorite-btn" onclick="toggleFavorite(${home.id})">
                        ${favorites.includes(home.id) ? "❤️" : "🤍"}
                    </button>
                </div>
            </div>
        </div>
    `).join("");
}

function renderAll() {
    displayApartments(apartments, "apartmentList");
    displayApartments(favoriteApartments, "favoriteList");
}

async function loadApartments() {
    const params = new URLSearchParams();
    const search = document.getElementById("search").value.trim();
    const district = document.getElementById("district").value;
    const minPrice = document.getElementById("minPrice").value;
    const maxPrice = document.getElementById("maxPrice").value;

    if (search) params.set("search", search);
    if (district) params.set("district", district);
    if (minPrice) params.set("minPrice", minPrice);
    if (maxPrice) params.set("maxPrice", maxPrice);

    try {
        apartments = await api("/apartments?" + params.toString());
    } catch (err) {
        apartments = [];
        alert(err.message);
    }
    renderAll();
}

function filterApartments() {
    loadApartments();
}

async function loadFavorites() {
    if (!currentUser) {
        favorites = [];
        favoriteApartments = [];
        return;
    }
    try {
        favoriteApartments = await api("/favorites");
        favorites = favoriteApartments.map(h => h.id);
    } catch {
        favorites = [];
        favoriteApartments = [];
    }
}

async function toggleFavorite(id) {
    if (!currentUser) {
        alert("Sevimlilarga qo'shish uchun avval tizimga kiring");
        window.location.href = "login.html";
        return;
    }

    try {
        await api("/favorites/" + id, { method: favorites.includes(id) ? "DELETE" : "POST" });
        await loadFavorites();
        renderAll();
    } catch (err) {
        alert(err.message);
    }
}

async function showDetails(id) {
    try {
        const home = await api("/apartments/" + id);
        alert(
            home.title +
            "\nTuman: " + home.district +
            "\nNarx: " + home.price.toLocaleString("uz-UZ") + " so'm / oy" +
            (home.description ? "\n\n" + home.description : "") +
            "\n\nUy egasi: " + home.owner_name + " (" + home.owner_email + ")"
        );
    } catch (err) {
        alert(err.message);
    }
}

function openModal() {
    if (!currentUser || currentUser.role !== "landlord") {
        alert("E'lon joylash uchun uy egasi sifatida kiring");
        window.location.href = "login.html";
        return;
    }
    document.getElementById("modal").style.display = "flex";
}

function closeModal() {
    document.getElementById("modal").style.display = "none";
}

document.getElementById("newImage").addEventListener("change", e => {
    const file = e.target.files[0];
    const preview = document.getElementById("imagePreview");
    if (file) {
        preview.src = URL.createObjectURL(file);
        preview.hidden = false;
    } else {
        preview.hidden = true;
    }
});

async function addApartment() {
    const title = document.getElementById("newTitle").value.trim();
    const price = Number(document.getElementById("newPrice").value);
    const district = document.getElementById("newDistrict").value;
    const description = document.getElementById("newDescription").value.trim();
    const file = document.getElementById("newImage").files[0];

    if (!title || !price || price <= 0 || !file) {
        alert("Barcha maydonlarni to'g'ri to'ldiring va rasm tanlang!");
        return;
    }

    const form = new FormData();
    form.append("title", title);
    form.append("price", price);
    form.append("district", district);
    form.append("description", description);
    form.append("image", file);

    try {
        await api("/apartments", { method: "POST", body: form });
        closeModal();
        document.getElementById("newTitle").value = "";
        document.getElementById("newPrice").value = "";
        document.getElementById("newDescription").value = "";
        document.getElementById("newImage").value = "";
        document.getElementById("imagePreview").hidden = true;
        await loadApartments();
        alert("E'lon muvaffaqiyatli qo'shildi!");
    } catch (err) {
        alert(err.message);
    }
}

(async function init() {
    await loadUser();
    await loadFavorites();
    await loadApartments();
})();