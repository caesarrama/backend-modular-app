
import { loginUser } from "./api_service.js";

const loginForm = document.getElementById("loginForm");
const loginMessage = document.getElementById("loginMessage");
const loginButton = document.getElementById("loginButton");

loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;

    loginMessage.textContent = "";
    loginButton.disabled = true;
    loginButton.textContent = "Memproses...";

    try {
        const result = await loginUser({
            username: username,
            password: password
        });

        // Simpan JWT ke localStorage
        localStorage.setItem("access_token", result.access_token);

        // Simpan informasi pengguna
        localStorage.setItem(
            "user_data",
            JSON.stringify(result.data)
        );

        loginMessage.textContent = "Login berhasil! Mengalihkan halaman...";

        // Arahkan berdasarkan role
        if (result.data.role === "admin") {
            window.location.href = "./admin.html";
        } else {
            window.location.href = "./user.html";
        }

    } catch (error) {
        loginMessage.textContent = error.message;
    } finally {
        loginButton.disabled = false;
        loginButton.textContent = "Login";
    }
});
