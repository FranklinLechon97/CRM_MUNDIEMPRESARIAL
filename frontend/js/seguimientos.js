
"use strict";

// =====================================================
// CRM MUNDIEMPRESARIAL
// MÓDULO DE SEGUIMIENTOS COMERCIALES
// ETAPA DE DISEÑO VISUAL
// =====================================================

document.addEventListener("DOMContentLoaded", async () => {

    // =================================================
    // 1. CONFIGURACIÓN GENERAL
    // =================================================

    const MODO_DISENO = true;

    const obtener = id => document.getElementById(id);

    const pagina = document.querySelector(".seg-page");

    let usuarioActual = null;
    let accesoAutorizado = false;
    let estadoActual = "todos";
    let modalActivo = null;
    let focoAnterior = null;
    let overflowAnterior = "";


    // =================================================
    // 2. ICONOS SVG
    // =================================================

    const iconos = {

        "arrow-left":
            '<path d="m12 19-7-7 7-7M5 12h14"/>',

        plus:
            '<path d="M12 5v14M5 12h14"/>',

        building:
            '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M9 21v-4h6v4M8 7h2M14 7h2M8 12h2M14 12h2"/>',

        shield:
            '<path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11z"/><path d="m9 12 2 2 4-4"/>',

        user:
            '<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2"/>',

        "clipboard-list":
            '<rect x="5" y="4" width="14" height="18" rx="2"/><rect x="9" y="2" width="6" height="4" rx="1" fill="white"/><path d="M9 11h6M9 15h6M9 19h4"/>',

        clock:
            '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',

        "check-circle":
            '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',

        "alert-circle":
            '<circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/>',

        calendar:
            '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18M8 15h2M14 15h2"/>',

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

        save:
            '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h12l4 4v12a2 2 0 0 1-2 2z"/><path d="M7 3v6h10V3M7 21v-8h10v8"/>',

        history:
            '<path d="M3 12a9 9 0 1 0 9-9 9 9 0 0 0-7 3.4L3 9M3 3v6h6M12 7v5l3 2"/>',

        edit:
            '<path d="m16 3 5 5-12 12-6 1 1-6zM13 6l5 5"/>',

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

    const btnNuevo =
        obtener("btnNuevoSeguimiento");

    const btnAgenda =
        obtener("btnAgendaSeguimientos");

    const btnActualizar =
        obtener("btnActualizarSeguimientos");

    const btnLimpiar =
        obtener("btnLimpiarSeguimientos");

    const buscador =
        obtener("buscarSeguimiento");

    const filtroAsesor =
        obtener("filtroAsesorSeguimiento");

    const filtroTipo =
        obtener("filtroTipoSeguimiento");

    const filtroResultado =
        obtener("filtroResultadoSeguimiento");

    const filtroFechaDesde =
        obtener("filtroFechaDesde");

    const filtroFechaHasta =
        obtener("filtroFechaHasta");

    const resultado =
        obtener("resultadoSeguimientos");

    const pestanas = Array.from(
        document.querySelectorAll(".seg-tab")
    );


    // =================================================
    // 4. FORMULARIO DE SEGUIMIENTO
    // =================================================

    const modalSeguimiento =
        obtener("modalSeguimiento");

    const formSeguimiento =
        obtener("formSeguimiento");

    const guardarSeguimiento =
        obtener("guardarSeguimiento");

    const fechaGestion =
        obtener("fechaGestion");

    const horaGestion =
        obtener("horaGestion");

    const observacion =
        obtener("observacionSeguimiento");

    const contadorObservacion =
        obtener("contadorObservacionSeguimiento");

    const programarProximo =
        obtener("programarProximoSeguimiento");

    const seccionProximo =
        obtener("seccionProximoSeguimiento");

    const fechaProxima =
        obtener("fechaProximoSeguimiento");

    const horaProxima =
        obtener("horaProximoSeguimiento");

    const tipoProximo =
        obtener("tipoProximoSeguimiento");

    const prioridad =
        obtener("prioridadSeguimiento");

    const actividadProxima =
        obtener("actividadProximoSeguimiento");


    // =================================================
    // 5. MODALES COMPLEMENTARIOS
    // =================================================

    const modalDetalle =
        obtener("modalDetalleSeguimiento");

    const modalHistorial =
        obtener("modalHistorialSeguimientos");

    const modalAgenda =
        obtener("modalAgendaSeguimientos");

    const modalCompletar =
        obtener("modalCompletarSeguimiento");

    const formCompletar =
        obtener("formCompletarSeguimiento");

    const observacionCompletar =
        obtener("observacionCompletarSeguimiento");

    const guardarCompletar =
        obtener("guardarCompletarSeguimiento");

    const historialDesde =
        obtener("historialFechaDesde");

    const historialHasta =
        obtener("historialFechaHasta");

    const modales = [

        modalSeguimiento,
        modalDetalle,
        modalHistorial,
        modalAgenda,
        modalCompletar

    ];


    // =================================================
    // 6. NOTIFICACIONES
    // =================================================

    function notificar(mensaje, tipo = "info") {

        const toast =
            document.createElement("div");

        toast.className =
            `seg-toast seg-toast-${tipo}`;

        toast.textContent = mensaje;

        obtener("notificacionesSeguimientos")
            .appendChild(toast);

        setTimeout(() => {

            toast.remove();

        }, 4000);

    }


    // =================================================
    // 7. PERMISOS GENERALES
    // =================================================

    function tienePermiso(codigo) {

        return window.ControlAccesos
            ?.tienePermiso(codigo) === true;

    }

    function puedeGestionar() {

        return accesoAutorizado &&
            tienePermiso("seguimientos.gestionar");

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
                !tienePermiso("seguimientos.gestionar")) {

                pagina.hidden = true;

                notificar(
                    "No tienes autorización para acceder a Seguimientos.",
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

            pagina.hidden = true;

            notificar(
                "No se pudieron verificar los permisos.",
                "error"
            );

            return false;

        }

    }


    // =================================================
    // 8. CONFIGURACIÓN DE CONTROLES
    // =================================================

    function configurarControles(habilitado) {

        [

            btnNuevo,
            btnAgenda,
            btnLimpiar,
            buscador,
            filtroAsesor,
            filtroTipo,
            filtroResultado,
            filtroFechaDesde,
            filtroFechaHasta,
            ...pestanas

        ].forEach(elemento => {

            elemento.disabled = !habilitado;

        });

        // Operaciones pendientes de conexión.

        [

            btnActualizar,
            guardarSeguimiento,
            guardarCompletar,

            obtener("empresaRegistroSeguimiento"),
            obtener("clienteSeguimiento"),
            obtener("btnEditarSeguimiento"),
            obtener("btnHistorialDesdeDetalle"),
            obtener("btnConsultarHistorialSeguimiento"),
            obtener("buscarActividadAgenda")

        ].forEach(elemento => {

            elemento.disabled = true;

        });

        if (usuarioActual?.rol === "asesor") {

            filtroAsesor.hidden = true;
            filtroAsesor.disabled = true;

        }

    }


    // =================================================
    // 9. INDICADORES COMERCIALES
    // =================================================

    function inicializarIndicadores() {

        [

            "totalSeguimientos",
            "seguimientosPendientes",
            "seguimientosRealizados",
            "seguimientosVencidos",

            "contadorSeguimientosTodos",
            "contadorSeguimientosPendientes",
            "contadorSeguimientosRealizados",
            "contadorSeguimientosVencidos",

            "agendaActividadesHoy",
            "agendaActividadesProximas",
            "agendaActividadesVencidas"

        ].forEach(id => {

            obtener(id).textContent = "—";

        });

        obtener("empresaSeguimientoActual")
            .textContent =
                "Empresa pendiente de selección";

    }


    // =================================================
    // 10. FECHA Y HORA DE ECUADOR
    // =================================================

    function obtenerFechaHoraActual() {

        const partes =
            new Intl.DateTimeFormat("en-CA", {

                timeZone: "America/Guayaquil",

                year: "numeric",
                month: "2-digit",
                day: "2-digit",

                hour: "2-digit",
                minute: "2-digit",

                hourCycle: "h23"

            }).formatToParts(new Date());

        const valores = {};

        partes.forEach(parte => {

            valores[parte.type] =
                parte.value;

        });

        return {

            fecha:
                `${valores.year}-${valores.month}-${valores.day}`,

            hora:
                `${valores.hour}:${valores.minute}`

        };

    }


    // =================================================
    // 11. PESTAÑAS DE SEGUIMIENTOS
    // =================================================

    function seleccionarEstado(estado) {

        if (!puedeGestionar()) return;

        if (![

            "todos",
            "pendientes",
            "realizados",
            "vencidos"

        ].includes(estado)) {

            return;

        }

        estadoActual = estado;

        pestanas.forEach(pestana => {

            const seleccionada =
                pestana.dataset.estado === estado;

            pestana.classList.toggle(
                "active",
                seleccionada
            );

            pestana.setAttribute(
                "aria-pressed",
                String(seleccionada)
            );

        });

        actualizarEstadoVacio();

        actualizarFiltros();

    }

    function actualizarEstadoVacio() {

        const titulo =
            obtener("tituloSeguimientosVacio");

        const descripcion =
            obtener("descripcionSeguimientosVacio");

        const textos = {

            todos: {

                titulo:
                    "Seguimientos comerciales",

                descripcion:
                    "Las gestiones realizadas con los clientes se visualizarán aquí."

            },

            pendientes: {

                titulo:
                    "Seguimientos pendientes",

                descripcion:
                    "Aquí se visualizarán las actividades comerciales pendientes de realizar."

            },

            realizados: {

                titulo:
                    "Seguimientos realizados",

                descripcion:
                    "Aquí se visualizarán las gestiones comerciales completadas."

            },

            vencidos: {

                titulo:
                    "Seguimientos vencidos",

                descripcion:
                    "Aquí se visualizarán las actividades pendientes cuya fecha programada ha vencido."

            }

        };

        titulo.textContent =
            textos[estadoActual].titulo;

        descripcion.textContent =
            textos[estadoActual].descripcion;

    }


    // =================================================
    // 12. FILTROS COMERCIALES
    // =================================================

    function actualizarFiltros() {

        if (!puedeGestionar()) return;

        const filtrosActivos =

            buscador.value.trim() ||
            filtroAsesor.value ||
            filtroTipo.value ||
            filtroResultado.value ||
            filtroFechaDesde.value ||
            filtroFechaHasta.value ||
            estadoActual !== "todos";

        resultado.textContent = filtrosActivos

            ? "Filtros seleccionados · Datos pendientes de conexión"

            : "Diseño disponible · Datos pendientes de conexión";

    }

    function limpiarFiltros() {

        if (!puedeGestionar()) return;

        buscador.value = "";

        filtroAsesor.value = "";
        filtroTipo.value = "";
        filtroResultado.value = "";

        limpiarRangoFechas(
            filtroFechaDesde,
            filtroFechaHasta
        );

        seleccionarEstado("todos");

    }


    // =================================================
    // 13. VALIDACIÓN DE RANGOS DE FECHAS
    // =================================================

    function limpiarRangoFechas(desde, hasta) {

        desde.value = "";
        hasta.value = "";

        desde.setCustomValidity("");
        hasta.setCustomValidity("");

        desde.removeAttribute("max");
        hasta.removeAttribute("min");

    }

    function validarRangoFechas(desde, hasta) {

        desde.setCustomValidity("");
        hasta.setCustomValidity("");

        if (desde.value) {

            hasta.min = desde.value;

        } else {

            hasta.removeAttribute("min");

        }

        if (hasta.value) {

            desde.max = hasta.value;

        } else {

            desde.removeAttribute("max");

        }

        if (
            desde.value &&
            hasta.value &&
            desde.value > hasta.value
        ) {

            hasta.setCustomValidity(

                "La fecha final no puede ser anterior a la inicial."

            );

            hasta.reportValidity();

            return false;

        }

        return true;

    }


    // =================================================
    // 14. CONTROL GENERAL DE MODALES
    // =================================================

    function abrirModal(modal, elementoFoco) {

        if (!puedeGestionar() ||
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

        if (modalCerrado === modalSeguimiento) {

            limpiarFormulario();

        }

        if (modalCerrado === modalCompletar) {

            limpiarFormularioCompletar();

        }

        if (focoAnterior?.isConnected) {

            focoAnterior.focus();

        }

        focoAnterior = null;

    }


    // =================================================
    // 15. CONTADORES DE CARACTERES
    // =================================================

    function actualizarContadores() {

        contadorObservacion.textContent =
            `${observacion.value.length} / 2000`;

        obtener("contadorProximaActividad")
            .textContent =
                `${actividadProxima.value.length} / 500`;

        obtener("contadorCompletarSeguimiento")
            .textContent =
                `${observacionCompletar.value.length} / 2000`;

    }


    // =================================================
    // 16. MENSAJES DE VALIDACIÓN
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
    // 17. PROGRAMAR PRÓXIMO SEGUIMIENTO
    // =================================================

    function cambiarProgramacion() {

        const habilitado =
            programarProximo.checked;

        seccionProximo.hidden =
            !habilitado;

        [

            fechaProxima,
            horaProxima,
            tipoProximo,
            prioridad,
            actividadProxima

        ].forEach(elemento => {

            elemento.disabled = !habilitado;

        });

        [

            fechaProxima,
            horaProxima,
            tipoProximo,
            actividadProxima

        ].forEach(elemento => {

            elemento.required = habilitado;

        });

        if (habilitado) {

            const actual =
                obtenerFechaHoraActual();

            fechaProxima.min = actual.fecha;

            if (!fechaProxima.value) {

                fechaProxima.value =
                    actual.fecha;

            }

            if (!horaProxima.value) {

                horaProxima.value =
                    actual.hora;

            }

            validarProgramacion();

        } else {

            fechaProxima.value = "";
            horaProxima.value = "";
            tipoProximo.value = "";

            prioridad.value = "normal";

            actividadProxima.value = "";

            fechaProxima.setCustomValidity("");
            horaProxima.setCustomValidity("");

            fechaProxima.removeAttribute("min");

        }

        actualizarContadores();

        guardarSeguimiento.disabled = true;

    }


    // =================================================
    // 18. VALIDAR FECHA DE GESTIÓN
    // =================================================

    function validarFechaGestion() {

        const actual =
            obtenerFechaHoraActual();

        fechaGestion.max = actual.fecha;

        fechaGestion.setCustomValidity("");
        horaGestion.setCustomValidity("");

        if (
            fechaGestion.value &&
            fechaGestion.value > actual.fecha
        ) {

            fechaGestion.setCustomValidity(

                "La fecha de gestión no puede ser futura."

            );

            return false;

        }

        if (
            fechaGestion.value === actual.fecha &&
            horaGestion.value &&
            horaGestion.value > actual.hora
        ) {

            horaGestion.setCustomValidity(

                "La hora de gestión no puede ser futura."

            );

            return false;

        }

        return true;

    }


    // =================================================
    // 19. VALIDAR PRÓXIMA ACTIVIDAD
    // =================================================

    function validarProgramacion() {

        fechaProxima.setCustomValidity("");
        horaProxima.setCustomValidity("");

        if (!programarProximo.checked) {

            return true;

        }

        const actual =
            obtenerFechaHoraActual();

        fechaProxima.min = actual.fecha;

        if (!fechaProxima.value ||
            !horaProxima.value) {

            return false;

        }

        const fechaHoraProgramada =

            `${fechaProxima.value}T${horaProxima.value}`;

        const fechaHoraActual =

            `${actual.fecha}T${actual.hora}`;

        const fechaHoraGestion =

            `${fechaGestion.value}T${horaGestion.value}`;

        if (fechaHoraProgramada < fechaHoraActual) {

            horaProxima.setCustomValidity(

                "La próxima actividad no puede programarse en el pasado."

            );

            return false;

        }

        if (
            fechaGestion.value &&
            horaGestion.value &&
            fechaHoraProgramada <= fechaHoraGestion
        ) {

            horaProxima.setCustomValidity(

                "La próxima actividad debe ser posterior a la gestión realizada."

            );

            return false;

        }

        return true;

    }


    // =================================================
    // 20. LIMPIAR FORMULARIO PRINCIPAL
    // =================================================

    function limpiarFormulario() {

        formSeguimiento.reset();

        limpiarError("errorSeguimiento");

        const actual =
            obtenerFechaHoraActual();

        fechaGestion.value =
            actual.fecha;

        horaGestion.value =
            actual.hora;

        fechaGestion.max =
            actual.fecha;

        fechaGestion.setCustomValidity("");
        horaGestion.setCustomValidity("");

        obtener("nombreClienteSeguimiento")
            .textContent =
                "Ningún cliente seleccionado";

        obtener("identificacionClienteSeguimiento")
            .textContent =
                "Identificación: —";

        obtener("telefonoClienteSeguimiento")
            .textContent =
                "Teléfono: —";

        obtener("asesorSeguimiento")
            .value = "";

        obtener("usuarioRegistroSeguimiento")
            .value =
                usuarioActual?.nombre || "";

        programarProximo.checked = false;

        cambiarProgramacion();

        actualizarContadores();

        guardarSeguimiento.disabled = true;

    }


    // =================================================
    // 21. NUEVO SEGUIMIENTO
    // =================================================

    function abrirNuevoSeguimiento() {

        if (!puedeGestionar() ||
            modalActivo) {

            return;

        }

        limpiarFormulario();

        obtener("tituloModalSeguimiento")
            .textContent =
                "Nuevo seguimiento";

        abrirModal(

            modalSeguimiento,

            obtener("tipoSeguimiento")

        );

    }


    // =================================================
    // 22. DETALLE DEL SEGUIMIENTO
    // =================================================

    function abrirDetalle(seguimiento = {}) {

        if (!puedeGestionar() ||
            modalActivo) {

            return;

        }

        const campos = {

            detalleClienteNombre:
                seguimiento.cliente,

            detalleClienteIdentificacion:
                seguimiento.identificacion,

            detalleEmpresaSeguimiento:
                seguimiento.empresa,

            detalleTipoSeguimiento:
                seguimiento.tipo,

            detalleResultadoSeguimiento:
                seguimiento.resultado,

            detalleAsesorSeguimiento:
                seguimiento.asesor,

            detalleFechaSeguimiento:
                seguimiento.fecha,

            detalleUsuarioSeguimiento:
                seguimiento.usuario,

            detalleEstadoSeguimiento:
                seguimiento.estado,

            detalleObservacionesSeguimiento:
                seguimiento.observaciones,

            detalleProximaFecha:
                seguimiento.proximaFecha,

            detalleProximaActividad:
                seguimiento.proximaActividad,

            detallePrioridadSeguimiento:
                seguimiento.prioridad

        };

        Object.entries(campos)
            .forEach(([id, valor]) => {

                obtener(id).textContent =
                    valor || "—";

            });

        obtener("btnEditarSeguimiento")
            .disabled = true;

        obtener("btnHistorialDesdeDetalle")
            .disabled = true;

        abrirModal(

            modalDetalle,

            obtener("cerrarDetalleSeguimiento")

        );

    }


    // =================================================
    // 23. HISTORIAL COMERCIAL
    // =================================================

    function abrirHistorial(cliente = {}) {

        if (!puedeGestionar() ||
            modalActivo) {

            return;

        }

        obtener("historialClienteNombre")
            .textContent =

                cliente.nombre ||
                "Cliente pendiente de selección";

        obtener("historialClienteIdentificacion")
            .textContent =

                `Identificación: ${cliente.identificacion || "—"}`;

        obtener("historialEmpresaSeguimiento")
            .textContent =

                `Empresa: ${cliente.empresa || "—"}`;

        limpiarRangoFechas(

            historialDesde,
            historialHasta

        );

        obtener("btnConsultarHistorialSeguimiento")
            .disabled = true;

        abrirModal(

            modalHistorial,

            historialDesde

        );

    }


    // =================================================
    // 24. AGENDA COMERCIAL
    // =================================================

    function abrirAgenda() {

        if (!puedeGestionar() ||
            modalActivo) {

            return;

        }

        obtener("buscarActividadAgenda")
            .value = "";

        obtener("filtroPeriodoAgenda")
            .value = "hoy";

        obtener("filtroPrioridadAgenda")
            .value = "";

        abrirModal(

            modalAgenda,

            obtener("filtroPeriodoAgenda")

        );

    }


    // =================================================
    // 25. COMPLETAR ACTIVIDAD
    // =================================================

    function limpiarFormularioCompletar() {

        formCompletar.reset();

        limpiarError(
            "errorCompletarSeguimiento"
        );

        actualizarContadores();

        guardarCompletar.disabled = true;

    }

    function abrirCompletar(actividad = {}) {

        if (!puedeGestionar() ||
            modalActivo) {

            return;

        }

        limpiarFormularioCompletar();

        obtener("completarClienteNombre")
            .textContent =
                actividad.cliente || "—";

        obtener("completarActividadNombre")
            .textContent =
                actividad.nombre || "—";

        obtener("completarActividadFecha")
            .textContent =
                actividad.fecha || "—";

        abrirModal(

            modalCompletar,

            obtener("resultadoCompletarSeguimiento")

        );

    }


    // =================================================
    // 26. EVENTOS PRINCIPALES
    // =================================================

    btnNuevo.addEventListener(

        "click",

        abrirNuevoSeguimiento

    );

    btnAgenda.addEventListener(

        "click",

        abrirAgenda

    );

    btnLimpiar.addEventListener(

        "click",

        limpiarFiltros

    );

    pestanas.forEach(pestana => {

        pestana.addEventListener("click", () => {

            seleccionarEstado(
                pestana.dataset.estado
            );

        });

    });

    buscador.addEventListener(

        "input",

        actualizarFiltros

    );

    [

        filtroAsesor,
        filtroTipo,
        filtroResultado

    ].forEach(elemento => {

        elemento.addEventListener(

            "change",

            actualizarFiltros

        );

    });


    // =================================================
    // 27. EVENTOS DE FECHAS
    // =================================================

    [

        filtroFechaDesde,
        filtroFechaHasta

    ].forEach(elemento => {

        elemento.addEventListener("change", () => {

            validarRangoFechas(

                filtroFechaDesde,
                filtroFechaHasta

            );

            actualizarFiltros();

        });

    });

    [

        historialDesde,
        historialHasta

    ].forEach(elemento => {

        elemento.addEventListener("change", () => {

            validarRangoFechas(

                historialDesde,
                historialHasta

            );

        });

    });

    [

        fechaGestion,
        horaGestion

    ].forEach(elemento => {

        elemento.addEventListener("change", () => {

            validarFechaGestion();

            validarProgramacion();

        });

    });

    [

        fechaProxima,
        horaProxima

    ].forEach(elemento => {

        elemento.addEventListener("change", () => {

            validarProgramacion();

        });

    });


    // =================================================
    // 28. EVENTOS DE FORMULARIOS
    // =================================================

    programarProximo.addEventListener(

        "change",

        cambiarProgramacion

    );

    [

        observacion,
        actividadProxima

    ].forEach(elemento => {

        elemento.addEventListener("input", () => {

            limpiarError("errorSeguimiento");

            actualizarContadores();

        });

    });

    observacionCompletar.addEventListener(

        "input",

        () => {

            limpiarError(
                "errorCompletarSeguimiento"
            );

            actualizarContadores();

        }

    );


    // =================================================
    // 29. BLOQUEO DE OPERACIONES REALES
    // =================================================

    formSeguimiento.addEventListener(

        "submit",

        evento => {

            evento.preventDefault();

            if (!puedeGestionar()) {

                mostrarError(

                    "errorSeguimiento",

                    "No tienes autorización para registrar seguimientos."

                );

                return;

            }

            if (!validarFechaGestion() ||
                !validarProgramacion()) {

                formSeguimiento.reportValidity();

                return;

            }

            notificar(

                "El registro de seguimientos está pendiente de conexión.",

                "info"

            );

        }

    );

    formCompletar.addEventListener(

        "submit",

        evento => {

            evento.preventDefault();

            if (!puedeGestionar()) {

                mostrarError(

                    "errorCompletarSeguimiento",

                    "No tienes autorización para completar actividades."

                );

                return;

            }

            notificar(

                "La finalización de actividades está pendiente de conexión.",

                "info"

            );

        }

    );


    // =================================================
    // 30. CIERRE DE VENTANAS MODALES
    // =================================================

    [

        "cerrarModalSeguimiento",
        "cancelarSeguimiento",

        "cerrarDetalleSeguimiento",
        "btnCerrarDetalleSeguimiento",

        "cerrarHistorialSeguimientos",
        "btnCerrarHistorialSeguimientos",

        "cerrarAgendaSeguimientos",
        "btnCerrarAgendaSeguimientos",

        "cerrarCompletarSeguimiento",
        "cancelarCompletarSeguimiento"

    ].forEach(id => {

        obtener(id).addEventListener(

            "click",

            cerrarModal

        );

    });

    modales.forEach(modal => {

        modal.addEventListener("click", evento => {

            if (
                evento.target === modal &&
                modalActivo === modal
            ) {

                cerrarModal();

            }

        });

    });


    // =================================================
    // 31. ACCESIBILIDAD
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
                    'input:not([disabled]):not([type="hidden"]), ' +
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

    );


    // =================================================
    // 32. VISTAS PREVIAS DE DISEÑO
    // =================================================

    function vistaPrevia(tipo = "nuevo") {

        if (!MODO_DISENO ||
            !puedeGestionar()) {

            return;

        }

        switch (tipo) {

            case "nuevo":

                abrirNuevoSeguimiento();

                break;

            case "detalle":

                abrirDetalle({

                    cliente:
                        "Vista previa de diseño",

                    estado:
                        "Pendiente de conexión",

                    observaciones:
                        "Aquí se visualizarán las observaciones registradas durante la gestión comercial.",

                    proximaActividad:
                        "Información pendiente de conexión."

                });

                break;

            case "historial":

                abrirHistorial({

                    nombre:
                        "Vista previa de diseño"

                });

                break;

            case "agenda":

                abrirAgenda();

                break;

            case "completar":

                abrirCompletar({

                    cliente:
                        "Vista previa de diseño",

                    nombre:
                        "Actividad pendiente de conexión"

                });

                break;

            default:

                console.warn(
                    "Vista previa no reconocida."
                );

        }

    }


    // =================================================
    // 33. CONTROL DE NAVEGACIÓN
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
    // 34. INICIALIZACIÓN
    // =================================================

    configurarControles(false);

    inicializarIndicadores();

    resultado.textContent =
        "Verificando permisos de acceso...";

    const accesoValido =
        await cargarAccesos();

    if (!accesoValido) return;

    configurarControles(true);

    limpiarFormulario();

    limpiarFormularioCompletar();

    seleccionarEstado("todos");

    actualizarContadores();

    if (MODO_DISENO) {

        window.ModuloSeguimientos =
            Object.freeze({

                vistaPrevia

            });

    }

    console.info(

        "CRM MUNDIEMPRESARIAL: módulo de Seguimientos inicializado."

    );

});
