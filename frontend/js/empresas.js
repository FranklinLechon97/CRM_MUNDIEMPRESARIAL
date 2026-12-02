
"use strict";

// ======================================================
// CRM MUNDIEMPRESARIAL
// MÓDULO DE GESTIÓN DE EMPRESAS
// ======================================================

window.ModuloEmpresas = (() => {

    const API = "/api/empresas";

    let contenedor = null;
    let empresas = [];
    let busqueda = "";
    let filtroEstado = "todos";
    let cargando = false;
    let guardando = false;
    let errorCarga = "";

    // ==================================================
    // 1. ICONOS SVG
    // ==================================================

    const iconos = {

        building: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M9 21v-4h6v4M8 7h2M14 7h2M8 12h2M14 12h2"/>',

        plus: '<path d="M12 5v14M5 12h14"/>',

        check: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',

        power: '<path d="M12 2v10M18.4 6a9 9 0 1 1-12.8 0"/>',

        search: '<circle cx="11" cy="11" r="7"/><path d="m16 16 4 4"/>',

        edit: '<path d="m16 3 5 5M4 20l5-1L21 7l-5-5L4 14z"/>',

        eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>',

        close: '<path d="m6 6 12 12M18 6 6 18"/>',

        refresh: '<path d="M20 11a8 8 0 1 0-2 6M20 4v7h-7"/>',

        wallet: '<rect x="3" y="5" width="18" height="15" rx="3"/><path d="M3 9h18M16 13h5v4h-5z"/>',

        medical: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M12 7v10M7 12h10"/>',

        car: '<path d="m5 11 2-6h10l2 6M3 17v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4zM5 17v3M19 17v3"/>',

        legal: '<path d="M12 3v18M5 21h14M4 7h16M7 7l-4 8h8L7 7M17 7l-4 8h8l-4-8"/>'

    };

    function icono(nombre) {

        return `
            <svg viewBox="0 0 24 24"
                 fill="none"
                 stroke="currentColor"
                 stroke-width="1.7"
                 stroke-linecap="round"
                 stroke-linejoin="round"
                 aria-hidden="true">
                ${iconos[nombre] || iconos.building}
            </svg>
        `;

    }

    // ==================================================
    // 2. FUNCIONES AUXILIARES
    // ==================================================

    function escapar(valor) {

        return String(valor ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");

    }

    function buscarElemento(id) {

        return contenedor?.querySelector(`#${id}`);

    }

    function tienePermiso(codigo) {

        return window.ControlAccesos
            ?.tienePermiso(codigo) === true;

    }

    function tieneAcceso() {

        return window.ControlAccesos
            ?.puedeAccederModulo("Empresas") === true;

    }

    function colorValido(color) {

        return /^#[0-9a-fA-F]{6}$/.test(color || "")
            ? color
            : "#2563eb";

    }

    function obtenerIcono(codigo) {

        const lista = {

            mundicredit: "wallet",
            mundisalud: "medical",
            mundicars: "car",
            mundilegal: "legal"

        };

        return Object.hasOwn(lista, codigo)
            ? lista[codigo]
            : "building";

    }

    function iniciales(nombre) {

        return String(nombre || "Empresa")
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map(palabra => palabra.charAt(0).toUpperCase())
            .join("");

    }

    function formatearFecha(fecha) {

        if (!fecha) return "No disponible";

        const valor = new Date(fecha);

        if (Number.isNaN(valor.getTime())) {

            return "No disponible";

        }

        return new Intl.DateTimeFormat("es-EC", {

            dateStyle: "medium",
            timeStyle: "short",
            timeZone: "America/Guayaquil"

        }).format(valor);

    }

    // ==================================================
    // 3. COMUNICACIÓN CON EL BACKEND
    // ==================================================

    async function solicitar(ruta = "", opciones = {}) {

        const respuesta = await fetch(`${API}${ruta}`, {

            ...opciones,

            credentials: "same-origin",

            cache: "no-store",

            headers: {

                "Accept": "application/json",

                ...(opciones.body
                    ? { "Content-Type": "application/json" }
                    : {}),

                ...(opciones.headers || {})

            }

        });

        if (respuesta.status === 401) {

            window.location.replace("/login.html");

            throw new Error("La sesión ha expirado.");

        }

        const datos = await respuesta.json()
            .catch(() => ({}));

        if (!respuesta.ok) {

            throw new Error(
                datos.error ||
                "No se pudo completar la operación."
            );

        }

        return datos;

    }

    // ==================================================
    // 4. NOTIFICACIONES
    // ==================================================

    function notificar(mensaje, tipo = "success") {

        const zona = buscarElemento("empToastContainer");

        if (!zona) return;

        const aviso = document.createElement("div");

        aviso.className = `emp-toast emp-toast-${tipo}`;

        aviso.setAttribute("role", "status");

        aviso.innerHTML = `
            <div class="emp-toast-content">
                <strong>
                    ${tipo === "success"
                        ? "Operación exitosa"
                        : "Atención"}
                </strong>
                <p>${escapar(mensaje)}</p>
            </div>
        `;

        zona.appendChild(aviso);

        setTimeout(() => {

            aviso.remove();

        }, 4500);

    }

    // ==================================================
    // 5. ESTRUCTURA PRINCIPAL DEL MÓDULO
    // ==================================================

    function renderEstructura() {

        contenedor.innerHTML = `

            <div class="emp-module">

                <header class="emp-header">

                    <div class="emp-header-content">

                        <span class="emp-eyebrow">
                            Administración corporativa
                        </span>

                        <h2>Gestión de empresas</h2>

                        <p>
                            Administra la información y
                            disponibilidad de las empresas
                            del grupo empresarial.
                        </p>

                    </div>

                    <button type="button"
                            id="empNueva"
                            class="emp-btn emp-btn-primary"
                            ${tienePermiso("empresas.crear")
                                ? ""
                                : "hidden"}>

                        ${icono("plus")}
                        Nueva empresa

                    </button>

                </header>

                <section class="emp-stats">

                    <article class="emp-stat emp-stat-total">

                        <div class="emp-stat-icon">
                            ${icono("building")}
                        </div>

                        <div class="emp-stat-content">

                            <span class="emp-stat-label">
                                Total empresas
                            </span>

                            <strong id="empTotal"
                                    class="emp-stat-value">
                                —
                            </strong>

                            <span class="emp-stat-detail">
                                Empresas registradas
                            </span>

                        </div>

                    </article>

                    <article class="emp-stat emp-stat-active">

                        <div class="emp-stat-icon">
                            ${icono("check")}
                        </div>

                        <div class="emp-stat-content">

                            <span class="emp-stat-label">
                                Empresas activas
                            </span>

                            <strong id="empActivas"
                                    class="emp-stat-value">
                                —
                            </strong>

                            <span class="emp-stat-detail">
                                Disponibles para operar
                            </span>

                        </div>

                    </article>

                    <article class="emp-stat emp-stat-inactive">

                        <div class="emp-stat-icon">
                            ${icono("power")}
                        </div>

                        <div class="emp-stat-content">

                            <span class="emp-stat-label">
                                Empresas inactivas
                            </span>

                            <strong id="empInactivas"
                                    class="emp-stat-value">
                                —
                            </strong>

                            <span class="emp-stat-detail">
                                Acceso suspendido
                            </span>

                        </div>

                    </article>

                </section>

                <section class="emp-panel">

                    <div class="emp-panel-header">

                        <div class="emp-panel-title">

                            <h3>Empresas registradas</h3>

                            <p>
                                Consulta y administra
                                el catálogo empresarial.
                            </p>

                        </div>

                        <button type="button"
                                id="empActualizar"
                                class="emp-btn emp-btn-secondary">

                            ${icono("refresh")}
                            Actualizar

                        </button>

                    </div>

                    <div class="emp-toolbar">

                        <div class="emp-search">

                            ${icono("search")}

                            <input type="search"
                                   id="empBuscar"
                                   aria-label="Buscar empresa"
                                   placeholder="Buscar empresa..."
                                   autocomplete="off">

                        </div>

                        <div class="emp-filters">

                            <select id="empFiltro"
                                    aria-label="Filtrar por estado"
                                    class="emp-select">

                                <option value="todos">
                                    Todos los estados
                                </option>

                                <option value="activas">
                                    Activas
                                </option>

                                <option value="inactivas">
                                    Inactivas
                                </option>

                            </select>

                        </div>

                    </div>

                    <div class="emp-table-wrap">

                        <table class="emp-table">

                            <thead>

                                <tr>

                                    <th>Empresa</th>
                                    <th>Código</th>
                                    <th>Color</th>
                                    <th>Estado</th>
                                    <th>Acciones</th>

                                </tr>

                            </thead>

                            <tbody id="empTabla"></tbody>

                        </table>

                    </div>

                    <footer class="emp-panel-footer">

                        <span id="empResultado">
                            Cargando empresas...
                        </span>

                        <span>
                            CRM MUNDIEMPRESARIAL
                        </span>

                    </footer>

                </section>

                <div id="empModalContainer"></div>

                <div id="empToastContainer"
                     class="emp-toast-container"
                     aria-live="polite">
                </div>

            </div>

        `;

    }

    // ==================================================
    // 6. ACTUALIZAR INDICADORES
    // ==================================================

    function actualizarIndicadores() {

        const total = empresas.length;

        const activas = empresas.filter(
            empresa => empresa.activo === true
        ).length;

        const inactivas = total - activas;

        buscarElemento("empTotal").textContent =
            String(total).padStart(2, "0");

        buscarElemento("empActivas").textContent =
            String(activas).padStart(2, "0");

        buscarElemento("empInactivas").textContent =
            String(inactivas).padStart(2, "0");

    }

    // ==================================================
    // 7. FILTRAR EMPRESAS
    // ==================================================

    function filtrarEmpresas() {

        const texto = busqueda.trim().toLowerCase();

        return empresas.filter(empresa => {

            const coincideTexto = [

                empresa.nombre,
                empresa.codigo,
                empresa.descripcion

            ].some(valor =>

                String(valor || "")
                    .toLowerCase()
                    .includes(texto)

            );

            const coincideEstado =

                filtroEstado === "todos" ||

                (
                    filtroEstado === "activas" &&
                    empresa.activo === true
                ) ||

                (
                    filtroEstado === "inactivas" &&
                    empresa.activo === false
                );

            return coincideTexto && coincideEstado;

        });

    }

    // ==================================================
    // 8. RENDERIZAR TABLA
    // ==================================================

    function renderTabla() {

        const tabla = buscarElemento("empTabla");

        if (!tabla) return;

        if (cargando) {

            tabla.innerHTML = `

                <tr>
                    <td colspan="5">

                        <div class="emp-loading">

                            <div class="emp-spinner"></div>

                            <p>Cargando empresas...</p>

                        </div>

                    </td>
                </tr>

            `;

            return;

        }

        if (errorCarga) {

            tabla.innerHTML = `

                <tr>
                    <td colspan="5">

                        <div class="emp-empty">

                            <h3>No se pudieron cargar las empresas</h3>

                            <p>${escapar(errorCarga)}</p>

                        </div>

                    </td>
                </tr>

            `;

            buscarElemento("empResultado").textContent =
                "Información no disponible";

            return;

        }

        const lista = filtrarEmpresas();

        buscarElemento("empResultado").textContent =
            `Mostrando ${lista.length} de ${empresas.length} empresas`;

        if (lista.length === 0) {

            tabla.innerHTML = `

                <tr>
                    <td colspan="5">

                        <div class="emp-empty">

                            ${icono("building")}

                            <h3>No se encontraron empresas</h3>

                            <p>
                                Intenta cambiar los filtros
                                de búsqueda.
                            </p>

                        </div>

                    </td>
                </tr>

            `;

            return;

        }

        tabla.innerHTML = lista.map(empresa => {

            const color = colorValido(empresa.color);

            const activa = empresa.activo === true;

            const id = escapar(empresa.id);

            return `

                <tr>

                    <td>

                        <div class="emp-company">

                            <div class="emp-company-logo"
                                 data-color="${color}">

                                ${icono(
                                    obtenerIcono(empresa.codigo)
                                )}

                            </div>

                            <div class="emp-company-info">

                                <strong class="emp-company-name">
                                    ${escapar(empresa.nombre)}
                                </strong>

                                <span class="emp-company-description"
                                      title="${escapar(empresa.descripcion)}">

                                    ${escapar(
                                        empresa.descripcion ||
                                        "Sin descripción"
                                    )}

                                </span>

                            </div>

                        </div>

                    </td>

                    <td>

                        <span class="emp-code">
                            ${escapar(empresa.codigo)}
                        </span>

                    </td>

                    <td>

                        <div class="emp-color">

                            <span class="emp-color-dot"
                                  data-color="${color}">
                            </span>

                            ${escapar(color)}

                        </div>

                    </td>

                    <td>

                        <span class="emp-status ${
                            activa
                                ? "emp-status-active"
                                : "emp-status-inactive"
                        }">

                            ${activa ? "Activa" : "Inactiva"}

                        </span>

                    </td>

                    <td>

                        <div class="emp-actions">

                            <button type="button"
                                    class="emp-action emp-action-view"
                                    data-accion="ver"
                                    data-id="${id}"
                                    aria-label="Ver empresa"
                                    title="Ver empresa">

                                ${icono("eye")}

                            </button>

                            ${tienePermiso("empresas.editar")
                                ? `

                                    <button type="button"
                                            class="emp-action emp-action-edit"
                                            data-accion="editar"
                                            data-id="${id}"
                                            aria-label="Editar empresa"
                                            title="Editar empresa">

                                        ${icono("edit")}

                                    </button>

                                `
                                : ""
                            }

                            ${tienePermiso("empresas.estado")
                                ? `

                                    <button type="button"
                                            class="emp-action ${
                                                activa
                                                    ? "emp-action-disable"
                                                    : "emp-action-enable"
                                            }"
                                            data-accion="estado"
                                            data-id="${id}"
                                            aria-label="${
                                                activa
                                                    ? "Inactivar empresa"
                                                    : "Activar empresa"
                                            }"
                                            title="${
                                                activa
                                                    ? "Inactivar empresa"
                                                    : "Activar empresa"
                                            }">

                                        ${icono("power")}

                                    </button>

                                `
                                : ""
                            }

                        </div>

                    </td>

                </tr>

            `;

        }).join("");

        tabla.querySelectorAll("[data-color]")
            .forEach(elemento => {

                const color = colorValido(
                    elemento.dataset.color
                );

                elemento.style.setProperty(
                    "--emp-company-color",
                    color
                );

                elemento.style.setProperty(
                    "--emp-company-bg",
                    `${color}15`
                );

            });

    }

    // ==================================================
    // 9. CARGAR EMPRESAS DESDE POSTGRESQL
    // ==================================================

    async function cargarEmpresas() {

        if (cargando || !contenedor) return false;

        cargando = true;
        errorCarga = "";

        const boton = buscarElemento("empActualizar");

        if (boton) boton.disabled = true;

        renderTabla();

        try {

            const datos = await solicitar();

            if (!Array.isArray(datos.empresas)) {

                throw new Error(
                    "Respuesta de empresas no válida."
                );

            }

            empresas = datos.empresas;

            actualizarIndicadores();

            return true;

        } catch (error) {

            empresas = [];
            errorCarga = error.message;

            ["empTotal", "empActivas", "empInactivas"]
                .forEach(id => {

                    buscarElemento(id).textContent = "—";

                });

            notificar(error.message, "error");

            return false;

        } finally {

            cargando = false;

            if (boton) boton.disabled = false;

            renderTabla();

        }

    }

    // ==================================================
    // 10. CONTROL DE MODALES
    // ==================================================

    function cerrarModal() {

        if (guardando) return;

        const zona = buscarElemento("empModalContainer");

        if (zona) zona.replaceChildren();

    }

    function mostrarModal(contenido) {

        if (guardando) return;

        const zona = buscarElemento("empModalContainer");

        if (!zona) return;

        zona.innerHTML = `

            <div class="emp-modal-overlay">

                <section class="emp-modal"
                         role="dialog"
                         aria-modal="true"
                         aria-labelledby="empModalTitulo">

                    ${contenido}

                </section>

            </div>

        `;

        zona.querySelectorAll("[data-cerrar-modal]")
            .forEach(boton => {

                boton.addEventListener("click", cerrarModal);

            });

        const overlay = zona.querySelector(
            ".emp-modal-overlay"
        );

        overlay.addEventListener("click", evento => {

            if (evento.target === overlay) {

                cerrarModal();

            }

        });

        zona.querySelector(".emp-modal")
            .addEventListener("keydown", evento => {

                if (evento.key === "Escape") {

                    cerrarModal();

                }

            });

        zona.querySelector(
            "input:not([readonly]), button"
        )?.focus();

    }

    // ==================================================
    // 11. FORMULARIO DE REGISTRO Y EDICIÓN
    // ==================================================

    function abrirFormulario(empresa = null) {

        if (guardando) return;

        const editando = empresa !== null;

        const permiso = editando
            ? "empresas.editar"
            : "empresas.crear";

        if (!tienePermiso(permiso)) {

            notificar("No tienes permiso.", "error");

            return;

        }

        const color = colorValido(empresa?.color);

        mostrarModal(`

            <header class="emp-modal-header">

                <div>

                    <h3 id="empModalTitulo">

                        ${editando
                            ? "Editar empresa"
                            : "Nueva empresa"}

                    </h3>

                    <p>
                        Completa la información empresarial.
                    </p>

                </div>

                <button type="button"
                        class="emp-modal-close"
                        aria-label="Cerrar"
                        data-cerrar-modal>

                    ${icono("close")}

                </button>

            </header>

            <form id="empFormulario">

                <div class="emp-modal-body">

                    <div id="empFormError"
                         class="emp-alert emp-alert-error"
                         role="alert"
                         hidden>
                    </div>

                    <div class="emp-form-grid">

                        <div class="emp-field emp-field-full">

                            <label for="empNombre">
                                Nombre de la empresa
                                <span class="emp-required">*</span>
                            </label>

                            <input type="text"
                                   id="empNombre"
                                   maxlength="150"
                                   minlength="2"
                                   required
                                   value="${escapar(empresa?.nombre)}"
                                   placeholder="Ej. MundiCredit">

                        </div>

                        <div class="emp-field">

                            <label for="empCodigo">
                                Código empresarial
                                <span class="emp-required">*</span>
                            </label>

                            <input type="text"
                                   id="empCodigo"
                                   maxlength="50"
                                   minlength="2"
                                   pattern="[a-z0-9_\\-]{2,50}"
                                   required
                                   ${editando ? "readonly" : ""}
                                   value="${escapar(empresa?.codigo)}"
                                   placeholder="mundicredit">

                            <small>
                                El código no podrá modificarse
                                después del registro.
                            </small>

                        </div>

                        <div class="emp-field">

                            <label for="empColorTexto">
                                Color corporativo
                            </label>

                            <div class="emp-color-picker">

                                <input type="color"
                                       id="empColorPicker"
                                       aria-label="Seleccionar color"
                                       value="${color}">

                                <input type="text"
                                       id="empColorTexto"
                                       maxlength="7"
                                       pattern="#[0-9a-fA-F]{6}"
                                       required
                                       value="${color}">

                            </div>

                        </div>

                        <div class="emp-field emp-field-full">

                            <label for="empDescripcion">
                                Descripción
                            </label>

                            <textarea id="empDescripcion"
                                      maxlength="2000"
                                      placeholder="Describe los servicios de la empresa...">${escapar(empresa?.descripcion)}</textarea>

                        </div>

                        <div class="emp-field emp-field-full">

                            <label for="empLogo">
                                Ruta del logo
                            </label>

                            <input type="text"
                                   id="empLogo"
                                   maxlength="255"
                                   value="${escapar(empresa?.logo)}"
                                   placeholder="/assets/logos/empresa.png">

                            <small>
                                Campo opcional. La carga de
                                imágenes se incorporará posteriormente.
                            </small>

                        </div>

                    </div>

                    <div class="emp-preview">

                        <div id="empPreviewLogo"
                             class="emp-preview-logo">

                            ${escapar(
                                iniciales(empresa?.nombre)
                            )}

                        </div>

                        <div class="emp-preview-info">

                            <strong id="empPreviewNombre">

                                ${escapar(
                                    empresa?.nombre ||
                                    "Nombre de la empresa"
                                )}

                            </strong>

                            <small>Vista previa corporativa</small>

                        </div>

                    </div>

                </div>

                <footer class="emp-modal-footer">

                    <button type="button"
                            class="emp-btn emp-btn-secondary"
                            data-cerrar-modal>

                        Cancelar

                    </button>

                    <button type="submit"
                            id="empGuardar"
                            class="emp-btn emp-btn-primary">

                        ${editando
                            ? "Guardar cambios"
                            : "Registrar empresa"}

                    </button>

                </footer>

            </form>

        `);

        configurarFormulario(empresa);

    }

    // ==================================================
    // 12. EVENTOS DEL FORMULARIO
    // ==================================================

    function configurarFormulario(empresa) {

        const nombre = buscarElemento("empNombre");
        const codigo = buscarElemento("empCodigo");
        const picker = buscarElemento("empColorPicker");
        const textoColor = buscarElemento("empColorTexto");

        function actualizarPreview() {

            const logo = buscarElemento("empPreviewLogo");

            logo.textContent = iniciales(nombre.value);

            logo.style.setProperty(

                "--emp-company-color",

                colorValido(textoColor.value)

            );

            buscarElemento("empPreviewNombre")
                .textContent = nombre.value.trim() ||
                    "Nombre de la empresa";

        }

        nombre.addEventListener("input", () => {

            if (!empresa && !codigo.dataset.manual) {

                codigo.value = nombre.value

                    .normalize("NFD")

                    .replace(/[\u0300-\u036f]/g, "")

                    .toLowerCase()

                    .replace(/[^a-z0-9]/g, "")

                    .slice(0, 50);

            }

            actualizarPreview();

        });

        codigo.addEventListener("input", () => {

            codigo.dataset.manual = "true";

            codigo.value = codigo.value

                .toLowerCase()

                .replace(/[^a-z0-9_-]/g, "");

        });

        picker.addEventListener("input", () => {

            textoColor.value = picker.value;

            actualizarPreview();

        });

        textoColor.addEventListener("input", () => {

            if (/^#[0-9a-fA-F]{6}$/.test(textoColor.value)) {

                picker.value = textoColor.value;

                actualizarPreview();

            }

        });

        buscarElemento("empFormulario")
            .addEventListener("submit", evento => {

                evento.preventDefault();

                guardarEmpresa(empresa);

            });

        actualizarPreview();

    }

    // ==================================================
    // 13. GUARDAR EMPRESA
    // ==================================================

    async function guardarEmpresa(empresa) {

        if (guardando) return;

        const permiso = empresa
            ? "empresas.editar"
            : "empresas.crear";

        if (!tienePermiso(permiso)) {

            notificar("No tienes permiso.", "error");

            return;

        }

        const formulario = buscarElemento("empFormulario");

        if (!formulario?.reportValidity()) return;

        const boton = buscarElemento("empGuardar");

        const alerta = buscarElemento("empFormError");

        const textoOriginal = boton.textContent;

        const datos = {

            nombre: buscarElemento("empNombre")
                .value.trim(),

            codigo: buscarElemento("empCodigo")
                .value.trim().toLowerCase(),

            descripcion: buscarElemento("empDescripcion")
                .value.trim(),

            logo: buscarElemento("empLogo")
                .value.trim(),

            color: buscarElemento("empColorTexto")
                .value.trim()

        };

        guardando = true;

        boton.disabled = true;

        boton.textContent = "Guardando...";

        alerta.hidden = true;

        try {

            const resultado = await solicitar(

                empresa
                    ? `/${encodeURIComponent(empresa.id)}`
                    : "",

                {

                    method: empresa ? "PUT" : "POST",

                    body: JSON.stringify(datos)

                }

            );

            guardando = false;

            cerrarModal();

            notificar(

                resultado.mensaje ||
                "Empresa guardada correctamente."

            );

            await cargarEmpresas();

            informarCambio();

        } catch (error) {

            alerta.textContent = error.message;

            alerta.hidden = false;

        } finally {

            guardando = false;

            boton.disabled = false;

            boton.textContent = textoOriginal;

        }

    }

    // ==================================================
    // 14. VISUALIZAR INFORMACIÓN DE EMPRESA
    // ==================================================

    function verEmpresa(empresa) {

        mostrarModal(`

            <header class="emp-modal-header">

                <div>

                    <h3 id="empModalTitulo">
                        Información de empresa
                    </h3>

                    <p>Detalle del registro empresarial.</p>

                </div>

                <button type="button"
                        class="emp-modal-close"
                        aria-label="Cerrar"
                        data-cerrar-modal>

                    ${icono("close")}

                </button>

            </header>

            <div class="emp-modal-body">

                <div class="emp-form-grid">

                    <div class="emp-field emp-field-full">

                        <label>Nombre</label>

                        <input readonly
                               aria-label="Nombre"
                               value="${escapar(empresa.nombre)}">

                    </div>

                    <div class="emp-field">

                        <label>Código</label>

                        <input readonly
                               aria-label="Código"
                               value="${escapar(empresa.codigo)}">

                    </div>

                    <div class="emp-field">

                        <label>Estado</label>

                        <input readonly
                               aria-label="Estado"
                               value="${
                                   empresa.activo
                                       ? "Activa"
                                       : "Inactiva"
                               }">

                    </div>

                    <div class="emp-field emp-field-full">

                        <label>Descripción</label>

                        <textarea readonly
                                  aria-label="Descripción">${escapar(empresa.descripcion || "Sin descripción")}</textarea>

                    </div>

                    <div class="emp-field">

                        <label>Fecha de creación</label>

                        <input readonly
                               aria-label="Fecha de creación"
                               value="${escapar(
                                   formatearFecha(empresa.creado_en)
                               )}">

                    </div>

                    <div class="emp-field">

                        <label>Última actualización</label>

                        <input readonly
                               aria-label="Última actualización"
                               value="${escapar(
                                   formatearFecha(empresa.actualizado_en)
                               )}">

                    </div>

                    <div class="emp-field emp-field-full">

                        <label>Ruta del logo</label>

                        <input readonly
                               aria-label="Ruta del logo"
                               value="${escapar(empresa.logo || "Sin logo")}">

                    </div>

                </div>

            </div>

            <footer class="emp-modal-footer">

                <button type="button"
                        class="emp-btn emp-btn-secondary"
                        data-cerrar-modal>

                    Cerrar

                </button>

            </footer>

        `);

    }

    // ==================================================
    // 15. CONFIRMAR CAMBIO DE ESTADO
    // ==================================================

    function confirmarEstado(empresa) {

        if (!tienePermiso("empresas.estado")) return;

        const nuevoEstado = !empresa.activo;

        mostrarModal(`

            <header class="emp-modal-header">

                <div>

                    <h3 id="empModalTitulo">
                        Confirmar operación
                    </h3>

                    <p>Administración de empresas</p>

                </div>

                <button type="button"
                        class="emp-modal-close"
                        aria-label="Cerrar"
                        data-cerrar-modal>

                    ${icono("close")}

                </button>

            </header>

            <div class="emp-modal-body">

                <div id="empEstadoError"
                     class="emp-alert emp-alert-error"
                     role="alert"
                     hidden>
                </div>

                <div class="emp-confirm">

                    <div class="emp-confirm-icon ${
                        nuevoEstado ? "is-success" : ""
                    }">

                        ${icono(
                            nuevoEstado ? "check" : "power"
                        )}

                    </div>

                    <h3>

                        ¿${nuevoEstado
                            ? "Activar"
                            : "Inactivar"} empresa?

                    </h3>

                    <p>

                        La empresa
                        <strong>${escapar(empresa.nombre)}</strong>

                        ${nuevoEstado
                            ? "volverá a estar disponible para los usuarios autorizados."
                            : "dejará de estar disponible para nuevas selecciones. Su información histórica se conservará."
                        }

                    </p>

                </div>

            </div>

            <footer class="emp-modal-footer">

                <button type="button"
                        class="emp-btn emp-btn-secondary"
                        data-cerrar-modal>

                    Cancelar

                </button>

                <button type="button"
                        id="empConfirmarEstado"
                        class="emp-btn ${
                            nuevoEstado
                                ? "emp-btn-success"
                                : "emp-btn-danger"
                        }">

                    ${nuevoEstado
                        ? "Activar empresa"
                        : "Inactivar empresa"}

                </button>

            </footer>

        `);

        buscarElemento("empConfirmarEstado")
            .addEventListener("click", () => {

                cambiarEstado(empresa, nuevoEstado);

            });

    }

    // ==================================================
    // 16. ACTUALIZAR ESTADO EN POSTGRESQL
    // ==================================================

    async function cambiarEstado(empresa, activo) {

        if (
            guardando ||
            !tienePermiso("empresas.estado")
        ) return;

        const boton = buscarElemento("empConfirmarEstado");

        const alerta = buscarElemento("empEstadoError");

        const textoOriginal = boton.textContent;

        guardando = true;

        boton.disabled = true;

        boton.textContent = "Procesando...";

        alerta.hidden = true;

        try {

            const resultado = await solicitar(

                `/${encodeURIComponent(empresa.id)}/estado`,

                {

                    method: "PATCH",

                    body: JSON.stringify({ activo })

                }

            );

            guardando = false;

            cerrarModal();

            notificar(

                resultado.mensaje ||
                "Estado actualizado correctamente."

            );

            await cargarEmpresas();

            informarCambio();

        } catch (error) {

            alerta.textContent = error.message;

            alerta.hidden = false;

        } finally {

            guardando = false;

            boton.disabled = false;

            boton.textContent = textoOriginal;

        }

    }

    // ==================================================
    // 17. INFORMAR CAMBIOS AL DASHBOARD
    // ==================================================

    function informarCambio() {

        document.dispatchEvent(

            new CustomEvent("crm:empresas-actualizadas")

        );

    }

    // ==================================================
    // 18. REGISTRAR EVENTOS DEL MÓDULO
    // ==================================================

    function registrarEventos() {

        buscarElemento("empNueva")
            .addEventListener("click", () => {

                abrirFormulario();

            });

        buscarElemento("empActualizar")
            .addEventListener("click", cargarEmpresas);

        buscarElemento("empBuscar")
            .addEventListener("input", evento => {

                busqueda = evento.target.value;

                renderTabla();

            });

        buscarElemento("empFiltro")
            .addEventListener("change", evento => {

                filtroEstado = evento.target.value;

                renderTabla();

            });

        buscarElemento("empTabla")
            .addEventListener("click", evento => {

                const boton = evento.target.closest(
                    "[data-accion][data-id]"
                );

                if (!boton || guardando || cargando) return;

                const empresa = empresas.find(

                    item => String(item.id) === boton.dataset.id

                );

                if (!empresa) return;

                switch (boton.dataset.accion) {

                    case "ver":

                        verEmpresa(empresa);

                        break;

                    case "editar":

                        abrirFormulario(empresa);

                        break;

                    case "estado":

                        confirmarEstado(empresa);

                        break;

                }

            });

    }

    // ==================================================
    // 19. INICIALIZAR MÓDULO
    // ==================================================

    async function iniciar(destino) {

        if (!(destino instanceof HTMLElement)) {

            console.error(
                "Contenedor de Empresas no encontrado."
            );

            return;

        }

        if (cargando || guardando) return;

        contenedor = destino;

        if (!tieneAcceso()) {

            contenedor.textContent =
                "No tienes acceso al módulo de Empresas.";

            return;

        }

        empresas = [];
        busqueda = "";
        filtroEstado = "todos";
        errorCarga = "";

        renderEstructura();

        registrarEventos();

        await cargarEmpresas();

    }

    // ==================================================
    // 20. INTERFAZ PÚBLICA
    // ==================================================

    return Object.freeze({

        iniciar,

        actualizar: cargarEmpresas

    });

})();
