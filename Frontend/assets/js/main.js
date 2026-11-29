
import {
    fetchPaginatedProducts,
    createProductTransaction,
    deleteProductById
} from "./api_service.js";

// Pengaturan pagination
let currentPage = 1;
const perPage = 5;
let currentSearch = "";

// Mengambil elemen HTML
const transactionForm = document.getElementById("transaction-form");
const categoryName = document.getElementById("category_name");
const productName = document.getElementById("product_name");
const productPrice = document.getElementById("price");

const feedbackMsg = document.getElementById("feedback-msg");
const productTbody = document.getElementById("product-tbody");

const searchInput = document.getElementById("search-input");
const searchButton = document.getElementById("btn-search");
const resetButton = document.getElementById("btn-reset");

const paginationInfo = document.getElementById("pagination-info");
const prevButton = document.getElementById("btn-prev");
const nextButton = document.getElementById("btn-next");

// Format harga menjadi Rupiah
function formatRupiah(price) {
    return Number(price).toLocaleString("id-ID");
}

// Menampilkan pesan
function showFeedback(message, type) {
    feedbackMsg.textContent = message;
    feedbackMsg.className = type;
}

// Memuat katalog produk dari backend
async function loadCatalog() {
    productTbody.innerHTML = `
        <tr>
            <td colspan="5">Memuat data produk...</td>
        </tr>
    `;

    try {
        const envelope = await fetchPaginatedProducts(
            currentPage,
            perPage,
            currentSearch
        );

        const products = envelope.data || [];
        const pagination = envelope.pagination;

        renderProducts(products);
        renderPagination(pagination);

    } catch (error) {
        productTbody.innerHTML = `
            <tr>
                <td colspan="5">Gagal memuat produk: ${error.message}</td>
            </tr>
        `;

        paginationInfo.textContent = "Data pagination tidak tersedia.";
    }
}

// Menampilkan produk dalam tabel
function renderProducts(products) {
    productTbody.replaceChildren();

    if (products.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 5;
        cell.textContent = "Belum ada produk.";

        row.appendChild(cell);
        productTbody.appendChild(row);
        return;
    }

    products.forEach((product, index) => {
        const row = document.createElement("tr");

        const numberCell = document.createElement("td");
        numberCell.textContent = (currentPage - 1) * perPage + index + 1;

        const nameCell = document.createElement("td");
        nameCell.textContent = product.name;

        const categoryCell = document.createElement("td");
        categoryCell.textContent = product.category || "-";

        const priceCell = document.createElement("td");
        priceCell.textContent = `Rp ${formatRupiah(product.price)}`;

        const actionCell = document.createElement("td");

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.textContent = "Hapus";
        deleteButton.className = "btn-delete";
        deleteButton.dataset.id = product.id;

        actionCell.appendChild(deleteButton);

        row.append(
            numberCell,
            nameCell,
            categoryCell,
            priceCell,
            actionCell
        );

        productTbody.appendChild(row);
    });
}

// Menampilkan informasi pagination
function renderPagination(pagination) {
    if (!pagination) {
        paginationInfo.textContent = "Informasi halaman tidak tersedia.";
        return;
    }

    const totalPages = pagination.total_pages;

    paginationInfo.textContent =
        `Halaman ${pagination.current_page} dari ${totalPages} | ` +
        `Total produk: ${pagination.total_items}`;

    prevButton.disabled = currentPage <= 1;
    nextButton.disabled = currentPage >= totalPages || totalPages === 0;
}

// Menambahkan produk baru
transactionForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const payload = {
        category_name: categoryName.value.trim(),
        product_name: productName.value.trim(),
        price: Number(productPrice.value)
    };

    if (
        !payload.category_name ||
        !payload.product_name ||
        payload.price <= 0
    ) {
        showFeedback("Semua data harus diisi dengan benar.", "error");
        return;
    }

    try {
        const result = await createProductTransaction(payload);

        showFeedback(
            result.message || "Produk berhasil ditambahkan!",
            "success"
        );

        transactionForm.reset();
        currentPage = 1;

        await loadCatalog();

    } catch (error) {
        showFeedback(error.message, "error");
    }
});

// Menghapus produk berdasarkan ID
productTbody.addEventListener("click", async function(event) {
    if (!event.target.classList.contains("btn-delete")) {
        return;
    }

    const id = event.target.dataset.id;

    if (!confirm("Apakah kamu yakin ingin menghapus produk ini?")) {
        return;
    }

    try {
        await deleteProductById(id);

        showFeedback("Produk berhasil dihapus!", "success");

        await loadCatalog();

    } catch (error) {
        showFeedback(error.message, "error");
    }
});

// Melakukan pencarian produk
function searchProducts() {
    currentSearch = searchInput.value.trim();
    currentPage = 1;
    loadCatalog();
}

searchButton.addEventListener("click", searchProducts);

searchInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        event.preventDefault();
        searchProducts();
    }
});

// Mereset pencarian
resetButton.addEventListener("click", function() {
    searchInput.value = "";
    currentSearch = "";
    currentPage = 1;

    loadCatalog();
});

// Tombol halaman sebelumnya
prevButton.addEventListener("click", function() {
    if (currentPage > 1) {
        currentPage--;
        loadCatalog();
    }
});

// Tombol halaman berikutnya
nextButton.addEventListener("click", function() {
    currentPage++;
    loadCatalog();
});

// Memuat katalog saat halaman dibuka
loadCatalog();
