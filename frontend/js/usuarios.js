
"use strict";

// =====================================================
// CRM EMPRESARIAL
// MÓDULO DE GESTIÓN DE USUARIOS
// ETAPA DE DISEÑO
// =====================================================

document.addEventListener("DOMContentLoaded", async () => {

    // =================================================
    // 1. ICONOS SVG
    // =================================================

    const iconos = {

        users: `
            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/>
            <circle cx="9" cy="7" r="4"/>
            <path d="M22 21v-2a4 4 0 0 0-3-3.87"/>
            <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
        `,

        "user-check": `
            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/>
            <circle cx="9" cy="7" r="4"/>
            <path d="m16 11 2 2 4-4"/>
        `,

        "user-x": `
            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/>
            <circle cx="9" cy="7" r="4"/>
            <path d="m17 8 5 5"/>
            <path d="m22 8-5 5"/>
        `,

        contact: `
            <rect x="3" y="3" width="18" height="18" rx="3"/>
            <circle cx="12" cy="10" r="3"/>
            <path d="M7 18v-1a5 5 0 0 1 10 0v1"/>
        `,

        search: `
            <circle cx="11" cy="11" r="8"/>
            <path d="m21 21-4.35-4.35"/>
        `,

        plus: `
            <path d="M12 5v14"/>
            <path d="M5 12h14"/>
        `,

        refresh: `
            <path d="M20 7v5h-5"/>
            <path d="M4 17v-5h5"/>
            <path d="M6 7a8 8 0 0 1 14 5"/>
            <path d="M18 17a8 8 0 0 1-14-5"/>
        `,

        eye: `
            <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/>
            <circle cx="12" cy="12" r="3"/>
        `,

        edit: `
            <path d="m16 3 5 5"/>
            <path d="m4 15 12-12 5 5L9 20l-6 1 1-6Z"/>
        `,

        key: `
            <circle cx="8" cy="15" r="5"/>
            <path d="m12 11 9-9"/>
            <path d="m18 5 3 3"/>
        `,

        power: `
            <path d="M12 2v10"/>
            <path d="M5 5a9 9 0 1 0 14 0"/>
        `

    };

    function icono(nombre) {

        return `
            <svg
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.8"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
            >
                ${iconos[nombre] || ""}
            </svg>
        `;

    }

    document.querySelectorAll("[data-icon]").forEach(elemento => {

        elemento.innerHTML = icono(elemento.dataset.icon);

    });

    // =================================================
    // 2. ELEMENTOS DEL DOM
    // =================================================

    const obtener = id => document.getElementById(id);

    const btnNuevo = obtener("btnNuevoUsuario");
    const btnActualizar = obtener("btnActualizarUsuarios");

    const modal = obtener("modalUsuario");
    const form = obtener("formUsuario");

    const btnCerrar = obtener("cerrarModalUsuario");
    const btnCancelar = obtener("cancelarUsuario");
    const btnGuardar = obtener("guardarUsuario");

    const nombre = obtener("nombreUsuario");
    const correo = obtener("correoUsuario");
    const password = obtener("passwordUsuario");
    const confirmarPassword = obtener("confirmarPassword");
    const rol = obtener("rolUsuario");

    const errorUsuario = obtener("errorUsuario");
    const notificaciones = obtener("notificacionesUsuarios");
    const resultado = obtener("resultadoUsuarios");

    const pagina = document.querySelector(".usr-page");

    let usuarioActual = null;
    let focoAnterior = null;
    let overflowAnterior = "";

    // =================================================
    // 3. NOTIFICACIONES
    // =================================================

    function notificar(mensaje, tipo = "info") {

        const toast = document.createElement("div");

        toast.className = "usr-toast";

        if (tipo === "error") {

            toast.classList.add("usr-toast-error");

        }

        toast.textContent = mensaje;

        notificaciones.appendChild(toast);

        setTimeout(() => {

            toast.remove();

        }, 4500);

    }

    function mostrarError(mensaje) {

        errorUsuario.textContent = mensaje;
        errorUsuario.hidden = false;

    }

    function limpiarError() {

        errorUsuario.textContent = "";
        errorUsuario.hidden = true;

    }

    // =================================================
    // 4. CONTROL DE PERMISOS GENERALES
    // =================================================

    function tienePermiso(codigo) {

        return window.ControlAccesos?.tienePermiso(codigo) === true;

    }

    async function cargarAccesos() {

        try {

            if (!window.ControlAccesos) {

                throw new Error(
                    "No se pudo cargar el controlador de accesos."
                );

            }

            const cargado = await window.ControlAccesos.cargar();

            if (!cargado) {

                throw new Error(
                    "No se pudieron verificar los permisos."
                );

            }

            usuarioActual = window.ControlAccesos.obtenerUsuario();

            if (!usuarioActual || !tienePermiso("usuarios.ver")) {

                window.location.replace("/pages/dashboard.html");

                return false;

            }

            return true;

        } catch (error) {

            resultado.textContent = "Acceso no disponible";

            notificar(error.message, "error");

            return false;

        }

    }

    // =================================================
    // 5. CONFIGURAR INTERFAZ SEGÚN EL ROL
    // =================================================

    function configurarAcciones() {

        btnNuevo.innerHTML = `
            ${icono("plus")}
            Nuevo usuario
        `;

        btnActualizar.innerHTML = `
            ${icono("refresh")}
            Actualizar
        `;

        btnNuevo.disabled = !tienePermiso("usuarios.crear");

        btnNuevo.hidden = !tienePermiso("usuarios.crear");

        // No existe todavía conexión con la API de usuarios.

        btnActualizar.disabled = true;

        // El supervisor no podrá crear administradores.

        const opcionAdministrador = rol.querySelector(
            'option[value="administrador"]'
        );

        if (opcionAdministrador) {

            opcionAdministrador.disabled =
                usuarioActual.rol !== "administrador";

            opcionAdministrador.hidden =
                usuarioActual.rol !== "administrador";

        }

    }

    // =================================================
    // 6. ABRIR FORMULARIO
    // =================================================

    function abrirFormulario() {

        if (!tienePermiso("usuarios.crear")) {

            notificar(
                "No tienes permisos para crear usuarios.",
                "error"
            );

            return;

        }

        form.reset();

        limpiarError();

        btnGuardar.disabled = true;

        obtener("tituloModalUsuario").textContent =
            "Nuevo usuario";

        focoAnterior = document.activeElement;

        overflowAnterior = document.body.style.overflow;

        modal.hidden = false;

        pagina.inert = true;

        document.body.style.overflow = "hidden";

        nombre.focus();

    }

    // =================================================
    // 7. CERRAR FORMULARIO
    // =================================================

    function cerrarFormulario() {

        if (modal.hidden) return;

        modal.hidden = true;

        pagina.inert = false;

        document.body.style.overflow = overflowAnterior;

        form.reset();

        limpiarError();

        btnGuardar.disabled = true;

        focoAnterior?.focus();

    }

    // =================================================
    // 8. EMPRESAS SELECCIONADAS
    // =================================================

    function obtenerEmpresasSeleccionadas() {

        return Array.from(

            form.querySelectorAll(
                'input[name="empresas"]:checked'
            )

        ).map(elemento => elemento.value);

    }

    // =================================================
    // 9. VALIDACIÓN VISUAL DEL FORMULARIO
    // =================================================

    function validarFormulario() {

        limpiarError();

        if (nombre.value.trim().length < 3) {

            mostrarError(
                "Ingrese los nombres y apellidos."
            );

            return false;

        }

        if (!correo.value.trim() || !correo.validity.valid) {

            mostrarError(
                "Ingrese un correo electrónico válido."
            );

            return false;

        }

        if (password.value.length < 8) {

            mostrarError(
                "La contraseña debe tener mínimo 8 caracteres."
            );

            return false;

        }

        if (new TextEncoder().encode(password.value).length > 72) {

            mostrarError(
                "La contraseña supera la longitud permitida."
            );

            return false;

        }

        if (password.value !== confirmarPassword.value) {

            mostrarError(
                "Las contraseñas no coinciden."
            );

            return false;

        }

        if (!["administrador", "supervisor", "asesor"].includes(rol.value)) {

            mostrarError(
                "Seleccione un rol válido."
            );

            return false;

        }

        if (
            rol.value === "administrador" &&
            usuarioActual?.rol !== "administrador"
        ) {

            mostrarError(
                "No tienes autorización para asignar este rol."
            );

            return false;

        }

        if (obtenerEmpresasSeleccionadas().length === 0) {

            mostrarError(
                "Seleccione al menos una empresa."
            );

            return false;

        }

        return true;

    }

    // =================================================
    // 10. CONTROL DEL FORMULARIO
    // =================================================

    form.addEventListener("input", () => {

        limpiarError();

        // Guardar permanece deshabilitado durante el diseño.

        btnGuardar.disabled = true;

    });

    confirmarPassword.addEventListener("blur", () => {

        if (
            confirmarPassword.value &&
            password.value !== confirmarPassword.value
        ) {

            mostrarError(
                "Las contraseñas no coinciden."
            );

        }

    });

    form.addEventListener("submit", event => {

        event.preventDefault();

        if (!validarFormulario()) return;

        notificar(
            "Formulario validado. Registro pendiente de conexión."
        );

    });

    // =================================================
    // 11. EVENTOS DEL MODAL
    // =================================================

    btnNuevo.addEventListener("click", abrirFormulario);

    btnCerrar.addEventListener("click", cerrarFormulario);

    btnCancelar.addEventListener("click", cerrarFormulario);

    modal.addEventListener("click", event => {

        if (event.target === modal) {

            cerrarFormulario();

        }

    });

    document.addEventListener("keydown", event => {

        if (modal.hidden) return;

        if (event.key === "Escape") {

            cerrarFormulario();

            return;

        }

        // Mantener el foco dentro del formulario.

        if (event.key === "Tab") {

            const elementos = Array.from(

                modal.querySelectorAll(
                    'button:not(:disabled), input:not(:disabled), select:not(:disabled), a[href]'
                )

            ).filter(elemento => elemento.getClientRects().length > 0);

            if (!elementos.length) return;

            const primero = elementos[0];

            const ultimo = elementos[elementos.length - 1];

            if (event.shiftKey && document.activeElement === primero) {

                event.preventDefault();

                ultimo.focus();

            } else if (!event.shiftKey && document.activeElement === ultimo) {

                event.preventDefault();

                primero.focus();

            }

        }

    });

    // =================================================
    // 12. PROTECCIÓN AL REGRESAR CON EL NAVEGADOR
    // =================================================

    window.addEventListener("pageshow", event => {

        if (event.persisted) {

            window.location.reload();

        }

    });

    // =================================================
    // 13. INICIALIZACIÓN
    // =================================================

    resultado.textContent = "Verificando permisos...";

    const accesoValido = await cargarAccesos();

    if (!accesoValido) return;

    configurarAcciones();

    resultado.textContent =
        "Diseño disponible · Datos pendientes de conexión";

});
