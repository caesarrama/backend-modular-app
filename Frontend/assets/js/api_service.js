
const BASE_URL = "http://127.0.0.1:5000/api/v1";

// =========================================
// LOGIN
// =========================================

export async function loginUser(payload) {
    const response = await fetch(`${BASE_URL}/auth/login`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "Login gagal");
    }

    return result;
}


// =========================================
// REGISTER
// =========================================

export async function registerUser(payload) {
    const response = await fetch(`${BASE_URL}/auth/register`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "Registrasi gagal");
    }

    return result;
}


// =========================================
// VERIFIKASI ADMIN
// =========================================

export async function verifyAdmin() {
    const token = localStorage.getItem("access_token");

    if (!token) {
        window.location.href = "./login.html";
        return false;
    }

    try {
        const response = await fetch(`${BASE_URL}/auth/admin-only`, {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        if (response.status === 401 || response.status === 403) {
            localStorage.removeItem("access_token");
            localStorage.removeItem("user_data");

            window.location.href = "./index.html";
            return false;
        }

        return response.ok;

    } catch (error) {
        console.error("Gagal memverifikasi admin:", error);
        return false;
    }
}


// =========================================
// VERIFIKASI LOGIN
// =========================================

export async function verifyLogin() {
    const token = localStorage.getItem("access_token");

    if (!token) {
        return false;
    }

    try {
        const response = await fetch(`${BASE_URL}/auth/admin-only`, {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        if (response.status === 401) {
            localStorage.removeItem("access_token");
            localStorage.removeItem("user_data");
            return false;
        }

        return response.ok || response.status === 403;

    } catch (error) {
        console.error("Gagal memverifikasi login:", error);
        return false;
    }
}


// =========================================
// REQUEST DENGAN JWT
// =========================================

async function authFetch(url, options = {}) {
    const token = localStorage.getItem("access_token");

    if (!token) {
        localStorage.removeItem("access_token");
        localStorage.removeItem("user_data");

        window.location.href = "./login.html";

        throw new Error("Silakan login terlebih dahulu.");
    }

    const headers = new Headers(options.headers || {});

    headers.set("Authorization", `Bearer ${token}`);

    const response = await fetch(url, {
        ...options,
        headers
    });

    // Jika token tidak valid atau sesi berakhir
    if (response.status === 401) {
        localStorage.removeItem("access_token");
        localStorage.removeItem("user_data");

        window.location.href = "./login.html";

        throw new Error(
            "Sesi login berakhir. Silakan login kembali."
        );
    }

    return response;
}


// =========================================
// REQUEST PUBLIK TANPA JWT
// =========================================

async function request(url, options = {}) {
    const response = await fetch(url, options);

    const result = await response.json();

    if (!response.ok) {
        throw new Error(
            result.message || "Terjadi kesalahan pada server"
        );
    }

    return result;
}


// =========================================
// REQUEST KHUSUS DENGAN JWT
// =========================================

async function authRequest(url, options = {}) {
    const response = await authFetch(url, options);

    const result = await response.json();

    if (!response.ok) {
        throw new Error(
            result.message || "Terjadi kesalahan pada server"
        );
    }

    return result;
}


// =========================================
// MENGAMBIL DATA PRODUK PUBLIK
// =========================================

export function fetchPaginatedProducts(page = 1, perPage = 5, search = "") {
    const params = new URLSearchParams({
        page: page,
        per_page: perPage,
        search: search
    });

    return request(
        `${BASE_URL}/advanced/products?${params.toString()}`
    );
}


// =========================================
// TRANSAKSI PRODUK
// =========================================

export function createProductTransaction(payload) {
    return authRequest(`${BASE_URL}/advanced/products/transaction-demo`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
    });
}


// =========================================
// TAMBAH PRODUK
// =========================================

export function createProduct(payload) {
    return authRequest(`${BASE_URL}/products`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
    });
}


// =========================================
// EDIT PRODUK
// =========================================

export function updateProduct(id, payload) {
    return authRequest(`${BASE_URL}/products/${id}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
    });
}


// =========================================
// HAPUS PRODUK
// =========================================

export function deleteProductById(id) {
    return authRequest(`${BASE_URL}/products/${id}`, {
        method: "DELETE"
    });
}


// =========================================
// LOGOUT
// =========================================

export function logoutUser() {
    localStorage.removeItem("access_token");
    localStorage.removeItem("user_data");

    window.location.href = "./login.html";
}

