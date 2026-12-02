
"use strict";

// =====================================================
// CRM MUNDIEMPRESARIAL
// MÓDULO ACTIVAR / INACTIVAR CLIENTES
// ETAPA DE DISEÑO VISUAL
// =====================================================

document.addEventListener("DOMContentLoaded", async () => {

    // =================================================
    // 1. ICONOS SVG
    // =================================================

    const iconos = {

        "arrow-left":
            '<path d="m12 19-7-7 7-7M5 12h14"/>',

        "arrow-right":
            '<path d="M5 12h14m-7-7 7 7-7 7"/>',

        building:
            '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M9 21v-4h6v4M8 7h2M14 7h2M8 12h2M14 12h2"/>',

        shield:
            '<path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11z"/><path d="m9 12 2 2 4-4"/>',

        users:
            '<circle cx="9" cy="7" r="4"/><path d="M2 21v-2a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v2M16 3a4 4 0 0 1 0 8M22 21v-2a4 4 0 0 0-3-4"/>',

        "user-check":
            '<circle cx="9" cy="7" r="4"/><path d="M2 21v-2a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v2M16 11l2 2 4-4"/>',

        "user-x":
            '<circle cx="9" cy="7" r="4"/><path d="M2 21v-2a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v2M17 9l5 5M22 9l-5 5"/>',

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

        power:
            '<path d="M12 2v10M6 5a9 9 0 1 0 12 0"/>',

        check:
            '<path d="m5 12 4 4L19 6"/>',

        eye:
            '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>'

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
    // 2. ELEMENTOS DEL DOM
    // =================================================

    const obtener = id =>
        document.getElementById(id);

    const pagina =
        document.querySelector(".act-page");

    const btnHistorial =
        obtener("btnHistorialEstados");

    const btnActualizar =
        obtener("btnActualizarEstados");

    const btnLimpiar =
        obtener("btnLimpiarEstados");

    const empresaActual =
        obtener("empresaActivacionActual");

    const buscarCliente =
        obtener("buscarClienteEstado");

    const filtroAsesor =
        obtener("filtroAsesorEstado");

    const filtroTipo =
        obtener("filtroTipoEstado");

    const resultadoEstados =
        obtener("resultadoEstados");

    const tituloVacio =
        obtener("tituloEstadoVacio");

    const descripcionVacio =
        obtener("descripcionEstadoVacio");

    const pestanas = Array.from(
        document.querySelectorAll(".act-tab")
    );


    // =================================================
    // 3. ELEMENTOS DEL MODAL DE ESTADOS
    // =================================================

    const modalCambio =
        obtener("modalCambioEstado");

    const formulario =
        obtener("formCambioEstado");

    const btnCerrarCambio =
        obtener("cerrarModalEstado");

    const btnCancelarCambio =
        obtener("cancelarCambioEstado");

    const btnGuardarCambio =
        obtener("guardarCambioEstado");

    const tituloCambio =
        obtener("tituloCambioEstado");

    const preguntaCambio =
        obtener("preguntaCambioEstado");

    const descripcionCambio =
        obtener("descripcionCambioEstado");

    const iconoCambio =
        obtener("iconoCambioEstado");

    const nombreCliente =
        obtener("nombreClienteEstado");

    const identificacionCliente =
        obtener("identificacionClienteEstado");

    const empresaCliente =
        obtener("empresaClienteEstado");

    const asesorCliente =
        obtener("asesorClienteEstado");

    const estadoAnterior =
        obtener("estadoAnteriorCliente");

    const estadoNuevo =
        obtener("estadoNuevoCliente");

    const motivoCambio =
        obtener("motivoCambioEstado");

    const contadorMotivo =
        obtener("contadorMotivoEstado");

    const confirmarCambio =
        obtener("confirmarCambioEstado");

    const errorCambio =
        obtener("errorCambioEstado");


    // =================================================
    // 4. ELEMENTOS DEL HISTORIAL
    // =================================================

    const modalHistorial =
        obtener("modalHistorialEstados");

    const btnCerrarHistorial =
        obtener("cerrarHistorialEstados");

    const btnCerrarHistorialInferior =
        obtener("btnCerrarHistorial");

    const btnConsultarHistorial =
        obtener("btnConsultarHistorial");

    const fechaDesde =
        obtener("historialFechaDesde");

    const fechaHasta =
        obtener("historialFechaHasta");

    const tipoMovimiento =
        obtener("historialTipoCambio");

    const notificaciones =
        obtener("notificacionesEstados");


    // =================================================
    // 5. ESTADO DEL MÓDULO
    // =================================================

    const MODO_DISENO = true;

    let usuarioActual = null;

    let accesoAutorizado = false;

    let estadoSeleccionado = "todos";

    let modalActivo = null;

    let focoAnterior = null;

    let overflowAnterior = "";


    // =================================================
    // 6. NOTIFICACIONES
    // =================================================

    function notificar(mensaje, tipo = "info") {

        const toast =
            document.createElement("div");

        toast.className =
            `act-toast act-toast-${tipo}`;

        toast.textContent = mensaje;

        notificaciones.appendChild(toast);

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

    async function cargarAccesos() {

        try {

            if (!window.ControlAccesos) {

                throw new Error(
                    "No se encontró el controlador de accesos."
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
                !tienePermiso("clientes.estado")) {

                pagina.hidden = true;

                notificar(
                    "No tienes autorización para acceder a este módulo.",
                    "error"
                );

                return false;

            }

            accesoAutorizado = true;

            return true;

        } catch (error) {

            console.error(
                "Error de acceso:",
                error.message
            );

            resultadoEstados.textContent =
                "No se pudieron verificar los permisos.";

            notificar(error.message, "error");

            return false;

        }

    }


    // =================================================
    // 8. CONFIGURACIÓN DE ACCIONES
    // =================================================

    function configurarAcciones() {

        const esAsesor =
            usuarioActual?.rol === "asesor";

        // Historial visual disponible.
        // La consulta real permanece deshabilitada.

        btnHistorial.disabled = false;

        btnActualizar.disabled = true;

        btnConsultarHistorial.disabled = true;

        btnGuardarCambio.disabled = true;

        btnLimpiar.disabled = false;

        buscarCliente.disabled = false;

        filtroTipo.disabled = false;

        // El asesor no puede consultar
        // clientes asignados a otros asesores.

        filtroAsesor.hidden = esAsesor;

        filtroAsesor.disabled = esAsesor;

        pestanas.forEach(pestana => {

            pestana.disabled = false;

        });

    }


    // =================================================
    // 9. ENTORNO EMPRESARIAL
    // =================================================

    function configurarEntorno() {

        empresaActual.textContent =
            "Empresa pendiente de selección";

        // La sincronización con el selector
        // principal se realizará posteriormente.

    }


    // =================================================
    // 10. INDICADORES
    // =================================================

    function inicializarIndicadores() {

        const indicadores = [

            "actTotalClientes",
            "actClientesActivos",
            "actClientesInactivos",
            "actCambiosHoy",
            "contadorTodos",
            "contadorActivos",
            "contadorInactivos"

        ];

        indicadores.forEach(id => {

            obtener(id).textContent = "—";

        });

    }


    // =================================================
    // 11. PESTAÑAS DE ESTADOS
    // =================================================

    function seleccionarEstado(estado) {

        if (!accesoAutorizado) return;

        const estadosPermitidos = [

            "todos",
            "activo",
            "inactivo"

        ];

        if (!estadosPermitidos.includes(estado)) {

            return;

        }

        estadoSeleccionado = estado;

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

        switch (estadoSeleccionado) {

            case "activo":

                tituloVacio.textContent =
                    "Clientes activos";

                descripcionVacio.textContent =
                    "Aquí se visualizarán los clientes habilitados comercialmente.";

                break;

            case "inactivo":

                tituloVacio.textContent =
                    "Clientes inactivos";

                descripcionVacio.textContent =
                    "Aquí se visualizarán los clientes deshabilitados comercialmente.";

                break;

            default:

                tituloVacio.textContent =
                    "Control de clientes";

                descripcionVacio.textContent =
                    "Los clientes registrados se visualizarán aquí.";

        }

    }


    // =================================================
    // 12. FILTROS VISUALES
    // =================================================

    function actualizarFiltros() {

        if (!accesoAutorizado) return;

        const busqueda =
            buscarCliente.value.trim();

        const asesor =
            filtroAsesor.value;

        const tipo =
            filtroTipo.value;

        const filtrosActivos =

            busqueda ||
            asesor ||
            tipo ||
            estadoSeleccionado !== "todos";

        resultadoEstados.textContent =
            filtrosActivos

                ? "Filtros seleccionados · Datos pendientes de conexión"

                : "Diseño disponible · Datos pendientes de conexión";

    }

    function limpiarFiltros() {

        if (!accesoAutorizado) return;

        buscarCliente.value = "";

        filtroAsesor.value = "";

        filtroTipo.value = "";

        seleccionarEstado("todos");

    }


    // =================================================
    // 13. CONTROL GENERAL DE MODALES
    // =================================================

    function abrirModal(modal, elementoFoco) {

        if (!accesoAutorizado ||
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

        document.body.style.overflow = "hidden";

        elementoFoco?.focus();

    }

    function cerrarModal() {

        if (!modalActivo) return;

        const modalCerrado = modalActivo;

        modalCerrado.hidden = true;

        modalActivo = null;

        pagina.inert = false;

        document.body.style.overflow =
            overflowAnterior;

        if (modalCerrado === modalCambio) {

            limpiarFormulario();

        }

        if (focoAnterior &&
            focoAnterior.isConnected) {

            focoAnterior.focus();

        }

        focoAnterior = null;

    }


    // =================================================
    // 14. ERRORES DEL FORMULARIO
    // =================================================

    function mostrarError(mensaje, campo = null) {

        errorCambio.textContent = mensaje;

        errorCambio.hidden = false;

        if (campo) {

            campo.setAttribute(
                "aria-invalid",
                "true"
            );

            campo.focus();

        }

    }

    function limpiarError() {

        errorCambio.textContent = "";

        errorCambio.hidden = true;

        formulario
            .querySelectorAll("[aria-invalid]")
            .forEach(campo => {

                campo.removeAttribute(
                    "aria-invalid"
                );

            });

    }


    // =================================================
    // 15. CONTADOR DE CARACTERES
    // =================================================

    function actualizarContador() {

        contadorMotivo.textContent =
            `${motivoCambio.value.length} / 500`;

        // No habilitar cambios reales
        // durante la etapa de diseño.

        btnGuardarCambio.disabled = true;

    }


    // =================================================
    // 16. LIMPIAR FORMULARIO
    // =================================================

    function limpiarFormulario() {

        formulario.reset();

        limpiarError();

        motivoCambio.value = "";

        confirmarCambio.checked = false;

        btnGuardarCambio.disabled = true;

        actualizarContador();

    }


    // =================================================
    // 17. CONFIGURAR ESTADOS VISUALES
    // =================================================

    function mostrarEstado(elemento, activo) {

        elemento.classList.remove(

            "act-status-active",
            "act-status-inactive",
            "act-status-pending"

        );

        elemento.classList.add(

            activo

                ? "act-status-active"

                : "act-status-inactive"

        );

        elemento.textContent =
            activo ? "Activo" : "Inactivo";

    }


    // =================================================
    // 18. PREPARAR MODAL DE CONFIRMACIÓN
    // =================================================

    function prepararCambioEstado(cliente) {

        if (!accesoAutorizado ||
            !tienePermiso("clientes.estado") ||
            modalActivo) {

            return;

        }

        if (!cliente ||
            typeof cliente.activo !== "boolean") {

            notificar(
                "No se encontró un cliente válido.",
                "error"
            );

            return;

        }

        limpiarFormulario();

        const activar = !cliente.activo;

        tituloCambio.textContent =

            activar

                ? "Activar cliente"

                : "Inactivar cliente";

        preguntaCambio.textContent =

            activar

                ? "¿Activar cliente?"

                : "¿Inactivar cliente?";

        descripcionCambio.textContent =

            activar

                ? "El cliente volverá a estar habilitado para la gestión comercial."

                : "El cliente conservará su información, asignaciones e historial comercial.";

        iconoCambio.classList.toggle(
            "is-activate",
            activar
        );

        iconoCambio.classList.toggle(
            "is-deactivate",
            !activar
        );

        nombreCliente.textContent =
            cliente.nombre || "—";

        identificacionCliente.textContent =
            cliente.identificacion || "—";

        empresaCliente.textContent =
            cliente.empresa || "—";

        asesorCliente.textContent =
            cliente.asesor || "Sin asignar";

        mostrarEstado(
            estadoAnterior,
            cliente.activo
        );

        mostrarEstado(
            estadoNuevo,
            activar
        );

        btnGuardarCambio.classList.remove(

            "act-btn-primary",
            "act-btn-success",
            "act-btn-danger"

        );

        btnGuardarCambio.classList.add(

            activar

                ? "act-btn-success"

                : "act-btn-danger"

        );

        btnGuardarCambio.innerHTML =

            `${icono("check")}
            ${activar
                ? "Confirmar activación"
                : "Confirmar inactivación"}`;

        btnGuardarCambio.disabled = true;

        abrirModal(
            modalCambio,
            motivoCambio
        );

    }


    // =================================================
    // 19. VALIDACIÓN DEL CAMBIO
    // =================================================

    function validarCambio() {

        limpiarError();

        const motivo =
            motivoCambio.value.trim();

        if (motivo.length < 5) {

            mostrarError(
                "Ingresa un motivo de al menos 5 caracteres.",
                motivoCambio
            );

            return false;

        }

        if (motivo.length > 500) {

            mostrarError(
                "El motivo no puede superar los 500 caracteres.",
                motivoCambio
            );

            return false;

        }

        if (!confirmarCambio.checked) {

            mostrarError(
                "Debes confirmar el cambio de estado.",
                confirmarCambio
            );

            return false;

        }

        return true;

    }


    // =================================================
    // 20. HISTORIAL DE ESTADOS
    // =================================================

    function abrirHistorial() {

        if (!accesoAutorizado ||
            !tienePermiso("clientes.estado")) {

            return;

        }

        fechaDesde.value = "";

        fechaHasta.value = "";

        fechaDesde.removeAttribute("max");

        fechaHasta.removeAttribute("min");

        tipoMovimiento.value = "";

        btnConsultarHistorial.disabled = true;

        abrirModal(
            modalHistorial,
            fechaDesde
        );

    }

    function validarFechasHistorial() {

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
                "La fecha final no puede ser anterior a la fecha inicial."
            );

            fechaHasta.reportValidity();

        }

        // Consulta real pendiente de conexión.

        btnConsultarHistorial.disabled = true;

    }


    // =================================================
    // 21. EVENTOS DE PESTAÑAS Y FILTROS
    // =================================================

    pestanas.forEach(pestana => {

        pestana.addEventListener("click", () => {

            seleccionarEstado(
                pestana.dataset.estado
            );

        });

    });

    buscarCliente.addEventListener(
        "input",
        actualizarFiltros
    );

    filtroAsesor.addEventListener(
        "change",
        actualizarFiltros
    );

    filtroTipo.addEventListener(
        "change",
        actualizarFiltros
    );

    btnLimpiar.addEventListener(
        "click",
        limpiarFiltros
    );


    // =================================================
    // 22. EVENTOS DEL MODAL DE CONFIRMACIÓN
    // =================================================

    btnCerrarCambio.addEventListener(
        "click",
        cerrarModal
    );

    btnCancelarCambio.addEventListener(
        "click",
        cerrarModal
    );

    motivoCambio.addEventListener(
        "input",
        () => {

            limpiarError();

            actualizarContador();

        }
    );

    confirmarCambio.addEventListener(
        "change",
        () => {

            limpiarError();

            btnGuardarCambio.disabled = true;

        }
    );

    formulario.addEventListener(
        "submit",
        evento => {

            evento.preventDefault();

            if (!accesoAutorizado ||
                !tienePermiso("clientes.estado")) {

                mostrarError(
                    "No tienes autorización para modificar el estado."
                );

                return;

            }

            if (MODO_DISENO) {

                notificar(
                    "Los cambios de estado estarán disponibles cuando conectemos el backend.",
                    "info"
                );

                return;

            }

            if (!validarCambio()) return;

            // No existe todavía una operación
            // de actualización de clientes.

        }
    );


    // =================================================
    // 23. EVENTOS DEL HISTORIAL
    // =================================================

    btnHistorial.addEventListener(
        "click",
        abrirHistorial
    );

    btnCerrarHistorial.addEventListener(
        "click",
        cerrarModal
    );

    btnCerrarHistorialInferior.addEventListener(
        "click",
        cerrarModal
    );

    fechaDesde.addEventListener(
        "change",
        validarFechasHistorial
    );

    fechaHasta.addEventListener(
        "change",
        validarFechasHistorial
    );

    tipoMovimiento.addEventListener(
        "change",
        validarFechasHistorial
    );


    // =================================================
    // 24. CIERRE AL PULSAR FUERA DEL MODAL
    // =================================================

    [modalCambio, modalHistorial]
        .forEach(modal => {

            modal.addEventListener(
                "click",
                evento => {

                    if (evento.target === modal &&
                        modalActivo === modal) {

                        cerrarModal();

                    }

                }
            );

        });


    // =================================================
    // 25. ACCESIBILIDAD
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

            const primero = elementos[0];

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
    // 26. CONTROL DE NAVEGACIÓN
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
    // 27. VISTA PREVIA DEL MODAL
    // EXCLUSIVAMENTE PARA LA ETAPA DE DISEÑO
    // =================================================

    function vistaPrevia(accion = "inactivar") {

        if (!MODO_DISENO ||
            !accesoAutorizado) {

            return;

        }

        if (!["activar", "inactivar"].includes(accion)) {

            return;

        }

        prepararCambioEstado({

            nombre: "Vista previa de diseño",

            identificacion: "—",

            empresa: "Pendiente de selección",

            asesor: "Pendiente de conexión",

            activo: accion === "inactivar"

        });

    }


    // =================================================
    // 28. INICIALIZACIÓN
    // =================================================

    resultadoEstados.textContent =
        "Verificando permisos de acceso...";

    btnHistorial.disabled = true;

    btnActualizar.disabled = true;

    btnLimpiar.disabled = true;

    btnGuardarCambio.disabled = true;

    btnConsultarHistorial.disabled = true;

    buscarCliente.disabled = true;

    filtroAsesor.disabled = true;

    filtroTipo.disabled = true;

    pestanas.forEach(pestana => {

        pestana.disabled = true;

    });

    inicializarIndicadores();

    const accesoValido =
        await cargarAccesos();

    if (!accesoValido) return;

    configurarAcciones();

    configurarEntorno();

    seleccionarEstado("todos");

    // Herramienta temporal para revisar
    // el diseño del modal desde la consola.

    if (MODO_DISENO) {

        window.ModuloActivacionClientes =
            Object.freeze({

                vistaPrevia

            });

    }

    console.info(
        "CRM MUNDIEMPRESARIAL: módulo de estados inicializado."
    );

});
