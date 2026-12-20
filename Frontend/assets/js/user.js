
import {
    fetchPaginatedProducts,
    verifyLogin,
    logoutUser
} from "./api_service.js";

// Pengaturan halaman
let currentPage = 1;
const perPage = 5;
let currentSearch = "";

// Mengambil elemen HTML
const productGrid = document.getElementById("product-grid");
const searchInput = document.getElementById("search-input");
const btnSearch = document.getElementById("btn-search");
const btnReset = document.getElementById("btn-reset");
const btnPrev = document.getElementById("btn-prev");
const btnNext = document.getElementById("btn-next");
const paginationInfo = document.getElementById("pagination-info");

// Tombol logout
const btnLogout = document.getElementById("btn-logout");

if (btnLogout) {
    btnLogout.addEventListener("click", () => {
        const confirmed = confirm("Apakah kamu yakin ingin logout?");

        if (confirmed) {
            logoutUser();
        }
    });
}

// Ilustrasi berdasarkan kategori produk
const categoryImages = {
    "makanan": {
        image: "https://images.unsplash.com/photo-1518843875459-f738682238a6?w=700",
        icon: "ðŸ¥¬"
    },
    "minuman": {
        image: "https://images.unsplash.com/photo-1442512595331-e89e73853f31?w=700",
        icon: "â˜•"
    },
    "pertanian": {
        image: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=700",
        icon: "ðŸŒ±"
    },
    "perkebunan": {
        image: "https://images.unsplash.com/photo-1447933601403-0c6688de566e?w=700",
        icon: "ðŸŒ³"
    },
    "default": {
        image: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=700",
        icon: "ðŸŒ¾"
    }
};

// Memilih gambar berdasarkan kategori
function getCategoryImage(category) {
    const key = String(category || "").toLowerCase();

    for (const categoryName in categoryImages) {
        if (key.includes(categoryName)) {
            return categoryImages[categoryName];
        }
    }

    return categoryImages.default;
}

// Membuat elemen HTML
function createElement(tag, className, text = "") {
    const element = document.createElement(tag);
    element.className = className;
    element.textContent = text;
    return element;
}

// Mengambil dan menampilkan produk dari API
async function loadProducts() {
    productGrid.innerHTML = `
        <div class="product-loading">
            <span>ðŸŒ±</span>
            <p>Memuat produk...</p>
        </div>
    `;

    try {
        const result = await fetchPaginatedProducts(
            currentPage,
            perPage,
            currentSearch
        );

        renderProducts(result.data);
        renderPagination(result.pagination);

    } catch (error) {
        productGrid.innerHTML = "";

        const message = createElement(
            "div",
            "product-empty",
            error.message || "Gagal memuat produk."
        );

        productGrid.appendChild(message);
        paginationInfo.textContent = "Gagal memuat data produk";
    }
}

// Menampilkan produk dalam bentuk card
function renderProducts(products) {
    productGrid.innerHTML = "";

    if (!products || products.length === 0) {
        const empty = createElement(
            "div",
            "product-empty",
            "ðŸ”Ž Produk tidak ditemukan. Coba kata kunci lainnya."
        );

        productGrid.appendChild(empty);
        return;
    }

    products.forEach(product => {
        const card = createElement("article", "product-card");

        const visual = createElement("div", "product-visual");
        const categoryData = getCategoryImage(product.category);

        const placeholder = createElement(
            "span",
            "product-placeholder",
            categoryData.icon
        );

        const image = document.createElement("img");
        image.src = categoryData.image;
        image.alt = product.name;
        image.loading = "lazy";

        image.addEventListener("error", () => {
            image.style.display = "none";
        });

        visual.appendChild(placeholder);
        visual.appendChild(image);

        const content = createElement("div", "product-content");

        const category = createElement(
            "span",
            "product-category",
            product.category || "Umum"
        );

        const name = createElement(
            "h3",
            "product-name",
            product.name
        );

        const divider = createElement("div", "product-divider");

        const bottom = createElement("div", "product-bottom");

        const priceLabel = createElement(
            "span",
            "product-price-label",
            "Harga Produk"
        );

        const price = createElement(
            "strong",
            "product-price",
            `Rp ${Number(product.price).toLocaleString("id-ID")}`
        );

        bottom.appendChild(priceLabel);
        bottom.appendChild(price);

        content.appendChild(category);
        content.appendChild(name);
        content.appendChild(divider);
        content.appendChild(bottom);

        card.appendChild(visual);
        card.appendChild(content);

        productGrid.appendChild(card);
    });
}

// Mengatur pagination
function renderPagination(pagination) {
    const totalPages = pagination.total_pages;

    paginationInfo.textContent =
        `Halaman ${pagination.current_page} dari ${totalPages} â€¢ ` +
        `${pagination.total_items} produk`;

    btnPrev.disabled = currentPage <= 1;
    btnNext.disabled =
        totalPages === 0 || currentPage >= totalPages;
}

// Tombol pencarian
function searchProducts() {
    currentSearch = searchInput.value.trim();
    currentPage = 1;
    loadProducts();
}

btnSearch.addEventListener("click", searchProducts);

searchInput.addEventListener("keydown", event => {
    if (event.key === "Enter") {
        searchProducts();
    }
});

// Tombol reset
btnReset.addEventListener("click", () => {
    searchInput.value = "";
    currentSearch = "";
    currentPage = 1;
    loadProducts();
});

// Halaman sebelumnya
btnPrev.addEventListener("click", () => {
    if (currentPage > 1) {
        currentPage--;
        loadProducts();
    }
});

// Halaman selanjutnya
btnNext.addEventListener("click", () => {
    currentPage++;
    loadProducts();
});

// Memuat katalog produk tanpa harus login
loadProducts();
