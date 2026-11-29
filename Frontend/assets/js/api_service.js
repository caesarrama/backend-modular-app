
const BASE_URL = "http://127.0.0.1:5000/api/v1";

// Fungsi umum untuk request ke backend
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

// Mengambil data produk dengan pagination dan pencarian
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

// Menambahkan produk beserta kategori
export function createProductTransaction(payload) {
    return request(`${BASE_URL}/advanced/products/transaction-demo`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
    });
}

// Menghapus produk berdasarkan ID
export function deleteProductById(id) {
    return request(`${BASE_URL}/products/${id}`, {
        method: "DELETE"
    });
}

// Menambahkan produk melalui API CRUD
export function createProduct(payload) {
    return request(`${BASE_URL}/products`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
    });
}

// Memperbarui produk melalui API CRUD
export function updateProduct(id, payload) {
    return request(`${BASE_URL}/products/${id}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
    });
}
