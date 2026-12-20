
import {
    fetchPaginatedProducts,
    loginUser,
    registerUser
} from "./api_service.js";

// ========================================
// PENGATURAN KATALOG
// ========================================

let currentPage = 1;
const perPage = 5;
let currentSearch = "";

const productGrid = document.getElementById("product-grid");
const searchInput = document.getElementById("search-input");
const searchButton = document.getElementById("btn-search");
const resetButton = document.getElementById("btn-reset");

const paginationInfo = document.getElementById("pagination-info");
const prevButton = document.getElementById("btn-prev");
const nextButton = document.getElementById("btn-next");
const catalogStatus = document.getElementById("catalog-status");

// ========================================
// ELEMEN LOGIN DAN REGISTER
// ========================================

const loginModal = document.getElementById("login-modal");
const registerModal = document.getElementById("register-modal");

const loginForm = document.getElementById("login-form");
const registerForm = document.getElementById("register-form");

const loginMessage = document.getElementById("login-message");
const registerMessage = document.getElementById("register-message");

const btnOpenLogin = document.getElementById("btn-open-login");
const btnOpenRegister = document.getElementById("btn-open-register");

const btnSwitchRegister = document.getElementById("switch-to-register");
const btnSwitchLogin = document.getElementById("switch-to-login");

// ========================================
// FORMAT HARGA
// ========================================

function formatRupiah(price) {
    return Number(price).toLocaleString("id-ID");
}

// ========================================
// POPUP LOGIN DAN REGISTER
// ========================================

function openModal(modal) {
    if (!modal) return;

    closeAllModals();

    modal.classList.add("active");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
}

function closeModal(modal) {
    if (!modal) return;

    modal.classList.remove("active");
    modal.setAttribute("aria-hidden", "true");

    if (
        !loginModal.classList.contains("active") &&
        !registerModal.classList.contains("active")
    ) {
        document.body.classList.remove("modal-open");
    }
}

function closeAllModals() {
    closeModal(loginModal);
    closeModal(registerModal);
}

btnOpenLogin.addEventListener("click", () => {
    openModal(loginModal);
});

btnOpenRegister.addEventListener("click", () => {
    openModal(registerModal);
});

btnSwitchRegister.addEventListener("click", () => {
    openModal(registerModal);
});

btnSwitchLogin.addEventListener("click", () => {
    openModal(loginModal);
});

// Tombol tutup popup
document.querySelectorAll("[data-close-modal]").forEach(button => {
    button.addEventListener("click", closeAllModals);
});

// Klik area luar popup
document.querySelectorAll(".auth-modal").forEach(modal => {
    modal.addEventListener("click", event => {
        if (event.target === modal) {
            closeModal(modal);
        }
    });
});

// Tutup popup dengan tombol Escape
document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
        closeAllModals();
    }
});

// ========================================
// LOGIN
// ========================================

loginForm.addEventListener("submit", async event => {
    event.preventDefault();

    loginMessage.textContent = "";
    loginMessage.className = "auth-message";

    const payload = {
        username: document.getElementById("login-username").value.trim(),
        password: document.getElementById("login-password").value
    };

    if (!payload.username || !payload.password) {
        loginMessage.textContent = "Username dan password wajib diisi.";
        loginMessage.classList.add("error");
        return;
    }

    const submitButton = loginForm.querySelector(
        'button[type="submit"]'
    );

    submitButton.disabled = true;
    submitButton.textContent = "Memproses...";

    try {
        const result = await loginUser(payload);

        const token = result.access_token;
        const user = result.data;

        if (!token) {
            throw new Error("Token login tidak ditemukan.");
        }

        localStorage.setItem("access_token", token);
        localStorage.setItem("user_data", JSON.stringify(user));

        loginMessage.textContent = "Login berhasil!";
        loginMessage.classList.add("success");

        // Admin diarahkan ke dashboard
        if (user && user.role === "admin") {
            window.location.href = "./admin.html";
            return;
        }

        // User biasa tetap di halaman utama
        closeAllModals();
        loginForm.reset();

        alert("Login berhasil! Selamat datang di TaniKatalog.");

        updateNavigationAfterLogin();

    } catch (error) {
        loginMessage.textContent = error.message;
        loginMessage.classList.add("error");

    } finally {
        submitButton.disabled = false;
        submitButton.textContent = "Login Sekarang →";
    }
});

// ========================================
// REGISTER
// ========================================

registerForm.addEventListener("submit", async event => {
    event.preventDefault();

    registerMessage.textContent = "";
    registerMessage.className = "auth-message";

    const payload = {
        username: document.getElementById("register-username").value.trim(),
        email: document.getElementById("register-email").value.trim(),
        password: document.getElementById("register-password").value
    };

    if (
        payload.username.length < 4 ||
        payload.username.length > 30
    ) {
        registerMessage.textContent =
            "Username harus terdiri dari 4 sampai 30 karakter.";

        registerMessage.classList.add("error");
        return;
    }

    if (payload.password.length < 8) {
        registerMessage.textContent =
            "Password minimal terdiri dari 8 karakter.";

        registerMessage.classList.add("error");
        return;
    }

    const submitButton = registerForm.querySelector(
        'button[type="submit"]'
    );

    submitButton.disabled = true;
    submitButton.textContent = "Mendaftarkan...";

    try {
        const result = await registerUser(payload);

        registerForm.reset();

        closeAllModals();
        openModal(loginModal);

        loginMessage.textContent =
            result.message || "Registrasi berhasil! Silakan login.";

        loginMessage.className = "auth-message success";

    } catch (error) {
        registerMessage.textContent = error.message;
        registerMessage.classList.add("error");

    } finally {
        submitButton.disabled = false;
        submitButton.textContent = "Daftar Sekarang →";
    }
});

