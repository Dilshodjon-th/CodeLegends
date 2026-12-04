
let apartments = [
    {
        id: 1,
        title: "2 xonali zamonaviy kvartira",
        district: "Chilonzor",
        price: 3500000,
        image: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800"
    },
    {
        id: 2,
        title: "Shinam 3 xonali kvartira",
        district: "Yunusobod",
        price: 5000000,
        image: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=800"
    },
    {
        id: 3,
        title: "Yangi remont qilingan uy",
        district: "Sergeli",
        price: 2800000,
        image: "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?w=800"
    },
    {
        id: 4,
        title: "Shahar markazidagi kvartira",
        district: "Yakkasaroy",
        price: 6000000,
        image: "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=800"
    },
    {
        id: 5,
        title: "Keng va yorug' kvartira",
        district: "Mirzo Ulugbek",
        price: 4500000,
        image: "https://images.unsplash.com/photo-1600210492493-0946911123ea?w=800"
    },
    {
        id: 6,
        title: "Arzon ijara kvartira",
        district: "Chilonzor",
        price: 2500000,
        image: "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=800"
    }
];

let favorites = [];

// HTML uchun xavfsiz matn
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// Kvartiralarni chiqarish
function displayApartments(list, elementId) {
    const container = document.getElementById(elementId);

    if (list.length === 0) {
        container.innerHTML =
            '<p class="empty">Kvartira topilmadi.</p>';
        return;
    }

    container.innerHTML = list.map(home => `
        <div class="card">
            <img src="${escapeHTML(home.image)}"
                 alt="Kvartira rasmi"
                 onerror="this.src='https://placehold.co/600x400?text=Apartment'">

            <div class="card-info">
                <h3>${escapeHTML(home.title)}</h3>

                <p class="district-name">
                    📍 ${escapeHTML(home.district)}
                </p>

                <p class="price">
                    ${home.price.toLocaleString("uz-UZ")} so'm / oy
                </p>

                <div class="card-buttons">
                    <button class="detail-btn"
                        onclick="showDetails(${home.id})">
                        Batafsil
                    </button>

                    <button class="favorite-btn"
                        onclick="toggleFavorite(${home.id})">
                        ${favorites.includes(home.id) ? "❤️" : "🤍"}
                    </button>
                </div>
            </div>
        </div>
    `).join("");
}

// Qidiruv va filter
function filterApartments() {
    const search = document
        .getElementById("search").value.toLowerCase();

    const district = document
        .getElementById("district").value;

    const maxPrice = Number(
        document.getElementById("maxPrice").value
    );

    const result = apartments.filter(home => {
        const matchName =
            home.title.toLowerCase().includes(search);

        const matchDistrict =
            district === "" || home.district === district;

        const matchPrice =
            !maxPrice || home.price <= maxPrice;

        return matchName && matchDistrict && matchPrice;
    });

    displayApartments(result, "apartmentList");
}

// Sevimlilarga qo'shish
function toggleFavorite(id) {
    if (favorites.includes(id)) {
        favorites = favorites.filter(item => item !== id);
    } else {
        favorites.push(id);
    }

    displayApartments(apartments, "apartmentList");
    displayApartments(
        apartments.filter(home => favorites.includes(home.id)),
        "favoriteList"
    );
}

// Batafsil ma'lumot
function showDetails(id) {
    const home = apartments.find(item => item.id === id);

    if (!home) return;

    alert(
        home.title +
        "\nTuman: " + home.district +
        "\nNarx: " + home.price.toLocaleString("uz-UZ") +
        " so'm / oy"
    );
}

// Modal ochish
function openModal() {
    document.getElementById("modal").style.display = "flex";
}

// Modal yopish
function closeModal() {
    document.getElementById("modal").style.display = "none";
}

// Yangi kvartira qo'shish
function addApartment() {
    const title = document.getElementById("newTitle").value.trim();
    const price = Number(document.getElementById("newPrice").value);
    const district = document.getElementById("newDistrict").value;
    const image = document.getElementById("newImage").value.trim();

    if (!title || !price || price <= 0 || !image) {
        alert("Barcha maydonlarni to'g'ri to'ldiring!");
        return;
    }

    apartments.push({
        id: Date.now(),
        title,
        price,
        district,
        image
    });

    displayApartments(apartments, "apartmentList");

    closeModal();

    document.getElementById("newTitle").value = "";
    document.getElementById("newPrice").value = "";
    document.getElementById("newImage").value = "";

    alert("E'lon muvaffaqiyatli qo'shildi!");
}

// Dastlabki chiqarish
displayApartments(apartments, "apartmentList");
displayApartments([], "favoriteList");
