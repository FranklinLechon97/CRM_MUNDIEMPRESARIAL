
"use strict";

document.addEventListener("DOMContentLoaded", () => {

    const form = document.getElementById("loginForm");
    const correo = document.getElementById("correo");
    const password = document.getElementById("password");
    const togglePassword = document.getElementById("togglePassword");
    const loginButton = document.getElementById("loginButton");
    const loginMessage = document.getElementById("loginMessage");

    // ======================================
    // MOSTRAR Y OCULTAR CONTRASEÑA
    // ======================================

    togglePassword.addEventListener("click", () => {

        const visible = password.type === "password";

        password.type = visible ? "text" : "password";

        togglePassword.textContent =
            visible ? "Ocultar" : "Mostrar";

        togglePassword.setAttribute(
            "aria-label",
            visible ? "Ocultar contraseña" : "Mostrar contraseña"
        );

    });

    // ======================================
    // INICIAR SESIÓN
    // ======================================

    form.addEventListener("submit", async (event) => {

        event.preventDefault();

        loginMessage.hidden = true;

        loginButton.disabled = true;
        loginButton.textContent = "Verificando credenciales...";

        try {

            const response = await fetch("/api/auth/login", {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                credentials: "same-origin",

                body: JSON.stringify({
                    correo: correo.value.trim(),
                    password: password.value
                })

            });

            const data = await response.json();

            if (!response.ok) {

                throw new Error(
                    data.error || "No se pudo iniciar sesión."
                );

            }

            loginButton.textContent = "Acceso correcto";

            window.location.replace("/pages/dashboard.html");

        } catch (error) {

            loginMessage.hidden = false;
            loginMessage.textContent = error.message;

            loginButton.disabled = false;
            loginButton.textContent = "Iniciar sesión →";

        }

    });

    loginButton.disabled = false;

});
