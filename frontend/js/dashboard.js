"use strict";

// =====================================================
// CRM EMPRESARIAL
// DASHBOARD, SESIONES Y SELECTOR MULTIEMPRESA
// =====================================================

document.addEventListener("DOMContentLoaded", async () => {

    // =================================================
    // ICONOS SVG LOCALES
    // =================================================

    const icons = {

        dashboard: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',

        chat: '<path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8z"/>',

        calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',

        users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M22 21v-2a4 4 0 0 0-3-3.9"/><circle cx="9" cy="7" r="4"/><path d="M16 3.1a4 4 0 0 1 0 7.8"/>',

        user: '<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2"/>',

        check: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',

        assign: '<path d="M3 7h18l-4-4M21 17H3l4 4M21 7l-4 4M3 17l4-4"/>',

        activity: '<path d="M3 12h4l3-8 4 16 3-8h4"/>',

        tasks: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 3h6v4H9zM9 12l2 2 4-4M9 18h6"/>',

        building: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M9 21v-4h6v4M8 7h2M14 7h2M8 12h2M14 12h2"/>',

        bot: '<rect x="3" y="7" width="18" height="13" rx="3"/><path d="M12 3v4M8 12h.01M16 12h.01M9 16h6"/>',

        chart: '<path d="M3 3v18h18M8 16v-5M13 16V7M18 16V4"/>',

        settings: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',

        wallet: '<rect x="3" y="5" width="18" height="15" rx="3"/><path d="M3 9h18M16 13h5v4h-5a2 2 0 0 1 0-4z"/>',

        medical: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M12 7v10M7 12h10"/>',

        car: '<path d="m5 11 2-6h10l2 6M3 17v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4zM5 17v3M19 17v3M7 14h1M16 14h1"/>',

        legal: '<path d="M12 3v18M5 21h14M4 7h16M7 7l-4 8h8L7 7M17 7l-4 8h8l-4-8"/>'

    };

    function icon(name) {

        return `
            <svg viewBox="0 0 24 24"
                 fill="none"
                 stroke="currentColor"
                 stroke-width="1.7"
                 stroke-linecap="round"
                 stroke-linejoin="round"
                 aria-hidden="true">
                ${icons[name] || icons.building}
            </svg>
        `;

    }

    document.querySelectorAll("[data-icon]").forEach(element => {
        element.innerHTML = icon(element.dataset.icon);
    });

    // =================================================
    // ELEMENTOS PRINCIPALES
    // =================================================

    const selector = document.getElementById("empresa");
    const grid = document.getElementById("companiesGrid");
    const dashboardView = document.getElementById("dashboardView");
    const moduleView = document.getElementById("moduleView");

    const rolesPermisosView =
    document.getElementById("rolesPermisosView");

const rolesPermisosContainer =
    document.getElementById("rolesPermisosContainer");

    const empresasView =
    document.getElementById("empresasView");

const empresasContainer =
    document.getElementById("empresasContainer");

const usuariosView =
    document.getElementById("usuariosView");

const usuariosFrame =
    document.getElementById("usuariosFrame");

const asesoresView =
    document.getElementById("asesoresView");

const asesoresFrame =
    document.getElementById("asesoresFrame");

const clientesView =
    document.getElementById("clientesView");

const clientesFrame =
    document.getElementById("clientesFrame");

const activacionClientesView =
    document.getElementById("activacionClientesView");

const activacionClientesFrame =
    document.getElementById("activacionClientesFrame");

const asignacionesView =
    document.getElementById("asignacionesView");

const asignacionesFrame =
    document.getElementById("asignacionesFrame");

// MÓDULO SEGUIMIENTOS

const seguimientosView =
    document.getElementById("seguimientosView");

const seguimientosFrame =
    document.getElementById("seguimientosFrame");

// MÓDULO CHATAPP

const chatappView =
    document.getElementById("chatappView");

const chatappFrame =
    document.getElementById("chatappFrame");

const menuRolesPermisos =
    document.getElementById("menuRolesPermisos");

const calendarioView =
 document.getElementById("calendarioView");

const calendarioFrame =
document.getElementById("calendarioFrame");

const tareasView =
document.getElementById("tareasView");

const tareasFrame =
document.getElementById("tareasFrame");

const automatizacionesView =
document.getElementById("automatizacionesView");

const automatizacionesFrame =
document.getElementById("automatizacionesFrame");

const reportesView =
document.getElementById("reportesView");

const reportesFrame =
document.getElementById("reportesFrame");

const configuracionView =
document.getElementById("configuracionView");

const configuracionFrame =
document.getElementById("configuracionFrame");

    const moduleEmptyState = document.getElementById("moduleEmptyState");
    const moduleEmptyTitle = document.getElementById("moduleEmptyTitle");
    const moduleEmptyDescription = document.getElementById("moduleEmptyDescription");
    const moduleCompanySelector = document.getElementById("moduleCompanySelector");
    const moduleCompanyDescription = document.getElementById("moduleCompanyDescription");
    const moduleCompanyGrid = document.getElementById("moduleCompanyGrid");
    const MODULOS_REQUIEREN_EMPRESA = new Set([
        "CHATAPP", "Calendario", "Tareas", "Automatizaciones"
    ]);


    const menuItems = document.querySelectorAll(".menu-item");
    const logout = document.querySelector(".logout");

    // =================================================
    // ESTADO DEL SISTEMA
    // =================================================

    let usuarioActual = null;
    let empresas = [];
    let empresaActual = null;
    let moduloActual = "Dashboard";

    selector.disabled = true;
    selector.replaceChildren();
    grid.replaceChildren();


// =================================================
// OCULTAR TODAS LAS VISTAS
// =================================================

dashboardView.hidden = true;
moduleView.hidden = true;
rolesPermisosView.hidden = true;
empresasView.hidden = true;
usuariosView.hidden = true;
asesoresView.hidden = true;
clientesView.hidden = true;
activacionClientesView.hidden = true;
asignacionesView.hidden = true;
seguimientosView.hidden = true;
chatappView.hidden = true;
calendarioView.hidden = true;
tareasView.hidden = true;
automatizacionesView.hidden = true;
reportesView.hidden = true;
configuracionView.hidden = true;

menuRolesPermisos.hidden = true;

    menuItems.forEach(boton => {
        boton.disabled = true;
        boton.hidden = true;
    });

    // =================================================
    // CONFIGURACIÓN VISUAL DE EMPRESAS
    // =================================================

    const estilosEmpresas = {

        mundicredit: {
            descripcion: "Servicios financieros",
            color: "#2563eb",
            fondo: "#eff6ff",
            icono: "wallet"
        },

        mundisalud: {
            descripcion: "Servicios médicos",
            color: "#16a34a",
            fondo: "#ecfdf5",
            icono: "medical"
        },

        mundicars: {
            descripcion: "Servicios automotrices",
            color: "#ea580c",
            fondo: "#fff7ed",
            icono: "car"
        },

        mundilegal: {
            descripcion: "Servicios legales",
            color: "#7c3aed",
            fondo: "#f5f3ff",
            icono: "legal"
        }

    };

    // =================================================
    // FUNCIONES AUXILIARES
    // =================================================

    function mostrarTexto(id, texto) {

        const elemento = document.getElementById(id);

        if (elemento) {
            elemento.textContent = texto;
        }

    }

    function mostrarEstado(texto) {

        const banner = document.querySelector(".demo-banner");

        if (banner) {
            banner.textContent = texto;
        }

    }

    function puedeVerGeneral() {
        return window.ControlAccesos?.puedeVerGeneral() === true;
    }

    // =================================================
    // FECHA ACTUAL
    // =================================================

    mostrarTexto(
        "currentDate",
        new Intl.DateTimeFormat("es-EC", {
            day: "numeric",
            month: "long",
            year: "numeric",
            timeZone: "America/Guayaquil"
        }).format(new Date())
    );

    // =================================================
    // VALIDAR SESIÓN DEL USUARIO
    // =================================================

    async function cargarSesion() {

        try {

            const response = await fetch("/api/auth/sesion", {

                method: "GET",
                credentials: "same-origin",
                cache: "no-store"

            });

            if (response.status === 401) {

                window.location.replace("/login.html");
                return false;

            }

            if (!response.ok) {
                throw new Error("No se pudo consultar la sesión.");
            }

            const data = await response.json();

            if (!data.usuario ||
                !Array.isArray(data.empresas)) {

                throw new Error("Sesión no válida.");

            }

            usuarioActual = data.usuario;

            empresas = data.empresas.map(empresa => {

                const estilo = Object.hasOwn(
                    estilosEmpresas,
                    empresa.codigo
                ) ? estilosEmpresas[empresa.codigo] : {
                    descripcion: "Gestión empresarial",
                    color: "#2563eb",
                    fondo: "#eff6ff",
                    icono: "building"
                };

                const colorValido =
                    /^#[0-9a-f]{6}$/i.test(empresa.color || "");

                return {

                    id: empresa.id,
                    codigo: empresa.codigo,
                    nombre: empresa.nombre,
                    descripcion: estilo.descripcion,
                    color: colorValido
                        ? empresa.color
                        : estilo.color,
                    fondo: estilo.fondo,
                    icono: estilo.icono

                };

            });

            if (empresas.length === 0) {

                mostrarEstado("No tienes empresas autorizadas.");
                return false;

            }

            return true;

        } catch (error) {

            console.error("Error de sesión:", error.message);

            mostrarEstado(
                "No se pudo verificar la sesión. Actualiza la página."
            );

            return false;

        }

    }

    // =================================================
    // PERFIL REAL DEL USUARIO
    // =================================================

    function cargarPerfil() {

        const avatar = document.querySelector(".profile .avatar");
        const nombre = document.querySelector(".profile strong");
        const rol = document.querySelector(".profile small");

        const roles = {
            administrador: "Administrador",
            supervisor: "Supervisor",
            asesor: "Asesor"
        };

        const iniciales = usuarioActual.nombre
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map(palabra => palabra.charAt(0).toUpperCase())
            .join("");

        if (avatar) {
            avatar.textContent = iniciales;
        }

        if (nombre) {
            nombre.textContent = usuarioActual.nombre;
        }

        if (rol) {
            rol.textContent =
                roles[usuarioActual.rol] || usuarioActual.rol;
        }

        const titulo = document.querySelector(
            ".topbar-left strong"
        );

        if (titulo) {
            titulo.textContent = "Panel empresarial";
        }

        mostrarEstado(
            "Sesión autenticada · Módulos en desarrollo"
        );

        const footer = document.querySelector(".sidebar-footer");

        if (footer) {

            footer.replaceChildren();

            const punto = document.createElement("span");
            punto.className = "status-dot";

            footer.append(punto, " Sesión activa");

        }

    }

    // =================================================
    // SELECTOR DE EMPRESAS AUTORIZADAS
    // =================================================

    function cargarSelector() {

        selector.replaceChildren();

        if (puedeVerGeneral()) {

            selector.add(
                new Option("Vista corporativa", "general")
            );

        }

        empresas.forEach(empresa => {

            selector.add(
                new Option(empresa.nombre, empresa.codigo)
            );

        });

        selector.disabled = false;

    }

    // =================================================
    // RENDERIZAR TARJETAS DE EMPRESAS
    // =================================================

    function renderEmpresas() {

        const lista = empresaActual === "general"
            ? empresas
            : empresas.filter(e => e.codigo === empresaActual);

        grid.replaceChildren();

        lista.forEach(empresa => {

            const tarjeta = document.createElement("article");

            tarjeta.className = "company-card";

            tarjeta.style.setProperty(
                "--company-color", empresa.color
            );

            tarjeta.style.setProperty(
                "--company-bg", empresa.fondo
            );

            tarjeta.innerHTML = `
                <div class="company-header">

                    <div class="company-logo">
                        ${icon(empresa.icono)}
                    </div>

                    <div>
                        <h3></h3>
                        <p></p>
                    </div>

                </div>

                <div class="company-footer">

                    <span class="company-status">
                        <span class="status-dot"></span>
                        Activa
                    </span>

                    <button type="button"
                            class="company-button">
                    </button>

                </div>
            `;

            tarjeta.querySelector("h3").textContent =
                empresa.nombre;

            tarjeta.querySelector("p").textContent =
                empresa.descripcion;

            const boton = tarjeta.querySelector(".company-button");

            boton.dataset.empresa = empresa.codigo;

            boton.textContent = empresaActual === "general"
                ? "Ingresar →"
                : "Ver clientes →";

            boton.hidden = empresaActual === "general"
                ? !window.ControlAccesos.puedeVerDashboardEmpresa()
                : !window.ControlAccesos.puedeAccederModulo("Clientes");
            boton.disabled = boton.hidden;
            grid.appendChild(tarjeta);

        });

    }

    // =================================================
    // CAMBIAR EMPRESA
    // =================================================

    function cambiarEmpresa(
    codigo,
    moduloDestino = null,
    conservarModulo = false
) {

        if (!usuarioActual) return;

        const empresa = empresas.find(e => e.codigo === codigo);

        if (codigo === "general" && puedeVerGeneral()) {

            empresaActual = "general";

        } else if (empresa) {

            empresaActual = empresa.codigo;

        } else {

            return;

        }

        selector.value = empresaActual;
        const botonDashboard = Array.from(menuItems).find(b => b.dataset.module === "Dashboard");
        if (botonDashboard) {
            const autorizado = empresaActual === "general" ? puedeVerGeneral() : window.ControlAccesos.puedeVerDashboardEmpresa();
            botonDashboard.hidden = !autorizado;
            botonDashboard.disabled = !autorizado;
        }

        mostrarTexto(
            "dashboardTitle",
            empresa
                ? `Dashboard · ${empresa.nombre}`
                : "Dashboard corporativo"
        );

        mostrarTexto(
            "dashboardLabel",
            empresa
                ? "GESTIÓN POR EMPRESA"
                : "RESUMEN GENERAL"
        );

        mostrarTexto(
            "dashboardDescription",
            empresa
                ? `Espacio de trabajo independiente de ${empresa.nombre}.`
                : "Monitoreo de las empresas autorizadas."
        );

        mostrarTexto(
            "totalEmpresas",
            empresa
                ? "01"
                : String(empresas.length).padStart(2, "0")
        );

        mostrarTexto(
            "companiesTitle",
            empresa
                ? "Empresa seleccionada"
                : "Empresas autorizadas"
        );

        renderEmpresas();
        if (conservarModulo) {
    return;
}
        if (moduloDestino && empresa &&
            MODULOS_REQUIEREN_EMPRESA.has(moduloDestino) &&
            window.ControlAccesos.puedeAccederModulo(moduloDestino)) {
            abrirModulo(moduloDestino);
            return;
        }
        if (window.ControlAccesos.puedeAccederModulo("Dashboard") &&
            (empresaActual === "general" || window.ControlAccesos.puedeVerDashboardEmpresa())) {
            abrirModulo("Dashboard");
        } else if (window.ControlAccesos.puedeAccederModulo(moduloActual) && moduloActual !== "Dashboard") {
            abrirModulo(moduloActual);
        } else {
            abrirPrimerModulo();
        }

    }
        // =================================================
    // ACTUALIZACIÓN AUTOMÁTICA DE EMPRESAS AUTORIZADAS
    // =================================================

    let actualizandoEmpresas = false;
    let actualizacionPendiente = false;

    async function actualizarEmpresasAutorizadas() {

        actualizacionPendiente = true;

        if (actualizandoEmpresas) return;

        actualizandoEmpresas = true;

        try {

            while (actualizacionPendiente) {

                actualizacionPendiente = false;

                const sesionValida = await cargarSesion();

                if (!sesionValida) {

                    selector.disabled = true;
                    selector.replaceChildren();
                    grid.replaceChildren();

                    mostrarEstado(
                        "No se pudieron actualizar los accesos. Recarga la página."
                    );

                    window.location.reload();
                    return;
                }

                const codigoAnterior = empresaActual;

                const empresaDisponible = empresas.some(
                    empresa => empresa.codigo === codigoAnterior
                );

                let codigoDestino;

                if (
                    codigoAnterior === "general" &&
                    puedeVerGeneral()
                ) {

                    codigoDestino = "general";

                } else if (empresaDisponible) {

                    codigoDestino = codigoAnterior;

                } else {

                    codigoDestino = puedeVerGeneral()
                        ? "general"
                        : empresas[0].codigo;

                }

                cargarSelector();

                cambiarEmpresa(
                    codigoDestino,
                    null,
                    moduloActual === "Empresas"
                );

                mostrarEstado(
                    "Empresas autorizadas actualizadas correctamente."
                );

            }

        } catch (error) {

            console.error(
                "Error al actualizar empresas:",
                error.message
            );

            mostrarEstado(
                "No se pudo actualizar el selector empresarial."
            );

        } finally {

            actualizandoEmpresas = false;

        }

    }

    document.addEventListener(
        "crm:empresas-actualizadas",
        actualizarEmpresasAutorizadas
    );

    selector.addEventListener("change", () => {

        cambiarEmpresa(selector.value);

    });

    grid.addEventListener("click", event => {

        const boton = event.target.closest("[data-empresa]");

        if (!boton || !usuarioActual) return;

        if (empresaActual === "general") {

            cambiarEmpresa(boton.dataset.empresa);

        } else {

            abrirModulo("Clientes");

        }

    });

    // =================================================
    // NAVEGACIÓN ENTRE MÓDULOS
    // =================================================


// =================================================
// NAVEGACIÓN ENTRE MÓDULOS
// =================================================

function mostrarSelectorEmpresarial(nombre) {
    moduleEmptyState.hidden = true;
    moduleCompanySelector.hidden = false;
    moduleCompanyDescription.textContent = `Selecciona la empresa en la que deseas utilizar ${nombre}.`;
    moduleCompanyGrid.replaceChildren();

    for (const empresa of empresas) {
        const tarjeta = document.createElement("button");
        tarjeta.type = "button";
        tarjeta.className = "module-company-card";
        tarjeta.style.setProperty("--company-color", empresa.color);

        const simbolo = document.createElement("span");
        simbolo.className = "module-company-card-icon";
        simbolo.innerHTML = icon(empresa.icono);

        const titulo = document.createElement("span");
        titulo.className = "module-company-card-name";
        titulo.textContent = empresa.nombre;

        const accion = document.createElement("span");
        accion.className = "module-company-card-action";
        accion.textContent = "Ingresar →";

        tarjeta.append(simbolo, titulo, accion);
        tarjeta.addEventListener("click", () => {
            if (!usuarioActual || moduloActual !== nombre ||
                !window.ControlAccesos?.puedeAccederModulo(nombre) ||
                !empresas.some(e => e.codigo === empresa.codigo)) return;
            cambiarEmpresa(empresa.codigo, nombre);
        });
        moduleCompanyGrid.appendChild(tarjeta);
    }
    if (!empresas.length) {
        moduleCompanyDescription.textContent = "No tienes empresas autorizadas.";
    }
}

function abrirModulo(nombre) {

    if (!usuarioActual) return;

    if (!window.ControlAccesos?.puedeAccederModulo(nombre)) return;

    if (nombre === "Dashboard" &&
        !(empresaActual === "general" ? puedeVerGeneral() : window.ControlAccesos.puedeVerDashboardEmpresa())) return;

    // PROTEGER MÓDULO ADMINISTRATIVO

    if (
        nombre === "Roles y Permisos" &&
        usuarioActual.rol !== "administrador"
    ) {

        return;

    }

    moduloActual = nombre;

    // ACTUALIZAR MENÚ LATERAL

    menuItems.forEach(boton => {

        boton.classList.toggle(
            "active",
            boton.dataset.module === moduloActual
        );

    });

    // ACTUALIZAR RUTA DE NAVEGACIÓN

    mostrarTexto(
        "breadcrumb",
        `Inicio / ${nombre}`
    );

   // =================================================
    // OCULTAR TODAS LAS VISTAS
    // =================================================

    dashboardView.hidden = true;
    moduleView.hidden = true;
    rolesPermisosView.hidden = true;
    empresasView.hidden = true;
    usuariosView.hidden = true;
    asesoresView.hidden = true;
    clientesView.hidden = true;
    activacionClientesView.hidden = true;
    asignacionesView.hidden = true;
    seguimientosView.hidden = true;
    chatappView.hidden = true;
    calendarioView.hidden = true;
    tareasView.hidden = true;
    automatizacionesView.hidden = true;
    reportesView.hidden = true;
    configuracionView.hidden = true;


    // =============================================
    // DASHBOARD
    // =============================================

    if (nombre === "Dashboard") {

        dashboardView.hidden = false;

        return;

    }

    // =============================================
    // ROLES Y PERMISOS
    // =============================================

    if (nombre === "Roles y Permisos") {

        rolesPermisosView.hidden = false;

        if (!window.ModuloPermisos) {

            rolesPermisosContainer.textContent =
                "No se pudo cargar el módulo de Roles y Permisos.";

            return;

        }

        window.ModuloPermisos.iniciar(
            rolesPermisosContainer
        );

        return;

    }
    // =============================================
// MÓDULO DE GESTIÓN DE EMPRESAS
// =============================================

if (nombre === "Empresas") {

    empresasView.hidden = false;

    if (!window.ModuloEmpresas) {

        empresasContainer.textContent =
            "No se pudo cargar el módulo de Empresas.";

        return;

    }

    window.ModuloEmpresas.iniciar(
        empresasContainer
    );

    return;

}
    // =============================================
    // MÓDULO DE GESTIÓN DE USUARIOS
    // =============================================

    if (nombre === "Usuarios") {

        usuariosView.hidden = false;

        if (!usuariosFrame.getAttribute("src")) {

            usuariosFrame.src = usuariosFrame.dataset.src;

        }

        return;

    }
        // =============================================
    // MÓDULO DE GESTIÓN DE ASESORES
    // =============================================

    if (nombre === "Asesores") {

        asesoresView.hidden = false;

        if (!asesoresFrame.getAttribute("src")) {

            asesoresFrame.src = asesoresFrame.dataset.src;

        }

        return;

    }
        // =============================================
    // MÓDULO DE GESTIÓN DE CLIENTES
    // =============================================

    if (nombre === "Clientes") {

        clientesView.hidden = false;

        if (!clientesFrame.getAttribute("src")) {

            clientesFrame.src =
                clientesFrame.dataset.src;

        }

        return;

    }
        // =============================================
    // MÓDULO ACTIVAR / INACTIVAR CLIENTES
    // =============================================

    if (nombre === "Activar / Inactivar clientes") {

        activacionClientesView.hidden = false;

        if (!activacionClientesFrame.getAttribute("src")) {

            activacionClientesFrame.src =
                activacionClientesFrame.dataset.src;

        }

        return;

    }
    // =================================================
// MÓDULO DE ASIGNACIONES
// =================================================

if (nombre === "Asignaciones") {

    asignacionesView.hidden = false;

    if (!asignacionesFrame.getAttribute("src")) {

        asignacionesFrame.src =
            asignacionesFrame.dataset.src;

    }

    return;

}
// =====================================================
// MÓDULO DE SEGUIMIENTOS
// =====================================================

if (nombre === "Seguimientos") {

    seguimientosView.hidden = false;

    if (!seguimientosFrame.getAttribute("src")) {

        seguimientosFrame.src =
            seguimientosFrame.dataset.src;

    }

    return;

}
    // =============================================
    // MÓDULO CHATAPP MULTIEMPRESA
    // =============================================

    if (nombre === "CHATAPP" && empresaActual && empresaActual !== "general") {

        chatappView.hidden = false;

        const url = new URL(
            chatappFrame.dataset.src,
            window.location.origin
        );

        url.searchParams.set("empresa", empresaActual);

        if (chatappFrame.src !== url.href) {

            chatappFrame.src = url.href;

        }

        return;

    }
// MÓDULO CALENDARIO

if (
    nombre === "Calendario" &&
    empresaActual &&
    empresaActual !== "general"
) {

    calendarioView.hidden = false;

    const url = new URL(
        calendarioFrame.dataset.src,
        window.location.origin
    );

    url.searchParams.set("empresa", empresaActual);

    if (calendarioFrame.src !== url.href) {
        calendarioFrame.src = url.href;
    }

    return;
}
// MÓDULO TAREAS

if (
    nombre === "Tareas" &&
    empresaActual &&
    empresaActual !== "general"
) {

    tareasView.hidden = false;

    const url = new URL(
        tareasFrame.dataset.src,
        window.location.origin
    );

    url.searchParams.set(
        "empresa",
        empresaActual
    );

    if (tareasFrame.src !== url.href) {

        tareasFrame.src = url.href;

    }

    return;
}
// MÓDULO AUTOMATIZACIONES

if (
    nombre === "Automatizaciones" &&
    empresaActual &&
    empresaActual !== "general"
) {

    automatizacionesView.hidden = false;

    const url = new URL(
        automatizacionesFrame.dataset.src,
        window.location.origin
    );

    url.searchParams.set(
        "empresa",
        empresaActual
    );

    if (automatizacionesFrame.src !== url.href) {

        automatizacionesFrame.src = url.href;

    }

    return;

}
// =====================================================
// MÓDULO REPORTES EMPRESARIALES
// =====================================================

if (nombre === "Reportes" && empresaActual) {

    reportesView.hidden = false;

    const url = new URL(
        reportesFrame.dataset.src,
        window.location.origin
    );

    url.searchParams.set(
        "empresa",
        empresaActual
    );

    if (reportesFrame.src !== url.href) {

        reportesFrame.src = url.href;

    }

    return;
}
// ==========================================
// MÓDULO CONFIGURACIÓN
// ==========================================

if (nombre === "Configuración" && empresaActual) {

    configuracionView.hidden = false;

    const url = new URL(
        configuracionFrame.dataset.src,
        window.location.origin
    );

    url.searchParams.set(
        "empresa",
        empresaActual
    );

    if (configuracionFrame.src !== url.href) {

        configuracionFrame.src = url.href;

    }

    return;
}
    // =============================================
    // DEMÁS MÓDULOS DEL CRM
    // =============================================

    moduleView.hidden = false;
    mostrarTexto("moduleTitle", nombre);

    const empresa = empresas.find(e => e.codigo === empresaActual);
    if (MODULOS_REQUIEREN_EMPRESA.has(nombre) && !empresa) {
        mostrarTexto("moduleDescription", "Selecciona una empresa para acceder a su espacio de trabajo.");
        mostrarSelectorEmpresarial(nombre);
        return;
    }

    moduleCompanySelector.hidden = true;
    moduleCompanyGrid.replaceChildren();
    moduleEmptyState.hidden = false;
    moduleEmptyTitle.textContent = "Módulo en desarrollo";
    moduleEmptyDescription.textContent = "Este espacio será habilitado en la siguiente etapa.";
    mostrarTexto("moduleDescription", empresa
        ? `Espacio de trabajo de ${empresa.nombre}.`
        : "Vista corporativa del módulo.");

}

    menuItems.forEach(boton => {

        boton.addEventListener("click", () => {

            abrirModulo(boton.dataset.module);

        });

    });

    document.getElementById("backDashboard")
        .addEventListener("click", () => {

            abrirModulo("Dashboard");

        });

    // =================================================
    // CONTRAER MENÚ LATERAL
    // =================================================

    document.getElementById("menuToggle")
        .addEventListener("click", () => {

            document.body.classList.toggle("sidebar-collapsed");

        });

    // =================================================
    // CERRAR SESIÓN REAL
    // =================================================

    let cerrandoSesion = false;

    if (logout) {

        logout.addEventListener("click", async event => {

            event.preventDefault();

            if (cerrandoSesion) return;

            cerrandoSesion = true;

            const textoOriginal = logout.textContent;

            logout.textContent = "Cerrando sesión...";

            try {

                const response = await fetch("/api/auth/logout", {

                    method: "POST",
                    credentials: "same-origin"

                });

                if (!response.ok && response.status !== 401) {

                    throw new Error(
                        "No se pudo cerrar la sesión."
                    );

                }

                usuarioActual = null;
                empresas = [];

                window.location.replace("/login.html");

            } catch (error) {

                alert(error.message);

                logout.textContent = textoOriginal;
                cerrandoSesion = false;

            }

        });

    }

    // =================================================
    // VERIFICAR AL REGRESAR CON EL BOTÓN DEL NAVEGADOR
    // =================================================

    window.addEventListener("pageshow", event => {

        if (event.persisted) {

            window.location.reload();

        }

    });

    // =================================================
    // INICIALIZACIÓN DEL SISTEMA
    // =================================================

    mostrarEstado("Verificando sesión...");

    const sesionValida = await cargarSesion();

    if (!sesionValida) return;

    cargarPerfil();

    if (!window.ControlAccesos || !await window.ControlAccesos.cargar()) {
        mostrarEstado("No se pudieron cargar los permisos. Actualiza la página.");
        return;
    }

    window.ControlAccesos.aplicarMenu();
    window.ControlAccesos.aplicarElementos();
    cargarSelector();
    cambiarEmpresa(puedeVerGeneral() ? "general" : empresas[0].codigo);

    function abrirPrimerModulo() {

    const primero = Array.from(menuItems).find(boton =>

        boton.dataset.module !== "Dashboard" &&

        window.ControlAccesos.puedeAccederModulo(
            boton.dataset.module
        )

    );

    if (primero) {

        abrirModulo(primero.dataset.module);

    } else {


dashboardView.hidden = true;
moduleView.hidden = true;
rolesPermisosView.hidden = true;
empresasView.hidden = true;
usuariosView.hidden = true;
asesoresView.hidden = true;
clientesView.hidden = true;
activacionClientesView.hidden = true;
asignacionesView.hidden = true;
seguimientosView.hidden = true;
chatappView.hidden = true;
calendarioView.hidden = true;
tareasView.hidden = true;
automatizacionesView.hidden = true;
reportesView.hidden = true;
configuracionView.hidden = true;



        mostrarEstado(
            "No tienes módulos autorizados para esta vista."
        );

    }

}
    });
