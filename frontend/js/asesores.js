
"use strict";

// =====================================================
// CRM EMPRESARIAL
// MÓDULO DE GESTIÓN DE ASESORES
// ETAPA DE DISEÑO VISUAL
// =====================================================

document.addEventListener("DOMContentLoaded", async () => {

    // =================================================
    // 1. ICONOS SVG
    // =================================================

    const iconos = {

        "arrow-left":
            '<path d="m12 19-7-7 7-7M5 12h14"/>',

        plus:
            '<path d="M12 5v14M5 12h14"/>',

        users:
            '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M22 21v-2a4 4 0 0 0-3-3.9"/><circle cx="9" cy="7" r="4"/><path d="M16 3a4 4 0 0 1 0 8"/>',

        "user-check":
            '<circle cx="9" cy="7" r="4"/><path d="M2 21v-2a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v2M16 11l2 2 4-4"/>',

        "user-x":
            '<circle cx="9" cy="7" r="4"/><path d="M2 21v-2a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v2M17 9l5 5M22 9l-5 5"/>',

        contact:
            '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="12" cy="10" r="3"/><path d="M6 19a6 6 0 0 1 12 0"/>',

        refresh:
            '<path d="M20 7v5h-5M4 17v-5h5"/><path d="M6 7a8 8 0 0 1 14 5M18 17a8 8 0 0 1-14-5"/>',

        search:
            '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',

        close:
            '<path d="m6 6 12 12M18 6 6 18"/>',

        user:
            '<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2"/>',

        briefcase:
            '<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V4h8v3M3 13h18M10 13v2h4v-2"/>',

        building:
            '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M9 21v-4h6v4M8 7h2M14 7h2M8 12h2M14 12h2"/>',

        save:
            '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h12l4 4v12a2 2 0 0 1-2 2z"/><path d="M7 3v6h10V3M7 21v-8h10v8"/>',

        eye:
            '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>',

        edit:
            '<path d="m16 4 4 4M4 20l4-1 12-12-4-4L4 15z"/>',

        power:
            '<path d="M12 2v10M6 5a9 9 0 1 0 12 0"/>'

    };

    function icono(nombre) {

        return `
            <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.7"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true">

                ${iconos[nombre] || iconos.user}

            </svg>
        `;

    }

    document.querySelectorAll("[data-icon]")
        .forEach(elemento => {

            elemento.innerHTML =
                icono(elemento.dataset.icon);

        });


       // =================================================
    // 2. ELEMENTOS PRINCIPALES
    // =================================================

    const $ = id => document.getElementById(id);

    const pagina = document.querySelector(".ase-page");

    const tabla = $("tablaAsesores");

    const nuevo = $("btnNuevoAsesor");
    const actualizar = $("btnActualizarAsesores");
    const auditoria = $("btnAuditoriaAsesores");

    const buscar = $("buscarAsesor");
    const filtroEmpresa = $("filtroEmpresaAsesor");
    const filtroEstado = $("filtroEstadoAsesor");

    const resultado = $("resultadoAsesores");

    const anterior = $("anteriorAsesores");
    const siguiente = $("siguienteAsesores");
    const numeroPagina = $("paginaAsesores");

    // =================================================
    // 3. ESTADO DEL MÓDULO
    // =================================================

    let rol = "";
    let autorizado = false;
    let ocupado = false;
    let listadoDisponible = false;

    let asesores = [];
    let paginaActual = 1;

    const REGISTROS_POR_PAGINA = 10;

    // =================================================
    // 4. FUNCIONES GENERALES
    // =================================================

    function tienePermiso(codigo) {

        return window.ControlAccesos
            ?.tienePermiso(codigo) === true;

    }

    function puedeGestionar(permiso) {

        return autorizado &&
            ["administrador", "supervisor"].includes(rol) &&
            tienePermiso("asesores." + permiso);

    }

    function elemento(tag, clase = "", texto = null) {

        const nodo = document.createElement(tag);

        if (clase) {
            nodo.className = clase;
        }

        if (texto !== null) {
            nodo.textContent = String(texto);
        }

        return nodo;

    }

    function notificar(mensaje, tipo = "info") {

        const toast = elemento(
            "div",
            "ase-toast ase-toast-" + tipo,
            mensaje
        );

        $("notificacionesAsesores").appendChild(toast);

        setTimeout(() => toast.remove(), 5000);

    }

    function normalizar(valor) {

        return String(valor ?? "")
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLowerCase()
            .trim();

    }

    function formatearFecha(valor) {

        if (!valor) return "—";

        const fecha = new Date(valor);

        if (Number.isNaN(fecha.getTime())) {
            return "—";
        }

        return fecha.toLocaleString("es-EC", {
            dateStyle: "short",
            timeStyle: "short"
        });

    }

    // =================================================
    // 5. COMUNICACIÓN CON EL BACKEND
    // =================================================

    async function api(ruta, metodo = "GET", datos) {

        const opciones = {
            method: metodo,
            credentials: "same-origin",
            cache: "no-store",
            headers: {
                Accept: "application/json"
            }
        };

        if (datos !== undefined) {

            opciones.headers["Content-Type"] =
                "application/json";

            opciones.body = JSON.stringify(datos);

        }

        let respuesta;

        try {

            respuesta = await fetch(ruta, opciones);

        } catch {

            throw new Error(
                "No se pudo conectar con el servidor."
            );

        }

        if (respuesta.status === 401) {

            autorizado = false;
            asesores = [];
            listadoDisponible = false;

            pagina.hidden = true;

            window.top.location.href = "/login.html";

            throw new Error("La sesión ya no es válida.");

        }

        const json = await respuesta.json()
            .catch(() => null);

        if (
            !respuesta.ok ||
            !json ||
            json.estado === "ERROR"
        ) {

            const error = new Error(
                json?.mensaje ||
                json?.error ||
                "No se pudo completar la solicitud."
            );

            error.status = respuesta.status;

            throw error;

        }

        return json;

    }

    // =================================================
    // 6. INDICADORES
    // =================================================

    function actualizarIndicadores(indicadores = {}) {

        $("totalAsesores").textContent =
            indicadores.total ?? "—";

        $("asesoresActivos").textContent =
            indicadores.activos ?? "—";

        $("asesoresInactivos").textContent =
            indicadores.inactivos ?? "—";

        $("clientesAsignados").textContent =
            indicadores.clientes_asignados ?? "—";

    }

    // =================================================
    // 7. EMPRESAS DISPONIBLES EN FILTROS
    // =================================================

    function actualizarFiltroEmpresas() {

        const seleccionAnterior = filtroEmpresa.value;

        const empresas = new Map();

        asesores.forEach(asesor => {

            (asesor.empresas || []).forEach(empresa => {

                empresas.set(
                    String(empresa.id),
                    empresa.nombre
                );

            });

        });

        filtroEmpresa.replaceChildren(
            new Option("Todas las empresas", "")
        );

        [...empresas.entries()]
            .sort((a, b) => a[1].localeCompare(b[1], "es"))
            .forEach(([id, nombre]) => {

                filtroEmpresa.add(
                    new Option(nombre, id)
                );

            });

        if (empresas.has(seleccionAnterior)) {

            filtroEmpresa.value = seleccionAnterior;

        }

    }

    // =================================================
    // 8. FILTRAR ASESORES
    // =================================================

    function obtenerFiltrados() {

        const texto = normalizar(buscar.value);

        return asesores.filter(asesor => {

            const coincideBusqueda =
                !texto ||
                [
                    asesor.nombre,
                    asesor.correo,
                    asesor.codigo,
                    asesor.telefono
                ].some(campo =>
                    normalizar(campo).includes(texto)
                );

            const coincideEmpresa =
                !filtroEmpresa.value ||
                (asesor.empresas || []).some(empresa =>
                    String(empresa.id) === filtroEmpresa.value
                );

            const coincideEstado =
                !filtroEstado.value ||
                (
                    (filtroEstado.value === "activo") ===
                    (asesor.disponible_comercialmente === true)
                );

            return coincideBusqueda &&
                coincideEmpresa &&
                coincideEstado;

        });

    }

    // =================================================
    // 9. ESTADO COMERCIAL
    // =================================================

    function motivoNoDisponible(asesor) {

        if (asesor.activo !== true) {
            return "Perfil inactivo";
        }

        if (asesor.usuario_activo !== true) {
            return "Usuario inactivo";
        }

        if (asesor.rol !== "asesor") {
            return "Rol distinto de asesor";
        }

        if (!asesor.empresas?.length) {
            return "Sin empresas activas";
        }

        return "No disponible";

    }

    // =================================================
    // 10. ACCIONES DE LA TABLA
    // =================================================

   function renderAcciones(asesor, celda) {

    const acciones = elemento("div", "ase-actions");

    function crearBoton(
        nombreIcono,
        titulo,
        evento,
        bloqueado = false
    ) {

        const boton = elemento("button", "ase-action");

        boton.type = "button";

        boton.title = titulo;

        boton.setAttribute("aria-label", titulo);

        boton.innerHTML = icono(nombreIcono);

        boton.dataset.bloqueado = String(bloqueado);

        boton.disabled = ocupado || bloqueado;

        boton.addEventListener("click", evento);

        return boton;

    }

    // CONSULTAR

    acciones.appendChild(

        crearBoton(
            "eye",
            "Consultar asesor",
            () => abrirDetalle(asesor, "ver")
        )

    );

    // EDITAR

    if (puedeGestionar("editar")) {

        acciones.appendChild(

            crearBoton(
                "edit",
                "Editar asesor",
                () => abrirDetalle(asesor, "editar"),
                asesor.rol !== "asesor"
            )

        );

    }

    // CAMBIAR ESTADO

    if (puedeGestionar("estado")) {

        const activar = asesor.activo !== true;

        const bloqueado = activar && (
            asesor.usuario_activo !== true ||
            asesor.rol !== "asesor" ||
            !asesor.empresas?.length
        );

        acciones.appendChild(

            crearBoton(
                "power",
                activar
                    ? "Activar perfil"
                    : "Inactivar perfil",
                () => cambiarEstadoAsesor(asesor),
                bloqueado
            )

        );

    }

    celda.appendChild(acciones);

}

    // =================================================
    // 11. GENERAR FILAS
    // =================================================

    function renderFila(asesor) {

        const fila = elemento("tr");

        const perfil = elemento("div", "ase-profile");

        const iniciales = String(asesor.nombre ?? "")
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map(nombre => nombre[0] || "")
            .join("")
            .toUpperCase();

        const avatar = elemento(
            "div",
            "ase-avatar",
            iniciales || "A"
        );

        const informacion = elemento(
            "div",
            "ase-profile-info"
        );

        informacion.append(
            elemento("strong", "", asesor.nombre),
            elemento("small", "", asesor.codigo)
        );

        perfil.append(avatar, informacion);

        fila.appendChild(
            elemento("td")
        ).appendChild(perfil);

        // CONTACTO

        const contacto = elemento(
            "div",
            "ase-profile-info"
        );

        contacto.append(
            elemento("strong", "", asesor.correo || "—"),
            elemento(
                "small",
                "",
                asesor.telefono || "Sin teléfono"
            )
        );

        fila.appendChild(
            elemento("td")
        ).appendChild(contacto);

        // EMPRESAS AUTORIZADAS

        const empresas = elemento(
            "div",
            "ase-company-list"
        );

        (asesor.empresas || []).forEach(empresa => {

            empresas.appendChild(
                elemento(
                    "span",
                    "ase-company-chip",
                    empresa.nombre
                )
            );

        });

        if (!asesor.empresas?.length) {

            empresas.textContent = "Sin empresas";

        }

        fila.appendChild(
            elemento("td")
        ).appendChild(empresas);

        // CLIENTES ASIGNADOS

        fila.appendChild(
            elemento(
                "td",
                "",
                asesor.clientes_asignados ?? "—"
            )
        );

        // ESTADO

        const disponible =
            asesor.disponible_comercialmente === true;

        const celdaEstado = elemento("td");

        celdaEstado.appendChild(
            elemento(
                "span",
                disponible
                    ? "ase-status ase-status-active"
                    : "ase-status ase-status-inactive",
                disponible ? "Activo" : "Inactivo"
            )
        );

        if (!disponible) {

            celdaEstado.appendChild(
                elemento(
                    "small",
                    "ase-status-note",
                    motivoNoDisponible(asesor)
                )
            );

        }

        fila.appendChild(celdaEstado);

        // FECHA

        fila.appendChild(
            elemento(
                "td",
                "",
                formatearFecha(asesor.creado_en)
            )
        );

        // ACCIONES

        const celdaAcciones = elemento("td");

        renderAcciones(asesor, celdaAcciones);

        fila.appendChild(celdaAcciones);

        return fila;

    }

    // =================================================
    // 12. PAGINACIÓN
    // =================================================

    function actualizarPaginacion() {

        const total = obtenerFiltrados().length;

        const paginas = Math.max(
            1,
            Math.ceil(total / REGISTROS_POR_PAGINA)
        );

        anterior.disabled =
            ocupado ||
            !listadoDisponible ||
            paginaActual <= 1;

        siguiente.disabled =
            ocupado ||
            !listadoDisponible ||
            paginaActual >= paginas;

        numeroPagina.textContent =
            paginaActual + " / " + paginas;

    }

    // =================================================
    // 13. MOSTRAR LISTADO
    // =================================================

    function mensajeTabla(mensaje) {

        const fila = elemento("tr");

        const celda = elemento("td");

        celda.colSpan = 7;

        celda.appendChild(
            elemento("div", "ase-empty", mensaje)
        );

        fila.appendChild(celda);

        tabla.replaceChildren(fila);

    }

    function renderListado() {

        if (!listadoDisponible) return;

        const filtrados = obtenerFiltrados();

        const paginas = Math.max(
            1,
            Math.ceil(
                filtrados.length /
                REGISTROS_POR_PAGINA
            )
        );

        paginaActual = Math.min(
            paginaActual,
            paginas
        );

        const inicio =
            (paginaActual - 1) *
            REGISTROS_POR_PAGINA;

        const registros = filtrados.slice(
            inicio,
            inicio + REGISTROS_POR_PAGINA
        );

        tabla.replaceChildren();

        if (!registros.length) {

            mensajeTabla(
                "No hay asesores para mostrar."
            );

        } else {

            registros.forEach(asesor => {

                tabla.appendChild(
                    renderFila(asesor)
                );

            });

        }

        resultado.textContent =
            filtrados.length
                ? "Mostrando " +
                  (inicio + 1) +
                  " - " +
                  Math.min(
                      inicio + REGISTROS_POR_PAGINA,
                      filtrados.length
                  ) +
                  " de " +
                  filtrados.length +
                  " asesores"
                : "0 asesores";

        actualizarPaginacion();

    }

    // =================================================
    // 14. CONFIGURAR BOTONES
    // =================================================

   function configurarBotones() {

    nuevo.hidden = !puedeGestionar("crear");

    nuevo.disabled =
        ocupado || !listadoDisponible;

    actualizar.disabled =
        ocupado || !autorizado;

    // Auditoría se conectará en el siguiente paso.

   auditoria.hidden =
    !autorizado ||
    rol !== "administrador" ||
    !tienePermiso("asesores.ver");

auditoria.disabled =
    ocupado || !listadoDisponible;

$("cerrarAuditoriaAsesores").disabled = ocupado;

$("salirAuditoriaAsesores").disabled = ocupado;
    tabla.querySelectorAll("button")
        .forEach(boton => {

            boton.disabled =
                ocupado ||
                boton.dataset.bloqueado === "true";

        });

    const editable =
        modoFormulario === "crear" ||
        modoFormulario === "editar";

    $("guardarAsesor").hidden = !editable;

    $("guardarAsesor").disabled =
        ocupado ||
        !editable ||
        !$("usuarioAsesor").value;

    $("usuarioAsesor").disabled =
        ocupado || modoFormulario !== "crear";

    $("telefonoAsesor").readOnly =
        ocupado || !editable;

    $("observacionAsesor").readOnly =
        ocupado || !editable;

    $("cerrarModalAsesor").disabled = ocupado;

    $("cancelarAsesor").disabled = ocupado;

    actualizarPaginacion();

}

    // =================================================
    // 15. CARGAR ASESORES
    // =================================================

    async function cargarAsesores() {

        if (!autorizado || ocupado) return;

        ocupado = true;

        listadoDisponible = false;

        asesores = [];

        actualizarIndicadores();

        mensajeTabla("Cargando asesores...");

        resultado.textContent =
            "Consultando información...";

        configurarBotones();

        try {

            const respuesta = await api(
                "/api/asesores"
            );

            if (!Array.isArray(respuesta.asesores)) {

                throw new Error(
                    "Respuesta de asesores inválida."
                );

            }

            asesores = respuesta.asesores;

            listadoDisponible = true;

            actualizarIndicadores(
                respuesta.indicadores
            );

            actualizarFiltroEmpresas();

            renderListado();

        } catch (error) {

            if (error.status === 403) {

                autorizado = false;

            }

            actualizarFiltroEmpresas();

            mensajeTabla(error.message);

            resultado.textContent =
                "Listado no disponible";

            notificar(error.message, "error");

        } finally {

            ocupado = false;

            configurarBotones();

        }

    }

    // =================================================
    // 16. EVENTOS
    // =================================================

    buscar.addEventListener("input", () => {

        paginaActual = 1;
        renderListado();

    });

    filtroEmpresa.addEventListener("change", () => {

        paginaActual = 1;
        renderListado();

    });

    filtroEstado.addEventListener("change", () => {

        paginaActual = 1;
        renderListado();

    });

    anterior.addEventListener("click", () => {

        if (paginaActual > 1) {

            paginaActual--;
            renderListado();

        }

    });

    siguiente.addEventListener("click", () => {

        paginaActual++;
        renderListado();

    });

    actualizar.addEventListener(
        "click",
        cargarAsesores
    );

    window.addEventListener("pageshow", evento => {

        if (evento.persisted) {

            window.location.reload();

        }

    });
    // =================================================
// FORMULARIO COMERCIAL DE ASESORES
// =================================================

const modalAsesor = $("modalAsesor");

const formAsesor = $("formAsesor");

let modoFormulario = "";

let asesorActual = null;

let usuariosDisponibles = [];

let focoAnterior = null;

let overflowAnterior = "";

// =================================================
// ERRORES DEL FORMULARIO
// =================================================

function mostrarErrorFormulario(mensaje = "") {

    $("errorAsesor").textContent = mensaje;

    $("errorAsesor").hidden = !mensaje;

}

// =================================================
// MOSTRAR EMPRESAS AUTORIZADAS
// =================================================

function mostrarEmpresas(empresas = []) {

    const contenedor = $("empresasAsesor");

    contenedor.replaceChildren();

    if (!empresas.length) {

        contenedor.appendChild(
            elemento(
                "p",
                "",
                "Sin empresas autorizadas."
            )
        );

        return;

    }

    empresas.forEach(empresa => {

        const tarjeta = elemento(
            "label",
            "ase-company-option"
        );

        const checkbox = elemento("input");

        checkbox.type = "checkbox";

        checkbox.checked = true;

        checkbox.disabled = true;

        checkbox.setAttribute(
            "aria-label",
            empresa.nombre
        );

        const informacion = elemento("span");

        informacion.append(
            elemento("strong", "", empresa.nombre),
            elemento("small", "", "Autorizada")
        );

        tarjeta.append(
            checkbox,
            informacion
        );

        contenedor.appendChild(tarjeta);

    });

}

// =================================================
// MOSTRAR INFORMACIÓN DEL USUARIO
// =================================================

function mostrarDatosUsuario(usuario) {

    $("nombreAsesor").value =
        usuario?.nombre ?? "";

    $("correoAsesor").value =
        usuario?.correo ?? "";

    mostrarEmpresas(usuario?.empresas || []);

}

// =================================================
// PREPARAR FORMULARIO
// =================================================

function prepararFormulario(modo) {

    modoFormulario = modo;

    asesorActual = null;

    usuariosDisponibles = [];

    formAsesor.reset();

    mostrarErrorFormulario();

    $("usuarioAsesor").replaceChildren(

        new Option(
            "Seleccionar usuario",
            ""
        )

    );

    $("nombreAsesor").value = "";

    $("correoAsesor").value = "";

    $("codigoAsesor").value = "";

    $("telefonoAsesor").value = "";

    $("observacionAsesor").value = "";

    $("estadoAsesor").checked = true;

    $("estadoAsesor").disabled = true;

    mostrarEmpresas();

    const titulos = {
        crear: "Nuevo asesor",
        ver: "Detalle del asesor",
        editar: "Editar asesor"
    };

    $("tituloModalAsesor").textContent =
        titulos[modo];

    $("cancelarAsesor").textContent =
        modo === "ver"
            ? "Cerrar"
            : "Cancelar";

}

// =================================================
// ABRIR Y CERRAR MODAL
// =================================================

function abrirModalAsesor() {

    focoAnterior = document.activeElement;

    overflowAnterior =
        document.body.style.overflow;

    modalAsesor.hidden = false;

    pagina.inert = true;

    document.body.style.overflow = "hidden";

}

function cerrarModalAsesor() {

    if (ocupado || modalAsesor.hidden) return;

    modalAsesor.hidden = true;

    pagina.inert = false;

    document.body.style.overflow =
        overflowAnterior;

    formAsesor.reset();

    asesorActual = null;

    usuariosDisponibles = [];

    modoFormulario = "";

    mostrarErrorFormulario();

    configurarBotones();

    if (focoAnterior?.isConnected) {

        focoAnterior.focus();

    }

    focoAnterior = null;

}

// =================================================
// USUARIOS DISPONIBLES PARA CREAR ASESORES
// =================================================

async function abrirNuevoAsesor() {

    if (
        ocupado ||
        !modalAsesor.hidden ||
        !puedeGestionar("crear")
    ) return;

    prepararFormulario("crear");

    abrirModalAsesor();

    ocupado = true;

    configurarBotones();

    try {

        const respuesta = await api(
            "/api/asesores/disponibles"
        );

        usuariosDisponibles =
            respuesta.usuarios || [];

        usuariosDisponibles.forEach(usuario => {

            $("usuarioAsesor").add(

                new Option(
                    usuario.nombre +
                    " - " +
                    usuario.correo,

                    String(usuario.id)
                )

            );

        });

        if (!usuariosDisponibles.length) {

            mostrarErrorFormulario(
                "No existen usuarios disponibles " +
                "para registrar como asesores."
            );

        }

    } catch (error) {

        mostrarErrorFormulario(error.message);

    } finally {

        ocupado = false;

        configurarBotones();

        $("usuarioAsesor").focus();

    }

}

// =================================================
// SELECCIONAR USUARIO
// =================================================

$("usuarioAsesor").addEventListener(
    "change",
    () => {

        if (modoFormulario !== "crear") return;

        const seleccionado =
            usuariosDisponibles.find(usuario =>

                String(usuario.id) ===
                $("usuarioAsesor").value

            );

        mostrarDatosUsuario(seleccionado);

        mostrarErrorFormulario();

        configurarBotones();

    }
);

// =================================================
// CONSULTAR Y EDITAR ASESOR
// =================================================

async function abrirDetalle(asesor, modo) {

    if (
        ocupado ||
        !autorizado ||
        !modalAsesor.hidden
    ) return;

    if (
        modo === "editar" &&
        !puedeGestionar("editar")
    ) return;

    ocupado = true;

    configurarBotones();

    try {

        const respuesta = await api(
            "/api/asesores/" +
            encodeURIComponent(asesor.id)
        );

        const datos = respuesta.asesor;

        if (!datos) {

            throw new Error(
                "No se recibió el perfil comercial."
            );

        }

        if (
            modo === "editar" &&
            datos.rol !== "asesor"
        ) {

            throw new Error(
                "El usuario asociado ya no tiene rol asesor."
            );

        }

        prepararFormulario(modo);

        asesorActual = datos;

        $("usuarioAsesor").replaceChildren(

            new Option(
                datos.nombre,
                String(datos.usuario_id)
            )

        );

        $("usuarioAsesor").value =
            String(datos.usuario_id);

        mostrarDatosUsuario(datos);

        $("codigoAsesor").value =
            datos.codigo ?? "";

        $("telefonoAsesor").value =
            datos.telefono ?? "";

        $("observacionAsesor").value =
            datos.observaciones ?? "";

        $("estadoAsesor").checked =
            datos.activo === true;

        abrirModalAsesor();

    } catch (error) {

        notificar(error.message, "error");

    } finally {

        ocupado = false;

        configurarBotones();

        if (!modalAsesor.hidden) {

            const destino = modo === "editar"
                ? $("telefonoAsesor")
                : $("cerrarModalAsesor");

            destino.focus();

        }

    }

}

// =================================================
// GUARDAR ASESOR
// =================================================

formAsesor.addEventListener(
    "submit",
    async evento => {

        evento.preventDefault();

        if (
            ocupado ||
            modalAsesor.hidden
        ) return;

        const crear =
            modoFormulario === "crear";

        const editar =
            modoFormulario === "editar";

        if (
            !(crear && puedeGestionar("crear")) &&
            !(editar && puedeGestionar("editar"))
        ) return;

        mostrarErrorFormulario();

        const telefono =
            $("telefonoAsesor").value.trim();

        const observaciones =
            $("observacionAsesor").value.trim();

        if (
            telefono.length > 20 ||
            (
                telefono &&
                !/^[0-9+(). -]+$/.test(telefono)
            )
        ) {

            mostrarErrorFormulario(
                "Ingresa un teléfono válido."
            );

            return;

        }

        if (observaciones.length > 1000) {

            mostrarErrorFormulario(
                "Las observaciones no pueden superar " +
                "los 1000 caracteres."
            );

            return;

        }

        const datos = {
            telefono,
            observaciones
        };

        let ruta = "/api/asesores";

        let metodo = "POST";

        if (crear) {

            const usuarioId =
                $("usuarioAsesor").value;

            const disponible =
                usuariosDisponibles.some(usuario =>

                    String(usuario.id) === usuarioId

                );

            if (!disponible) {

                mostrarErrorFormulario(
                    "Selecciona un usuario disponible."
                );

                return;

            }

            datos.usuario_id = usuarioId;

        } else {

            if (!asesorActual) return;

            ruta += "/" +
                encodeURIComponent(asesorActual.id);

            metodo = "PUT";

        }

        ocupado = true;

        configurarBotones();

        try {

            const respuesta = await api(
                ruta,
                metodo,
                datos
            );

            notificar(
                respuesta.mensaje ||
                "Asesor guardado correctamente.",
                "success"
            );

            ocupado = false;

            cerrarModalAsesor();

            await cargarAsesores();

        } catch (error) {

            mostrarErrorFormulario(error.message);

        } finally {

            ocupado = false;

            configurarBotones();

        }

    }
);

// =================================================
// CAMBIAR ESTADO COMERCIAL
// =================================================

async function cambiarEstadoAsesor(asesor) {

    if (
        ocupado ||
        !puedeGestionar("estado")
    ) return;

    const activo = asesor.activo !== true;

    if (
        activo &&
        (
            asesor.usuario_activo !== true ||
            asesor.rol !== "asesor" ||
            !asesor.empresas?.length
        )
    ) {

        notificar(
            "El usuario no cumple las condiciones " +
            "para activar su perfil.",
            "error"
        );

        return;

    }

    const confirmado = window.confirm(

        "¿Deseas " +
        (activo ? "activar" : "inactivar") +
        " el perfil comercial de " +
        asesor.nombre +
        "?"

    );

    if (!confirmado) return;

    ocupado = true;

    configurarBotones();

    try {

        const respuesta = await api(

            "/api/asesores/" +
            encodeURIComponent(asesor.id) +
            "/estado",

            "PATCH",

            { activo }

        );

        notificar(
            respuesta.mensaje ||
            "Estado actualizado correctamente.",
            "success"
        );

        ocupado = false;

        await cargarAsesores();

    } catch (error) {

        notificar(error.message, "error");

    } finally {

        ocupado = false;

        configurarBotones();

    }

}

// =================================================
// EVENTOS DEL MODAL
// =================================================

nuevo.addEventListener(
    "click",
    abrirNuevoAsesor
);

$("cerrarModalAsesor").addEventListener(
    "click",
    cerrarModalAsesor
);

$("cancelarAsesor").addEventListener(
    "click",
    cerrarModalAsesor
);

modalAsesor.addEventListener(
    "click",
    evento => {

        if (evento.target === modalAsesor) {

            cerrarModalAsesor();

        }

    }
);

document.addEventListener(
    "keydown",
    evento => {

        if (modalAsesor.hidden) return;

        if (evento.key === "Escape") {

            evento.preventDefault();

            cerrarModalAsesor();

        }

        if (evento.key === "Tab") {

            const elementos = Array.from(

                modalAsesor.querySelectorAll(
                    "button:not([disabled]), " +
                    "input:not([disabled]), " +
                    "select:not([disabled]), " +
                    "textarea:not([disabled])"
                )

            ).filter(elemento =>
                elemento.getClientRects().length > 0
            );

            if (!elementos.length) return;

            const primero = elementos[0];

            const ultimo =
                elementos[elementos.length - 1];

            if (
                evento.shiftKey &&
                document.activeElement === primero
            ) {

                evento.preventDefault();

                ultimo.focus();

            } else if (
                !evento.shiftKey &&
                document.activeElement === ultimo
            ) {

                evento.preventDefault();

                primero.focus();

            }

        }

    }
);
// =================================================
// AUDITORÍA DE ASESORES
// =================================================

const modalAuditoria =
    $("modalAuditoriaAsesores");

const contenidoAuditoria =
    $("contenidoAuditoriaAsesores");

let focoAuditoriaAnterior = null;

let overflowAuditoriaAnterior = "";

// =================================================
// FORMATEAR DATOS DE AUDITORÍA
// =================================================

function formatearDatosAuditoria(datos) {

    if (!datos) return "Sin información";

    return [

        "Código: " +
            (datos.codigo ?? "—"),

        "Teléfono: " +
            (datos.telefono ?? "—"),

        "Observaciones: " +
            (datos.observaciones ?? "—"),

        "Perfil activo: " +
            (
                datos.activo === true
                    ? "Sí"
                    : datos.activo === false
                        ? "No"
                        : "—"
            )

    ].join("\n");

}

// =================================================
// GENERAR REGISTRO DE AUDITORÍA
// =================================================

function generarRegistroAuditoria(registro) {

    const detalle = elemento(
        "details",
        "ase-audit-entry"
    );

    const resumen = elemento("summary");

    resumen.append(

        elemento(
            "strong",
            "",
            registro.accion +
            " - " +
            registro.asesor_nombre
        ),

        elemento(
            "small",
            "",
            formatearFecha(registro.creado_en) +
            " | Responsable: " +
            registro.responsable_nombre +
            " | " +
            registro.codigo_asesor
        )

    );

    const informacion = elemento(
        "div",
        "ase-audit-grid"
    );

    // DATOS ANTERIORES

    const anteriores = elemento("div");

    anteriores.append(

        elemento(
            "strong",
            "",
            "Información anterior"
        ),

        elemento(
            "pre",
            "",
            formatearDatosAuditoria(
                registro.datos_anteriores
            )
        )

    );

    // DATOS NUEVOS

    const nuevos = elemento("div");

    nuevos.append(

        elemento(
            "strong",
            "",
            "Información nueva"
        ),

        elemento(
            "pre",
            "",
            formatearDatosAuditoria(
                registro.datos_nuevos
            )
        )

    );

    informacion.append(
        anteriores,
        nuevos
    );

    detalle.append(
        resumen,
        informacion
    );

    return detalle;

}

// =================================================
// ABRIR AUDITORÍA
// =================================================

async function abrirAuditoriaAsesores() {

    if (
        ocupado ||
        !autorizado ||
        !modalAsesor.hidden ||
        !modalAuditoria.hidden ||
        rol !== "administrador" ||
        !tienePermiso("asesores.ver")
    ) return;

    focoAuditoriaAnterior =
        document.activeElement;

    overflowAuditoriaAnterior =
        document.body.style.overflow;

    modalAuditoria.hidden = false;

    pagina.inert = true;

    document.body.style.overflow = "hidden";

    contenidoAuditoria.textContent =
        "Consultando auditoría...";

    ocupado = true;

    configurarBotones();

    try {

        const respuesta = await api(
            "/api/asesores/auditoria"
        );

        const registros =
            respuesta.auditoria || [];

        contenidoAuditoria.replaceChildren();

        if (!registros.length) {

            contenidoAuditoria.appendChild(

                elemento(
                    "div",
                    "ase-empty",
                    "No existen movimientos registrados."
                )

            );

            return;

        }

        registros.forEach(registro => {

            contenidoAuditoria.appendChild(
                generarRegistroAuditoria(registro)
            );

        });

    } catch (error) {

        contenidoAuditoria.textContent =
            error.message;

    } finally {

        ocupado = false;

        configurarBotones();

        $("cerrarAuditoriaAsesores").focus();

    }

}

// =================================================
// CERRAR AUDITORÍA
// =================================================

function cerrarAuditoriaAsesores() {

    if (
        ocupado ||
        modalAuditoria.hidden
    ) return;

    modalAuditoria.hidden = true;

    pagina.inert = false;

    document.body.style.overflow =
        overflowAuditoriaAnterior;

    contenidoAuditoria.replaceChildren();

    if (focoAuditoriaAnterior?.isConnected) {

        focoAuditoriaAnterior.focus();

    }

    focoAuditoriaAnterior = null;

}

// =================================================
// EVENTOS DE AUDITORÍA
// =================================================

auditoria.addEventListener(
    "click",
    abrirAuditoriaAsesores
);

$("cerrarAuditoriaAsesores").addEventListener(
    "click",
    cerrarAuditoriaAsesores
);

$("salirAuditoriaAsesores").addEventListener(
    "click",
    cerrarAuditoriaAsesores
);

modalAuditoria.addEventListener(
    "click",
    evento => {

        if (evento.target === modalAuditoria) {

            cerrarAuditoriaAsesores();

        }

    }
);

document.addEventListener(
    "keydown",
    evento => {

        if (modalAuditoria.hidden) return;

        if (evento.key === "Escape") {

            evento.preventDefault();

            cerrarAuditoriaAsesores();

        }

        if (evento.key === "Tab") {

            const elementos = Array.from(

                modalAuditoria.querySelectorAll(
                    "button:not([disabled]), summary"
                )

            ).filter(elemento =>
                elemento.getClientRects().length > 0
            );

            if (!elementos.length) return;

            const primero = elementos[0];

            const ultimo =
                elementos[elementos.length - 1];

            if (
                evento.shiftKey &&
                document.activeElement === primero
            ) {

                evento.preventDefault();

                ultimo.focus();

            } else if (
                !evento.shiftKey &&
                document.activeElement === ultimo
            ) {

                evento.preventDefault();

                primero.focus();

            }

        }

    }
);
    // =================================================
    // 17. INICIALIZACIÓN
    // =================================================

    configurarBotones();

    try {

        const sesion = await api(
            "/api/auth/sesion"
        );

        rol = sesion.usuario?.rol || "";

        const accesosCargados =
            window.ControlAccesos &&
            await window.ControlAccesos.cargar();

        if (
            !accesosCargados ||
            !tienePermiso("asesores.ver") ||
            !["administrador", "supervisor", "asesor"]
                .includes(rol)
        ) {

            throw new Error(
                "No tienes acceso al módulo de Asesores."
            );

        }

        autorizado = true;

        await cargarAsesores();

    } catch (error) {

        autorizado = false;

        actualizarIndicadores();

        mensajeTabla(error.message);

        resultado.textContent =
            "Acceso no disponible";

        notificar(error.message, "error");

    } finally {

        configurarBotones();

    }

});