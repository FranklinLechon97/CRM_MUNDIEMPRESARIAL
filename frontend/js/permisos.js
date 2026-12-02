
"use strict";

// ======================================================
// CRM MUNDIEMPRESARIAL
// MÓDULO DE ROLES Y PERMISOS
// ======================================================

window.ModuloPermisos = (() => {

    // ==================================================
    // 1. CONFIGURACIÓN
    // ==================================================

    const API = {
        permisos: "/api/roles/permisos",
        auditoria: "/api/roles/auditoria"
    };

    const estado = {
        permisos: [],
        auditoria: [],
        roles: [],
        busqueda: "",
        modulo: "",
        busquedaAuditoria: "",
        pestana: "matriz",
        cargando: false,
        guardando: false
    };

    let contenedor = null;

    // ==================================================
    // 2. ICONOS SVG
    // ==================================================

    const iconos = {

        shield: '<path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11z"/><path d="m9 12 2 2 4-4"/>',

        users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',

        key: '<circle cx="8" cy="15" r="5"/><path d="m12 11 9-9M18 5l3 3M15 8l3 3"/>',

        history: '<path d="M3 12a9 9 0 1 0 9-9 9 9 0 0 0-6.7 3M3 3v6h6"/><path d="M12 7v5l3 2"/>',

        search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',

        refresh: '<path d="M20 7v5h-5M4 17v-5h5"/><path d="M6 7a7 7 0 0 1 12-1l2 6M4 12l2 6a7 7 0 0 0 12-1"/>',

        lock: '<rect x="5" y="11" width="14" height="11" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',

        arrow: '<path d="M4 12h16m-6-6 6 6-6 6"/>',

        check: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',

        alert: '<circle cx="12" cy="12" r="9"/><path d="M12 8v4m0 4h.01"/>',

        table: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 9v12M15 9v12"/>',

        empty: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M8 10h8m-8 4h5"/>'

    };

    function icono(nombre) {

        return `
            <svg
                xmlns="http://www.w3.org/2000/svg"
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

    // ==================================================
    // 3. FUNCIONES AUXILIARES
    // ==================================================

    function escapar(valor) {

        return String(valor ?? "").replace(
            /[&<>"']/g,
            caracter => ({
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;"
            })[caracter]
        );

    }

    function normalizar(valor) {

        return String(valor ?? "")
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLowerCase()
            .trim();

    }

    function capitalizar(valor) {

        const texto = String(valor ?? "");

        return texto.charAt(0).toUpperCase()
            + texto.slice(1);

    }

    function fechaFormateada(valor) {

        if (!valor) return "—";

        const fecha = new Date(valor);

        if (Number.isNaN(fecha.getTime())) {
            return "—";
        }

        return new Intl.DateTimeFormat("es-EC", {
            dateStyle: "short",
            timeStyle: "medium",
            timeZone: "America/Guayaquil"
        }).format(fecha);

    }

    function elemento(selector) {

        return contenedor?.querySelector(selector);

    }

    // ==================================================
    // 4. COMUNICACIÓN CON EL BACKEND
    // ==================================================

    async function solicitar(url, opciones = {}) {

        const respuesta = await fetch(url, {

            ...opciones,

            credentials: "same-origin",

            cache: "no-store",

            headers: {
                "Content-Type": "application/json",
                ...(opciones.headers || {})
            }

        });

        const datos = await respuesta.json().catch(() => ({}));

        if (respuesta.status === 401) {

            window.location.href = "/login.html";

            throw new Error("La sesión ha expirado.");

        }

        if (!respuesta.ok) {

            throw new Error(
                datos.error ||
                "No se pudo completar la solicitud."
            );

        }

        return datos;

    }

    // ==================================================
    // 5. NOTIFICACIONES
    // ==================================================

    function notificar(mensaje, tipo = "success") {

        if (!contenedor) return;

        const zona = elemento(".rp-toast-container");

        if (!zona) return;

        const aviso = document.createElement("div");

        aviso.className = `rp-toast rp-toast-${tipo}`;

        aviso.setAttribute(
            "role",
            tipo === "error" ? "alert" : "status"
        );

        aviso.innerHTML = `
            ${icono(tipo === "success" ? "check" : "alert")}
            <span>${escapar(mensaje)}</span>
        `;

        zona.appendChild(aviso);

        setTimeout(() => aviso.remove(), 4500);

    }

    // ==================================================
    // 6. ESTRUCTURA PRINCIPAL DEL MÓDULO
    // ==================================================

    function renderizarEstructura() {

        contenedor.innerHTML = `

            <section class="rp-module">

                <header class="rp-header">

                    <div class="rp-header-info">

                        <div class="rp-header-icon">
                            ${icono("shield")}
                        </div>

                        <div>

                            <h2>Roles y Permisos</h2>

                            <p>
                                Administración de accesos y
                                seguridad del sistema
                            </p>

                        </div>

                    </div>

                    <button
                        type="button"
                        class="rp-button rp-button-secondary"
                        id="rpActualizar"
                    >
                        ${icono("refresh")}
                        Actualizar
                    </button>

                </header>

                <div class="rp-stats">

                    ${tarjeta(
                        "shield",
                        "blue",
                        "rpTotalPermisos",
                        "Permisos registrados"
                    )}

                    ${tarjeta(
                        "users",
                        "green",
                        "rpTotalRoles",
                        "Roles del sistema"
                    )}

                    ${tarjeta(
                        "key",
                        "purple",
                        "rpTotalHabilitados",
                        "Permisos habilitados"
                    )}

                    ${tarjeta(
                        "history",
                        "orange",
                        "rpTotalAuditoria",
                        "Registros recientes"
                    )}

                </div>

                <div class="rp-panel">

                    <nav class="rp-tabs">

                        <button
                            type="button"
                            class="rp-tab active"
                            data-rp-tab="matriz"
                            aria-pressed="true"
                        >
                            ${icono("table")}
                            Matriz de permisos
                        </button>

                        <button
                            type="button"
                            class="rp-tab"
                            data-rp-tab="auditoria"
                            aria-pressed="false"
                        >
                            ${icono("history")}
                            Historial de auditoría
                        </button>

                    </nav>

                    <!-- MATRIZ DE PERMISOS -->

                    <section
                        class="rp-tab-content"
                        id="rpMatriz"
                    >

                        <div class="rp-toolbar">

                            <div class="rp-search">

                                ${icono("search")}

                                <input
                                    type="search"
                                    id="rpBuscar"
                                    aria-label="Buscar permisos"
                                    placeholder="Buscar permiso o código..."
                                    autocomplete="off"
                                >

                            </div>

                            <select
                                class="rp-select"
                                id="rpFiltroModulo"
                                aria-label="Filtrar por módulo"
                            >
                                <option value="">
                                    Todos los módulos
                                </option>
                            </select>

                        </div>

                        <div id="rpContenidoMatriz"></div>

                        <div class="rp-security-note">

                            ${icono("lock")}

                            <div>

                                <strong>
                                    Protección administrativa
                                </strong>

                                <br>

                                Los permisos del administrador
                                no pueden modificarse.
                                Cada cambio realizado queda
                                registrado en el historial.

                            </div>

                        </div>

                        <footer class="rp-footer">

                            <span id="rpCantidadPermisos">
                                Cargando permisos...
                            </span>

                            <span>
                                CRM MUNDIEMPRESARIAL
                            </span>

                        </footer>

                    </section>

                    <!-- HISTORIAL DE AUDITORÍA -->

                    <section
                        class="rp-tab-content"
                        id="rpAuditoria"
                        hidden
                    >

                        <div class="rp-toolbar">

                            <div class="rp-search">

                                ${icono("search")}

                                <input
                                    type="search"
                                    id="rpBuscarAuditoria"
                                    aria-label="Buscar auditoría"
                                    placeholder="Buscar usuario, rol o permiso..."
                                    autocomplete="off"
                                >

                            </div>

                        </div>

                        <div id="rpContenidoAuditoria"></div>

                        <footer class="rp-footer">

                            <span id="rpCantidadAuditoria">
                                Cargando historial...
                            </span>

                            <span>
                                Últimos 200 registros
                            </span>

                        </footer>

                    </section>

                </div>

                <div
                    class="rp-toast-container"
                    aria-live="polite"
                ></div>

            </section>

        `;

    }

    function tarjeta(icon, color, id, titulo) {

        return `

            <article class="rp-stat">

                <div class="rp-stat-icon rp-stat-${color}">
                    ${icono(icon)}
                </div>

                <strong
                    class="rp-stat-value"
                    id="${id}"
                >—</strong>

                <span class="rp-stat-label">
                    ${escapar(titulo)}
                </span>

            </article>

        `;

    }

    // ==================================================
    // 7. INDICADORES
    // ==================================================

    function actualizarIndicadores() {

        const habilitados = estado.permisos.reduce(
            (total, permiso) => {

                if (!permiso.activo) return total;

                return total + [

                    permiso.administrador,
                    permiso.supervisor,
                    permiso.asesor

                ].filter(valor => valor === true).length;

            },
            0
        );

        elemento("#rpTotalPermisos").textContent =
            estado.permisos.length;

        elemento("#rpTotalRoles").textContent =
            estado.roles.length;

        elemento("#rpTotalHabilitados").textContent =
            habilitados;

        elemento("#rpTotalAuditoria").textContent =
            estado.auditoria.length;

    }

    // ==================================================
    // 8. FILTROS
    // ==================================================

    function cargarFiltroModulos() {

        const modulos = [...new Set(

            estado.permisos
                .map(permiso => permiso.modulo)
                .filter(Boolean)

        )].sort((a, b) => a.localeCompare(b, "es"));

        const selector = elemento("#rpFiltroModulo");

        selector.innerHTML = `

            <option value="">
                Todos los módulos
            </option>

            ${modulos.map(modulo => `

                <option value="${escapar(modulo)}">
                    ${escapar(capitalizar(modulo))}
                </option>

            `).join("")}

        `;

        if (!modulos.includes(estado.modulo)) {
            estado.modulo = "";
        }

        selector.value = estado.modulo;

    }

    function filtrarPermisos() {

        const busqueda = normalizar(estado.busqueda);

        return estado.permisos.filter(permiso => {

            const texto = normalizar([

                permiso.nombre,
                permiso.codigo,
                permiso.modulo,
                permiso.descripcion

            ].join(" "));

            const coincideBusqueda =
                texto.includes(busqueda);

            const coincideModulo =
                !estado.modulo ||
                permiso.modulo === estado.modulo;

            return coincideBusqueda && coincideModulo;

        });

    }

    // ==================================================
    // 9. INTERRUPTORES
    // ==================================================

    function interruptor(permiso, rol) {

        const bloqueado =
            rol === "administrador" ||
            !permiso.activo ||
            estado.guardando ||
            estado.cargando;

        return `

            <div class="rp-switch-group">

                <label class="rp-switch">

                    <input
                        type="checkbox"
                        role="switch"
                        data-rp-permiso="${escapar(permiso.codigo)}"
                        data-rp-rol="${escapar(rol)}"
                        aria-label="${escapar(
                            permiso.nombre + " - " + rol
                        )}"
                        ${permiso[rol] === true ? "checked" : ""}
                        ${bloqueado ? "disabled" : ""}
                    >

                    <span class="rp-switch-track"></span>

                </label>

                ${rol === "administrador" ? `

                    <span
                        class="rp-lock"
                        title="Permiso protegido"
                    >
                        ${icono("lock")}
                    </span>

                ` : ""}

            </div>

        `;

    }

    // ==================================================
    // 10. MATRIZ DE PERMISOS
    // ==================================================

    function renderizarMatriz() {

        const permisos = filtrarPermisos();

        const zona = elemento("#rpContenidoMatriz");

        elemento("#rpCantidadPermisos").textContent =
            `Mostrando ${permisos.length} de ` +
            `${estado.permisos.length} permisos`;

        if (permisos.length === 0) {

            zona.innerHTML = mensajeVacio(
                "No se encontraron permisos."
            );

            return;

        }

        zona.innerHTML = `

            <div class="rp-table-wrapper">

                <table class="rp-table">

                    <thead>

                        <tr>
                            <th>Permiso</th>
                            <th>Módulo</th>
                            <th class="rp-center">Administrador</th>
                            <th class="rp-center">Supervisor</th>
                            <th class="rp-center">Asesor</th>
                        </tr>

                    </thead>

                    <tbody>

                        ${permisos.map(permiso => `

                            <tr>

                                <td>

                                    <span class="rp-permission-name">
                                        ${escapar(permiso.nombre)}
                                    </span>

                                    <span class="rp-permission-code">
                                        ${escapar(permiso.codigo)}
                                    </span>

                                    ${!permiso.activo ? `

                                        <span class="rp-status rp-status-inactive">
                                            Permiso inactivo
                                        </span>

                                    ` : ""}

                                </td>

                                <td>

                                    <span class="rp-module-label">
                                        ${escapar(
                                            capitalizar(permiso.modulo)
                                        )}
                                    </span>

                                </td>

                                <td class="rp-center">
                                    ${interruptor(
                                        permiso,
                                        "administrador"
                                    )}
                                </td>

                                <td class="rp-center">
                                    ${interruptor(
                                        permiso,
                                        "supervisor"
                                    )}
                                </td>

                                <td class="rp-center">
                                    ${interruptor(
                                        permiso,
                                        "asesor"
                                    )}
                                </td>

                            </tr>

                        `).join("")}

                    </tbody>

                </table>

            </div>

        `;

    }

    // ==================================================
    // 11. ACTUALIZAR UN PERMISO
    // ==================================================

    async function cambiarPermiso(control) {

        const codigo = control.dataset.rpPermiso;

        const rol = control.dataset.rpRol;

        const permitido = control.checked;

        const permiso = estado.permisos.find(
            item => item.codigo === codigo
        );

        if (!permiso) return;

        const valorAnterior = permiso[rol];

        if (
            estado.guardando ||
            estado.cargando ||
            !permiso.activo ||
            !["supervisor", "asesor"].includes(rol)
        ) {

            control.checked = valorAnterior;

            return;

        }

        const accion = permitido
            ? "habilitar"
            : "deshabilitar";

        const confirmar = window.confirm(

            `¿Desea ${accion} el permiso ` +
            `"${permiso.nombre}" para el rol ` +
            `"${capitalizar(rol)}"?`

        );

        if (!confirmar) {

            control.checked = valorAnterior;

            return;

        }

        estado.guardando = true;

        elemento("#rpActualizar").disabled = true;

        renderizarMatriz();

        try {

            const resultado = await solicitar(
                API.permisos,
                {
                    method: "PUT",
                    body: JSON.stringify({
                        rol,
                        codigo,
                        permitido
                    })
                }
            );

            permiso[rol] =
                resultado.permiso.permitido;

            actualizarIndicadores();

            notificar(
                resultado.mensaje ||
                "Permiso actualizado correctamente."
            );

            try {

                await cargarAuditoria();

            } catch (errorAuditoria) {

                notificar(
                    "Permiso guardado. No se pudo refrescar el historial.",
                    "error"
                );

            }

        } catch (error) {

            permiso[rol] = valorAnterior;

            notificar(error.message, "error");

            // Recuperar el estado real del servidor
            // si la respuesta de guardado fue interrumpida.

            try {

                await cargarPermisos();

            } catch (errorConsulta) {

                notificar(
                    "Actualice el módulo para confirmar el estado del permiso.",
                    "error"
                );

            }

        } finally {

            estado.guardando = false;

            elemento("#rpActualizar").disabled = false;

            renderizarMatriz();

        }

    }

    // ==================================================
    // 12. HISTORIAL DE AUDITORÍA
    // ==================================================

    function etiquetaEstado(valor) {

        if (valor === null || valor === undefined) {

            return `
                <span class="rp-status rp-status-neutral">
                    Sin registro
                </span>
            `;

        }

        return `

            <span class="rp-status ${
                valor
                    ? "rp-status-active"
                    : "rp-status-inactive"
            }">

                ${valor ? "Habilitado" : "Deshabilitado"}

            </span>

        `;

    }

    function renderizarAuditoria() {

        const busqueda = normalizar(
            estado.busquedaAuditoria
        );

        const registros = estado.auditoria.filter(
            registro => {

                const texto = normalizar([

                    registro.usuario,
                    registro.rol_afectado,
                    registro.permiso,
                    registro.codigo_permiso,
                    registro.modulo

                ].join(" "));

                return texto.includes(busqueda);

            }
        );

        const zona = elemento("#rpContenidoAuditoria");

        elemento("#rpCantidadAuditoria").textContent =
            `${registros.length} de ` +
            `${estado.auditoria.length} registros recientes`;

        if (registros.length === 0) {

            zona.innerHTML = mensajeVacio(
                "No se encontraron registros de auditoría."
            );

            return;

        }

        zona.innerHTML = `

            <div class="rp-table-wrapper">

                <table class="rp-table">

                    <thead>

                        <tr>
                            <th>Fecha y hora</th>
                            <th>Responsable</th>
                            <th>Rol afectado</th>
                            <th>Permiso</th>
                            <th>Modificación</th>
                        </tr>

                    </thead>

                    <tbody>

                        ${registros.map(registro => `

                            <tr>

                                <td>

                                    <span class="rp-audit-date">

                                        ${escapar(
                                            fechaFormateada(
                                                registro.fecha
                                            )
                                        )}

                                    </span>

                                </td>

                                <td>

                                    <strong>
                                        ${escapar(registro.usuario)}
                                    </strong>

                                </td>

                                <td>

                                    <span class="rp-module-label">

                                        ${escapar(
                                            capitalizar(
                                                registro.rol_afectado
                                            )
                                        )}

                                    </span>

                                </td>

                                <td>

                                    <span class="rp-permission-name">
                                        ${escapar(registro.permiso)}
                                    </span>

                                    <span class="rp-permission-code">
                                        ${escapar(
                                            registro.codigo_permiso
                                        )}
                                    </span>

                                </td>

                                <td>

                                    <div class="rp-audit-change">

                                        ${etiquetaEstado(
                                            registro.valor_anterior
                                        )}

                                        ${icono("arrow")}

                                        ${etiquetaEstado(
                                            registro.valor_nuevo
                                        )}

                                    </div>

                                </td>

                            </tr>

                        `).join("")}

                    </tbody>

                </table>

            </div>

        `;

    }

    // ==================================================
    // 13. ESTADOS DE CARGA
    // ==================================================

    function mensajeVacio(mensaje) {

        return `

            <div class="rp-empty">

                ${icono("empty")}

                <span>${escapar(mensaje)}</span>

            </div>

        `;

    }

    function mensajeCarga() {

        return `

            <div class="rp-loading">

                <span class="rp-spinner"></span>

                <span>Cargando información...</span>

            </div>

        `;

    }

    // ==================================================
    // 14. CARGAR INFORMACIÓN
    // ==================================================

    async function cargarPermisos() {

        const datos = await solicitar(API.permisos);

        estado.permisos = datos.permisos || [];

        estado.roles = datos.roles || [];

        cargarFiltroModulos();

        actualizarIndicadores();

        renderizarMatriz();

    }

    async function cargarAuditoria() {

        const datos = await solicitar(API.auditoria);

        estado.auditoria = datos.auditoria || [];

        actualizarIndicadores();

        renderizarAuditoria();

    }

    async function cargarTodo() {

        if (estado.cargando || estado.guardando) return;

        estado.cargando = true;

        elemento("#rpActualizar").disabled = true;

        elemento("#rpContenidoMatriz").innerHTML =
            mensajeCarga();

        elemento("#rpContenidoAuditoria").innerHTML =
            mensajeCarga();

        try {

            const resultados = await Promise.allSettled([

                cargarPermisos(),

                cargarAuditoria()

            ]);

            if (resultados[0].status === "rejected") {

                elemento("#rpContenidoMatriz").innerHTML =
                    mensajeVacio(
                        resultados[0].reason.message
                    );

                elemento("#rpCantidadPermisos").textContent =
                    "No se pudieron cargar los permisos";

            }

            if (resultados[1].status === "rejected") {

                elemento("#rpContenidoAuditoria").innerHTML =
                    mensajeVacio(
                        resultados[1].reason.message
                    );

                elemento("#rpCantidadAuditoria").textContent =
                    "No se pudo cargar el historial";

            }

            if (resultados.some(
                resultado => resultado.status === "rejected"
            )) {

                notificar(
                    "No se pudo cargar toda la información.",
                    "error"
                );

            }

        } finally {

            estado.cargando = false;

            elemento("#rpActualizar").disabled = false;

            contenedor.querySelectorAll(
                "[data-rp-permiso]"
            ).forEach(control => {

                const permiso = estado.permisos.find(
                    item =>
                        item.codigo === control.dataset.rpPermiso
                );

                control.disabled =
                    control.dataset.rpRol === "administrador" ||
                    !permiso?.activo;

            });

        }

    }

    // ==================================================
    // 15. NAVEGACIÓN ENTRE PESTAÑAS
    // ==================================================

    function cambiarPestana(pestana) {

        estado.pestana = pestana;

        contenedor.querySelectorAll(
            "[data-rp-tab]"
        ).forEach(boton => {

            const activa =
                boton.dataset.rpTab === pestana;

            boton.classList.toggle("active", activa);

            boton.setAttribute(
                "aria-pressed",
                String(activa)
            );

        });

        elemento("#rpMatriz").hidden =
            pestana !== "matriz";

        elemento("#rpAuditoria").hidden =
            pestana !== "auditoria";

    }

    // ==================================================
    // 16. EVENTOS
    // ==================================================

    function registrarEventos() {

        elemento("#rpActualizar")
            .addEventListener("click", cargarTodo);

        elemento("#rpBuscar")
            .addEventListener("input", evento => {

                estado.busqueda = evento.target.value;

                if (!estado.cargando) {
                    renderizarMatriz();
                }

            });

        elemento("#rpFiltroModulo")
            .addEventListener("change", evento => {

                estado.modulo = evento.target.value;

                if (!estado.cargando) {
                    renderizarMatriz();
                }

            });

        elemento("#rpBuscarAuditoria")
            .addEventListener("input", evento => {

                estado.busquedaAuditoria =
                    evento.target.value;

                if (!estado.cargando) {
                    renderizarAuditoria();
                }

            });

        contenedor.querySelectorAll(
            "[data-rp-tab]"
        ).forEach(boton => {

            boton.addEventListener("click", () => {

                cambiarPestana(
                    boton.dataset.rpTab
                );

            });

        });

        elemento("#rpContenidoMatriz")
            .addEventListener("change", evento => {

                const control = evento.target;

                if (
                    control.matches(
                        "input[data-rp-permiso][data-rp-rol]"
                    )
                ) {

                    cambiarPermiso(control);

                }

            });

    }

    // ==================================================
    // 17. INICIALIZAR MÓDULO
    // ==================================================

    async function iniciar(destino) {

        const nuevoContenedor =
            typeof destino === "string"
                ? document.querySelector(destino)
                : destino;

        if (!nuevoContenedor) {

            console.error(
                "No se encontró el contenedor de Roles y Permisos."
            );

            return;

        }

        if (estado.cargando || estado.guardando) return;

        contenedor = nuevoContenedor;

        estado.permisos = [];
        estado.auditoria = [];
        estado.roles = [];
        estado.busqueda = "";
        estado.modulo = "";
        estado.busquedaAuditoria = "";
        estado.pestana = "matriz";

        renderizarEstructura();

        registrarEventos();

        await cargarTodo();

    }

    // ==================================================
    // 18. INTERFAZ PÚBLICA
    // ==================================================

    return {

        iniciar,

        actualizar: cargarTodo

    };

})();
