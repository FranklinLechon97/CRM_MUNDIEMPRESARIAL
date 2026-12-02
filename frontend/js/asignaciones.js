
"use strict";

// =====================================================
// CRM MUNDIEMPRESARIAL
// MÓDULO DE ASIGNACIONES COMERCIALES
// ETAPA DE DISEÑO VISUAL
// =====================================================

document.addEventListener("DOMContentLoaded", async () => {

    // =================================================
    // 1. CONFIGURACIÓN GENERAL
    // =================================================

    const MODO_DISENO = true;

    const obtener = id => document.getElementById(id);

    const pagina = document.querySelector(".asg-page");

    let usuarioActual = null;

    let accesoAutorizado = false;

    let filtroActual = "todos";

    let modalActivo = null;

    let focoAnterior = null;

    let overflowAnterior = "";

    const clientesSeleccionados = new Set();


    // =================================================
    // 2. ICONOS SVG
    // =================================================

    const iconos = {

        "arrow-left":
            '<path d="m12 19-7-7 7-7M5 12h14"/>',

        "arrow-right":
            '<path d="M5 12h14m-7-7 7 7-7 7"/>',

        "arrow-left-right":
            '<path d="M8 3 3 8l5 5M3 8h18M16 11l5 5-5 5M21 16H3"/>',

        plus:
            '<path d="M12 5v14M5 12h14"/>',

        building:
            '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M9 21v-4h6v4M8 7h2M14 7h2M8 12h2M14 12h2"/>',

        shield:
            '<path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11z"/><path d="m9 12 2 2 4-4"/>',

        user:
            '<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2"/>',

        users:
            '<circle cx="9" cy="7" r="4"/><path d="M2 21v-2a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v2M16 3a4 4 0 0 1 0 8M22 21v-2a4 4 0 0 0-3-4"/>',

        "user-check":
            '<circle cx="9" cy="7" r="4"/><path d="M2 21v-2a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v2M16 11l2 2 4-4"/>',

        "user-plus":
            '<circle cx="9" cy="7" r="4"/><path d="M2 21v-2a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v2M19 8v6M16 11h6"/>',

        contact:
            '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="12" cy="9" r="3"/><path d="M6 18a6 6 0 0 1 12 0"/>',

        history:
            '<path d="M3 12a9 9 0 1 0 9-9 9 9 0 0 0-7 3.4L3 9M3 3v6h6M12 7v5l3 2"/>',

        info:
            '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',

        refresh:
            '<path d="M20 7v5h-5M4 17v-5h5M6 7a8 8 0 0 1 14 5M18 17a8 8 0 0 1-14-5"/>',

        search:
            '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',

        "filter-x":
            '<path d="M3 4h18l-7 8v5l-4 3v-8zM17 17l5 5M22 17l-5 5"/>',

        close:
            '<path d="m6 6 12 12M18 6 6 18"/>',

        chart:
            '<path d="M3 3v18h18M8 16v-5M13 16V7M18 16V4"/>',

        "check-square":
            '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="m7 12 3 3 7-7"/>',

        settings:
            '<path d="M4 7h16M4 12h16M4 17h16"/><circle cx="8" cy="7" r="2" fill="white"/><circle cx="15" cy="12" r="2" fill="white"/><circle cx="10" cy="17" r="2" fill="white"/>',

        "file-text":
            '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 13h8M8 17h8"/>'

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

                ${iconos[nombre] || iconos.info}

            </svg>
        `;

    }

    document.querySelectorAll("[data-icon]")
        .forEach(elemento => {

            elemento.innerHTML =
                icono(elemento.dataset.icon);

        });


    // =================================================
    // 3. ELEMENTOS PRINCIPALES
    // =================================================

    const btnNuevaAsignacion =
        obtener("btnNuevaAsignacion");

    const btnHistorial =
        obtener("btnHistorialAsignaciones");

    const btnCargaComercial =
        obtener("btnCargaComercial");

    const btnActualizar =
        obtener("btnActualizarAsignaciones");

    const btnLimpiar =
        obtener("btnLimpiarAsignaciones");

    const buscarAsignacion =
        obtener("buscarAsignacion");

    const filtroAsesor =
        obtener("filtroAsesorAsignacion");

    const filtroEstado =
        obtener("filtroEstadoAsignacion");

    const resultado =
        obtener("resultadoAsignaciones");

    const pestanas = Array.from(
        document.querySelectorAll(".asg-tab")
    );


    // =================================================
    // 4. ELEMENTOS DE ASIGNACIÓN
    // =================================================

    const modalAsignacion =
        obtener("modalAsignacion");

    const formAsignacion =
        obtener("formAsignacion");

    const seccionIndividual =
        obtener("seccionAsignacionIndividual");

    const seccionMasiva =
        obtener("seccionAsignacionMasiva");

    const observacion =
        obtener("observacionAsignacion");

    const contadorObservacion =
        obtener("contadorObservacionAsignacion");

    const guardarAsignacion =
        obtener("guardarAsignacion");

    const tiposAsignacion = Array.from(

        document.querySelectorAll(
            'input[name="tipoAsignacion"]'
        )

    );


    // =================================================
    // 5. ELEMENTOS DE REASIGNACIÓN
    // =================================================

    const modalReasignacion =
        obtener("modalReasignacion");

    const formReasignacion =
        obtener("formReasignacion");

    const motivoReasignacion =
        obtener("motivoReasignacion");

    const contadorMotivo =
        obtener("contadorMotivoReasignacion");

    const guardarReasignacion =
        obtener("guardarReasignacion");


    // =================================================
    // 6. MODALES COMPLEMENTARIOS
    // =================================================

    const modalCarga =
        obtener("modalCargaComercial");

    const modalHistorial =
        obtener("modalHistorialAsignaciones");

    const fechaDesde =
        obtener("asignacionFechaDesde");

    const fechaHasta =
        obtener("asignacionFechaHasta");

    const modales = [

        modalAsignacion,
        modalReasignacion,
        modalCarga,
        modalHistorial

    ];


    // =================================================
    // 7. NOTIFICACIONES
    // =================================================

    function notificar(mensaje, tipo = "info") {

        const toast =
            document.createElement("div");

        toast.className =
            `asg-toast asg-toast-${tipo}`;

        toast.textContent = mensaje;

        obtener("notificacionesAsignaciones")
            .appendChild(toast);

        setTimeout(() => {

            toast.remove();

        }, 4000);

    }


    // =================================================
    // 8. CONTROL DE PERMISOS GENERALES
    // =================================================

    function tienePermiso(codigo) {

        return window.ControlAccesos
            ?.tienePermiso(codigo) === true;

    }

    function puedeAsignar() {

        return accesoAutorizado &&
            tienePermiso("clientes.asignar");

    }

    async function cargarAccesos() {

        try {

            if (!window.ControlAccesos) {

                throw new Error(
                    "Controlador de accesos no disponible."
                );

            }

            const cargado =
                await window.ControlAccesos.cargar();

            if (!cargado) {

                throw new Error(
                    "No se pudieron verificar los permisos."
                );

            }

            usuarioActual =
                window.ControlAccesos.obtenerUsuario();

            if (!usuarioActual ||
                !tienePermiso("clientes.asignar")) {

                pagina.hidden = true;

                notificar(
                    "No tienes autorización para acceder a Asignaciones.",
                    "error"
                );

                return false;

            }

            accesoAutorizado = true;

            return true;

        } catch (error) {

            console.error(
                "Error de permisos:",
                error
            );

            resultado.textContent =
                "No se pudieron verificar los permisos.";

            notificar(
                error.message,
                "error"
            );

            return false;

        }

    }


    // =================================================
    // 9. CONFIGURACIÓN DE CONTROLES
    // =================================================

    function configurarControles(habilitado) {

        [

            btnNuevaAsignacion,
            btnHistorial,
            btnCargaComercial,
            btnLimpiar,
            buscarAsignacion,
            filtroAsesor,
            filtroEstado,
            ...pestanas

        ].forEach(elemento => {

            elemento.disabled = !habilitado;

        });

        // Operaciones reales pendientes de conexión.

        [

            btnActualizar,
            guardarAsignacion,
            guardarReasignacion,

            obtener("seleccionarTodosClientes"),
            obtener("btnAsignarSeleccionados"),
            obtener("empresaNuevaAsignacion"),
            obtener("clienteAsignacion"),
            obtener("buscarClientesMasivos"),
            obtener("asesorNuevaAsignacion"),
            obtener("nuevoAsesorReasignacion"),
            obtener("buscarAsesorCarga"),
            obtener("btnConsultarHistorialAsignacion")

        ].forEach(elemento => {

            elemento.disabled = true;

        });

    }


    // =================================================
    // 10. INDICADORES
    // =================================================

    function inicializarIndicadores() {

        const indicadores = [

            "asgTotalClientes",
            "asgClientesAsignados",
            "asgClientesPendientes",
            "asgAsesoresDisponibles",
            "asgContadorTodos",
            "asgContadorAsignados",
            "asgContadorPendientes",
            "cargaTotalAsesor",
            "cargaActivosAsesor",
            "cargaInactivosAsesor"

        ];

        indicadores.forEach(id => {

            obtener(id).textContent = "—";

        });

        obtener("empresaAsignacionActual")
            .textContent =
                "Empresa pendiente de selección";

    }


    // =================================================
    // 11. PESTAÑAS DE DISTRIBUCIÓN
    // =================================================

    function seleccionarFiltro(filtro) {

        if (!puedeAsignar()) return;

        if (![
            "todos",
            "asignados",
            "pendientes"
        ].includes(filtro)) {

            return;

        }

        filtroActual = filtro;

        pestanas.forEach(pestana => {

            const seleccionada =
                pestana.dataset.filtro === filtro;

            pestana.classList.toggle(
                "active",
                seleccionada
            );

            pestana.setAttribute(
                "aria-pressed",
                String(seleccionada)
            );

        });

        limpiarSeleccion();

        actualizarEstadoVacio();

        actualizarFiltros();

    }

    function actualizarEstadoVacio() {

        const titulo =
            obtener("tituloAsignacionesVacio");

        const descripcion =
            obtener("descripcionAsignacionesVacio");

        switch (filtroActual) {

            case "asignados":

                titulo.textContent =
                    "Clientes asignados";

                descripcion.textContent =
                    "Aquí se visualizarán los clientes con asesor responsable.";

                break;

            case "pendientes":

                titulo.textContent =
                    "Clientes sin asignar";

                descripcion.textContent =
                    "Aquí se visualizarán los clientes pendientes de distribución.";

                break;

            default:

                titulo.textContent =
                    "Distribución de clientes";

                descripcion.textContent =
                    "Los clientes y sus asignaciones se visualizarán aquí.";

        }

    }


    // =================================================
    // 12. FILTROS VISUALES
    // =================================================

    function actualizarFiltros() {

        if (!puedeAsignar()) return;

        const filtrosActivos =

            buscarAsignacion.value.trim() ||
            filtroAsesor.value ||
            filtroEstado.value ||
            filtroActual !== "todos";

        resultado.textContent = filtrosActivos

            ? "Filtros seleccionados · Datos pendientes de conexión"

            : "Diseño disponible · Datos pendientes de conexión";

    }

    function limpiarFiltros() {

        if (!puedeAsignar()) return;

        buscarAsignacion.value = "";

        filtroAsesor.value = "";

        filtroEstado.value = "";

        seleccionarFiltro("todos");

    }


    // =================================================
    // 13. SELECCIÓN MASIVA
    // =================================================

    function actualizarSeleccion() {

        const total =
            clientesSeleccionados.size;

        obtener("totalSeleccionados")
            .textContent =
                `${total} clientes seleccionados`;

        obtener("contadorClientesMasivos")
            .textContent =
                `${total} clientes seleccionados`;

        obtener("barraSeleccionMasiva")
            .hidden = total === 0;

        obtener("btnAsignarSeleccionados")
            .disabled = true;

    }

    function limpiarSeleccion() {

        clientesSeleccionados.clear();

        obtener("seleccionarTodosClientes")
            .checked = false;

        obtener("seleccionarTodosClientes")
            .indeterminate = false;

        actualizarSeleccion();

    }


    // =================================================
    // 14. CONTROL GENERAL DE MODALES
    // =================================================

    function abrirModal(modal, elementoFoco) {

        if (!puedeAsignar() ||
            modalActivo) {

            return;

        }

        focoAnterior =
            document.activeElement;

        overflowAnterior =
            document.body.style.overflow;

        modalActivo = modal;

        modal.hidden = false;

        pagina.inert = true;

        document.body.style.overflow =
            "hidden";

        elementoFoco?.focus();

    }

    function cerrarModal() {

        if (!modalActivo) return;

        const modalCerrado =
            modalActivo;

        modalCerrado.hidden = true;

        modalActivo = null;

        pagina.inert = false;

        document.body.style.overflow =
            overflowAnterior;

        if (modalCerrado === modalAsignacion) {

            limpiarFormularioAsignacion();

        }

        if (modalCerrado === modalReasignacion) {

            limpiarFormularioReasignacion();

        }

        if (focoAnterior?.isConnected) {

            focoAnterior.focus();

        }

        focoAnterior = null;

    }


    // =================================================
    // 15. TIPO DE ASIGNACIÓN
    // =================================================

    function cambiarTipoAsignacion(tipo) {

        if (!["individual", "masiva"].includes(tipo)) {

            return;

        }

        const esMasiva =
            tipo === "masiva";

        seccionIndividual.hidden =
            esMasiva;

        seccionMasiva.hidden =
            !esMasiva;

        tiposAsignacion.forEach(radio => {

            radio.checked =
                radio.value === tipo;

        });

        obtener("tituloModalAsignacion")
            .textContent = esMasiva

                ? "Nueva asignación masiva"

                : "Nueva asignación";

        guardarAsignacion.innerHTML =

            `${icono("user-check")}
            ${esMasiva
                ? "Confirmar asignación masiva"
                : "Confirmar asignación"}`;

        guardarAsignacion.disabled = true;

    }


    // =================================================
    // 16. CONTADORES DE CARACTERES
    // =================================================

    function actualizarContadores() {

        contadorObservacion.textContent =
            `${observacion.value.length} / 500`;

        contadorMotivo.textContent =
            `${motivoReasignacion.value.length} / 500`;

        guardarAsignacion.disabled = true;

        guardarReasignacion.disabled = true;

    }


    // =================================================
    // 17. LIMPIAR ERRORES
    // =================================================

    function limpiarError(id) {

        const elemento = obtener(id);

        elemento.textContent = "";

        elemento.hidden = true;

    }

    function mostrarError(id, mensaje) {

        const elemento = obtener(id);

        elemento.textContent = mensaje;

        elemento.hidden = false;

    }


    // =================================================
    // 18. FORMULARIO DE NUEVA ASIGNACIÓN
    // =================================================

    function limpiarFormularioAsignacion() {

        formAsignacion.reset();

        limpiarError("errorAsignacion");

        cambiarTipoAsignacion("individual");

        limpiarSeleccion();

        obtener("nombreClienteAsignacion")
            .textContent =
                "Ningún cliente seleccionado";

        obtener("asesorActualCliente")
            .textContent =
                "Asesor actual: —";

        [

            "cargaTotalAsesor",
            "cargaActivosAsesor",
            "cargaInactivosAsesor"

        ].forEach(id => {

            obtener(id).textContent = "—";

        });

        actualizarContadores();

    }

    function abrirAsignacion(tipo = "individual") {

        if (!puedeAsignar() ||
            modalActivo) {

            return;

        }

        limpiarFormularioAsignacion();

        cambiarTipoAsignacion(tipo);

        abrirModal(

            modalAsignacion,

            tiposAsignacion.find(
                radio => radio.checked
            )

        );

    }


    // =================================================
    // 19. FORMULARIO DE REASIGNACIÓN
    // =================================================

    function limpiarFormularioReasignacion() {

        formReasignacion.reset();

        limpiarError("errorReasignacion");

        [

            "clienteReasignacionNombre",
            "clienteReasignacionIdentificacion",
            "empresaReasignacion",
            "asesorAnteriorReasignacion"

        ].forEach(id => {

            obtener(id).textContent = "—";

        });

        obtener("asesorNuevoReasignacion")
            .textContent = "Por seleccionar";

        actualizarContadores();

    }

    function abrirReasignacion(cliente) {

        if (!puedeAsignar() ||
            modalActivo) {

            return;

        }

        if (!cliente) {

            notificar(
                "No se encontró un cliente válido.",
                "error"
            );

            return;

        }

        limpiarFormularioReasignacion();

        obtener("clienteReasignacionNombre")
            .textContent =
                cliente.nombre || "—";

        obtener("clienteReasignacionIdentificacion")
            .textContent =
                cliente.identificacion || "—";

        obtener("empresaReasignacion")
            .textContent =
                cliente.empresa || "—";

        obtener("asesorAnteriorReasignacion")
            .textContent =
                cliente.asesor || "—";

        abrirModal(

            modalReasignacion,

            motivoReasignacion

        );

    }


    // =================================================
    // 20. CARGA COMERCIAL
    // =================================================

    function abrirCargaComercial() {

        if (!puedeAsignar()) return;

        obtener("buscarAsesorCarga")
            .value = "";

        obtener("ordenCargaComercial")
            .value = "mayor";

        abrirModal(

            modalCarga,

            obtener("ordenCargaComercial")

        );

    }


    // =================================================
    // 21. HISTORIAL DE ASIGNACIONES
    // =================================================

    function abrirHistorial() {

        if (!puedeAsignar()) return;

        fechaDesde.value = "";

        fechaHasta.value = "";

        fechaDesde.setCustomValidity("");

        fechaHasta.setCustomValidity("");

        fechaDesde.removeAttribute("max");

        fechaHasta.removeAttribute("min");

        obtener("tipoMovimientoAsignacion")
            .value = "";

        abrirModal(

            modalHistorial,

            fechaDesde

        );

    }

    function validarFechas() {

        fechaDesde.setCustomValidity("");

        fechaHasta.setCustomValidity("");

        if (fechaDesde.value) {

            fechaHasta.min =
                fechaDesde.value;

        } else {

            fechaHasta.removeAttribute("min");

        }

        if (fechaHasta.value) {

            fechaDesde.max =
                fechaHasta.value;

        } else {

            fechaDesde.removeAttribute("max");

        }

        if (fechaDesde.value &&
            fechaHasta.value &&
            fechaDesde.value > fechaHasta.value) {

            fechaHasta.setCustomValidity(

                "La fecha final no puede ser anterior a la inicial."

            );

            fechaHasta.reportValidity();

        }

        obtener("btnConsultarHistorialAsignacion")
            .disabled = true;

    }


    // =================================================
    // 22. EVENTOS PRINCIPALES
    // =================================================

    btnNuevaAsignacion.addEventListener(

        "click",

        () => abrirAsignacion("individual")

    );

    btnHistorial.addEventListener(

        "click",

        abrirHistorial

    );

    btnCargaComercial.addEventListener(

        "click",

        abrirCargaComercial

    );

    btnLimpiar.addEventListener(

        "click",

        limpiarFiltros

    );

    pestanas.forEach(pestana => {

        pestana.addEventListener("click", () => {

            seleccionarFiltro(
                pestana.dataset.filtro
            );

        });

    });

    buscarAsignacion.addEventListener(

        "input",

        actualizarFiltros

    );

    filtroAsesor.addEventListener(

        "change",

        actualizarFiltros

    );

    filtroEstado.addEventListener(

        "change",

        actualizarFiltros

    );


    // =================================================
    // 23. EVENTOS DE FORMULARIOS
    // =================================================

    tiposAsignacion.forEach(radio => {

        radio.addEventListener("change", () => {

            if (radio.checked) {

                cambiarTipoAsignacion(
                    radio.value
                );

            }

        });

    });

    observacion.addEventListener("input", () => {

        limpiarError("errorAsignacion");

        actualizarContadores();

    });

    motivoReasignacion.addEventListener(

        "input",

        () => {

            limpiarError("errorReasignacion");

            actualizarContadores();

        }

    );

    obtener("confirmarAsignacion")
        .addEventListener("change", () => {

            limpiarError("errorAsignacion");

            guardarAsignacion.disabled = true;

        });

    obtener("confirmarReasignacion")
        .addEventListener("change", () => {

            limpiarError("errorReasignacion");

            guardarReasignacion.disabled = true;

        });


    // =================================================
    // 24. BLOQUEO DE OPERACIONES REALES
    // =================================================

    formAsignacion.addEventListener(

        "submit",

        evento => {

            evento.preventDefault();

            if (!puedeAsignar()) {

                mostrarError(

                    "errorAsignacion",

                    "No tienes autorización para asignar clientes."

                );

                return;

            }

            notificar(

                "El registro de asignaciones está pendiente de conexión.",

                "info"

            );

        }

    );

    formReasignacion.addEventListener(

        "submit",

        evento => {

            evento.preventDefault();

            if (!puedeAsignar()) {

                mostrarError(

                    "errorReasignacion",

                    "No tienes autorización para reasignar clientes."

                );

                return;

            }

            notificar(

                "La reasignación está pendiente de conexión.",

                "info"

            );

        }

    );


    // =================================================
    // 25. EVENTOS DE SELECCIÓN MASIVA
    // =================================================

    obtener("btnCancelarSeleccion")
        .addEventListener(

            "click",

            limpiarSeleccion

        );


    // =================================================
    // 26. EVENTOS DEL HISTORIAL
    // =================================================

    fechaDesde.addEventListener(

        "change",

        validarFechas

    );

    fechaHasta.addEventListener(

        "change",

        validarFechas

    );

    obtener("tipoMovimientoAsignacion")
        .addEventListener(

            "change",

            validarFechas

        );


    // =================================================
    // 27. BOTONES PARA CERRAR MODALES
    // =================================================

    [

        "cerrarModalAsignacion",
        "cancelarAsignacion",
        "cerrarModalReasignacion",
        "cancelarReasignacion",
        "cerrarCargaComercial",
        "btnCerrarCargaComercial",
        "cerrarHistorialAsignaciones",
        "btnCerrarHistorialAsignaciones"

    ].forEach(id => {

        obtener(id).addEventListener(

            "click",

            cerrarModal

        );

    });

    modales.forEach(modal => {

        modal.addEventListener("click", evento => {

            if (evento.target === modal &&
                modalActivo === modal) {

                cerrarModal();

            }

        });

    });


    // =================================================
    // 28. ACCESIBILIDAD DE MODALES
    // =================================================

    document.addEventListener(

        "keydown",

        evento => {

            if (!modalActivo) return;

            if (evento.key === "Escape") {

                evento.preventDefault();

                cerrarModal();

                return;

            }

            if (evento.key !== "Tab") return;

            const elementos = Array.from(

                modalActivo.querySelectorAll(

                    'button:not([disabled]), ' +
                    'input:not([disabled]), ' +
                    'select:not([disabled]), ' +
                    'textarea:not([disabled]), ' +
                    'a[href]'

                )

            ).filter(elemento => {

                return elemento
                    .getClientRects().length > 0;

            });

            if (!elementos.length) return;

            const primero =
                elementos[0];

            const ultimo =
                elementos[elementos.length - 1];

            if (evento.shiftKey &&
                document.activeElement === primero) {

                evento.preventDefault();

                ultimo.focus();

            } else if (!evento.shiftKey &&
                       document.activeElement === ultimo) {

                evento.preventDefault();

                primero.focus();

            }

        }

    );


    // =================================================
    // 29. CONTROL DE NAVEGACIÓN
    // =================================================

    window.addEventListener(

        "pageshow",

        evento => {

            if (evento.persisted) {

                window.location.reload();

            }

        }

    );


    // =================================================
    // 30. VISTAS PREVIAS DE DISEÑO
    // =================================================

    function vistaPrevia(tipo = "individual") {

        if (!MODO_DISENO ||
            !puedeAsignar()) {

            return;

        }

        switch (tipo) {

            case "individual":

                abrirAsignacion("individual");

                break;

            case "masiva":

                abrirAsignacion("masiva");

                break;

            case "reasignacion":

                abrirReasignacion({

                    nombre:
                        "Vista previa de diseño",

                    identificacion:
                        "—",

                    empresa:
                        "Pendiente de selección",

                    asesor:
                        "Asesor pendiente de conexión"

                });

                break;

            case "carga":

                abrirCargaComercial();

                break;

            case "historial":

                abrirHistorial();

                break;

        }

    }


    // =================================================
    // 31. INICIALIZACIÓN DEL MÓDULO
    // =================================================

    configurarControles(false);

    inicializarIndicadores();

    limpiarSeleccion();

    resultado.textContent =
        "Verificando permisos de acceso...";

    const accesoValido =
        await cargarAccesos();

    if (!accesoValido) return;

    configurarControles(true);

    seleccionarFiltro("todos");

    actualizarContadores();

    if (MODO_DISENO) {

        window.ModuloAsignaciones =
            Object.freeze({

                vistaPrevia

            });

    }

    console.info(

        "CRM MUNDIEMPRESARIAL: módulo de Asignaciones inicializado."

    );

});
