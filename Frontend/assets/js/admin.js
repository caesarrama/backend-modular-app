
import {
    fetchPaginatedProducts,
    createProduct,
    updateProduct,
    deleteProductById,
    verifyAdmin,
    logoutUser
} from "./api_service.js";

// Pengaturan halaman
let currentPage = 1;
const perPage = 5;
let currentSearch = "";
let editingProductId = null;

// Mengambil elemen HTML
const productForm = document.getElementById("product-form");
const categoryInput = document.getElementById("category_name");
const nameInput = document.getElementById("product_name");
const priceInput = document.getElementById("price");

const formTitle = document.getElementById("form-title");
const btnSubmit = document.getElementById("btn-submit");
const btnCancel = document.getElementById("btn-cancel");

const productTbody = document.getElementById("product-tbody");
const feedbackMsg = document.getElementById("feedback-msg");

const searchInput = document.getElementById("search-input");
const btnSearch = document.getElementById("btn-search");
const btnReset = document.getElementById("btn-reset");

const btnPrev = document.getElementById("btn-prev");
const btnNext = document.getElementById("btn-next");
const paginationInfo = document.getElementById("pagination-info");

// Tombol logout
const btnLogout = document.getElementById("btn-logout");

btnLogout.addEventListener("click", () => {
    const confirmed = confirm("Apakah kamu yakin ingin logout?");

    if (confirmed) {
        logoutUser();
    }
});

// Menampilkan pesan
function showFeedback(message, type) {
    feedbackMsg.textContent = message;
    feedbackMsg.className = type;
}

// Mengambil data produk
async function loadProducts() {
    productTbody.innerHTML = `
        <tr>
            <td colspan="5">Memuat data produk...</td>
        </tr>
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
        productTbody.innerHTML = `
            <tr>
                <td colspan="5">${error.message}</td>
            </tr>
        `;

        paginationInfo.textContent = "Gagal memuat data";
    }
}

// Menampilkan produk ke tabel
function renderProducts(products) {
    productTbody.innerHTML = "";

    if (!products || products.length === 0) {
        productTbody.innerHTML = `
            <tr>
                <td colspan="5">Produk tidak ditemukan</td>
            </tr>
        `;
        return;
    }

    products.forEach((product, index) => {
        const row = document.createElement("tr");

        const number = (currentPage - 1) * perPage + index + 1;

        const values = [
            number,
            product.name,
            product.category,
            `Rp ${Number(product.price).toLocaleString("id-ID")}`
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        const actionCell = document.createElement("td");

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.type = "button";
        editButton.className = "btn-edit";
        editButton.dataset.id = product.id;

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Hapus";
        deleteButton.type = "button";
        deleteButton.className = "btn-delete";
        deleteButton.dataset.id = product.id;

        actionCell.append(editButton, deleteButton);
        row.appendChild(actionCell);

        productTbody.appendChild(row);
    });
}

// Mengatur pagination
function renderPagination(pagination) {
    paginationInfo.textContent =
        `Halaman ${pagination.current_page} dari ${pagination.total_pages} ` +
        `(${pagination.total_items} produk)`;

    btnPrev.disabled = currentPage <= 1;

    btnNext.disabled =
        currentPage >= pagination.total_pages;
}

// Menambahkan dan memperbarui produk
productForm.addEventListener("submit", async event => {
    event.preventDefault();

    const payload = {
        name: nameInput.value.trim(),
        category_name: categoryInput.value.trim(),
        price: Number(priceInput.value)
    };

    if (
        !payload.name ||
        !payload.category_name ||
        !Number.isFinite(payload.price) ||
        payload.price <= 0
    ) {
        showFeedback("Semua data harus diisi dengan benar", "error");
        return;
    }

    try {
        if (editingProductId === null) {
            await createProduct(payload);
            showFeedback("Produk berhasil ditambahkan", "success");
        } else {
            await updateProduct(editingProductId, payload);
            showFeedback("Produk berhasil diperbarui", "success");
        }

        resetForm();
        currentPage = 1;
        await loadProducts();

    } catch (error) {
        showFeedback(error.message, "error");
    }
});

// Mengisi form ketika tombol Edit diklik
productTbody.addEventListener("click", async event => {
    const editButton = event.target.closest(".btn-edit");
    const deleteButton = event.target.closest(".btn-delete");

    if (editButton) {
        const id = Number(editButton.dataset.id);

        try {
            const result = await fetchPaginatedProducts(
                1,
                100,
                ""
            );

            const product = result.data.find(item => item.id === id);

            if (!product) {
                showFeedback("Produk tidak ditemukan", "error");
                return;
            }

            editingProductId = product.id;

            nameInput.value = product.name;
            categoryInput.value = product.category;
            priceInput.value = product.price;

            formTitle.textContent = "Edit Produk";
            btnSubmit.textContent = "Simpan Perubahan";
            btnCancel.hidden = false;

            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });

        } catch (error) {
            showFeedback(error.message, "error");
        }
    }

    // Menghapus produk
    if (deleteButton) {
        const id = Number(deleteButton.dataset.id);

        const confirmed = confirm(
            "Apakah kamu yakin ingin menghapus produk ini?"
        );

        if (!confirmed) return;

        try {
            await deleteProductById(id);

            showFeedback("Produk berhasil dihapus", "success");

            await loadProducts();

        } catch (error) {
            showFeedback(error.message, "error");
        }
    }
});

// Membatalkan edit
function resetForm() {
    productForm.reset();

    editingProductId = null;

    formTitle.textContent = "Tambah Produk";
    btnSubmit.textContent = "Simpan Produk";
    btnCancel.hidden = true;
}

btnCancel.addEventListener("click", resetForm);

// Pencarian
btnSearch.addEventListener("click", () => {
    currentSearch = searchInput.value.trim();
    currentPage = 1;
    loadProducts();
});

searchInput.addEventListener("keydown", event => {
    if (event.key === "Enter") {
        currentSearch = searchInput.value.trim();
        currentPage = 1;
        loadProducts();
    }
});

// Reset pencarian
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

// Memverifikasi akses admin sebelum memuat halaman
const isAdmin = await verifyAdmin();

if (isAdmin) {
    loadProducts();
}