// ========================================
// UPDATE NAVBAR SETELAH LOGIN
// ========================================


function updateNavigationAfterLogin() {
    const userData = localStorage.getItem("user_data");
    const token = localStorage.getItem("access_token");

    if (!userData || !token) return;

    try {
        const user = JSON.parse(userData);

        // Tampilkan informasi akun
        btnOpenLogin.textContent = user.username
            ? `Akun: ${user.username}`
            : "Sudah Login";

        btnOpenLogin.disabled = true;

        // Tombol kedua berubah menjadi logout
        btnOpenRegister.textContent = "Keluar";
        btnOpenRegister.onclick = () => {
            const confirmed = confirm("Apakah kamu yakin ingin logout?");

            if (confirmed) {
                localStorage.removeItem("access_token");
                localStorage.removeItem("user_data");
                window.location.reload();
            }
        };

    } catch (error) {
        console.error("Data pengguna tidak valid:", error);

        localStorage.removeItem("access_token");
        localStorage.removeItem("user_data");
    }
}


// ========================================
// MEMUAT KATALOG PUBLIK
// ========================================

async function loadCatalog() {
    productGrid.innerHTML = `
        <div class="product-loading">
            Memuat data produk...
        </div>
    `;

    catalogStatus.textContent = "Mengambil data produk...";

    try {
        const result = await fetchPaginatedProducts(
            currentPage,
            perPage,
            currentSearch
        );

        const products = result.data || [];
        const pagination = result.pagination;

        renderProducts(products);
        renderPagination(pagination);

        catalogStatus.textContent =
            `Menampilkan ${products.length} produk pada halaman ini.`;

    } catch (error) {
        productGrid.innerHTML = `
            <div class="product-empty">
                Gagal memuat katalog: ${error.message}
            </div>
        `;

        catalogStatus.textContent = "Katalog tidak dapat dimuat.";
        paginationInfo.textContent = "Informasi halaman tidak tersedia.";

        prevButton.disabled = true;
        nextButton.disabled = true;
    }
}

// ========================================
// MENAMPILKAN KARTU PRODUK
// ========================================

function renderProducts(products) {
    productGrid.replaceChildren();

    if (!products || products.length === 0) {
        const emptyMessage = document.createElement("div");

        emptyMessage.className = "product-empty";
        emptyMessage.textContent = "Produk belum tersedia.";

        productGrid.appendChild(emptyMessage);
        return;
    }

    products.forEach(product => {
        const card = document.createElement("article");
        card.className = "product-card";

        const image = document.createElement("div");
        image.className = "product-image";
        image.textContent = "🌾";

        const content = document.createElement("div");
        content.className = "product-content";

        const category = document.createElement("span");
        category.className = "product-category";
        category.textContent = product.category || "Umum";

        const name = document.createElement("h3");
        name.className = "product-name";
        name.textContent = product.name;

        const price = document.createElement("p");
        price.className = "product-price";
        price.textContent = `Rp ${formatRupiah(product.price)}`;

        content.append(category, name, price);
        card.append(image, content);

        productGrid.appendChild(card);
    });
}

// ========================================
// PAGINATION
// ========================================

function renderPagination(pagination) {
    if (!pagination) {
        paginationInfo.textContent =
            "Informasi halaman tidak tersedia.";

        prevButton.disabled = true;
        nextButton.disabled = true;
        return;
    }

    const totalPages = pagination.total_pages;

    paginationInfo.textContent =
        `Halaman ${pagination.current_page} dari ${totalPages} | ` +
        `Total produk: ${pagination.total_items}`;

    prevButton.disabled = currentPage <= 1;

    nextButton.disabled =
        currentPage >= totalPages || totalPages === 0;
}

// ========================================
// PENCARIAN PRODUK
// ========================================

function searchProducts() {
    currentSearch = searchInput.value.trim();
    currentPage = 1;

    loadCatalog();
}

searchButton.addEventListener("click", searchProducts);

searchInput.addEventListener("keydown", event => {
    if (event.key === "Enter") {
        event.preventDefault();
        searchProducts();
    }
});

// ========================================
// RESET PENCARIAN
// ========================================

resetButton.addEventListener("click", () => {
    searchInput.value = "";
    currentSearch = "";
    currentPage = 1;

    loadCatalog();
});

// ========================================
// HALAMAN SEBELUMNYA
// ========================================

prevButton.addEventListener("click", () => {
    if (currentPage > 1) {
        currentPage--;
        loadCatalog();
    }
});

// ========================================
// HALAMAN SELANJUTNYA
// ========================================

nextButton.addEventListener("click", () => {
    currentPage++;
    loadCatalog();
});

// ========================================
// INISIALISASI HALAMAN
// ========================================

updateNavigationAfterLogin();
loadCatalog();
