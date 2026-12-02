
"use strict";

// =====================================================
// CRM MUNDIEMPRESARIAL
// MÓDULO DE GESTIÓN DE CLIENTES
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

        "user-plus":
            '<circle cx="9" cy="7" r="4"/><path d="M2 21v-2a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v2M19 8v6M16 11h6"/>',

        building:
            '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M9 21v-4h6v4M8 7h2M14 7h2M8 12h2M14 12h2"/>',

        shield:
            '<path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11z"/><path d="m9 12 2 2 4-4"/>',

        upload:
            '<path d="M12 16V3M7 8l5-5 5 5M4 16v5h16v-5"/>',

        download:
            '<path d="M12 3v13M7 11l5 5 5-5M4 16v5h16v-5"/>',

        refresh:
            '<path d="M20 7v5h-5M4 17v-5h5"/><path d="M6 7a8 8 0 0 1 14 5M18 17a8 8 0 0 1-14-5"/>',

        search:
            '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',

        "filter-x":
            '<path d="M3 4h18l-7 8v5l-4 3v-8zM17 17l5 5M22 17l-5 5"/>',

        contact:
            '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="12" cy="10" r="3"/><path d="M6 19a6 6 0 0 1 12 0"/>',

        close:
            '<path d="m6 6 12 12M18 6 6 18"/>',

        "id-card":
            '<rect x="2" y="5" width="20" height="14" rx="2"/><circle cx="8" cy="10" r="2"/><path d="M5 16a3 3 0 0 1 6 0M14 10h5M14 14h5"/>',

        user:
            '<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2"/>',

        phone:
            '<path d="M22 16.9v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7l.6 3a2 2 0 0 1-.6 2l-1.3 1.3a16 16 0 0 0 6.2 6.2l1.3-1.3a2 2 0 0 1 2-.6l3 .6a2 2 0 0 1 1.7 2z"/>',

        "map-pin":
            '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0z"/><circle cx="12" cy="10" r="3"/>',

        briefcase:
            '<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V4h8v3M3 13h18M10 13v2h4v-2"/>',

        "file-text":
            '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 13h8M8 17h8"/>',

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
    // 2. ELEMENTOS DEL DOM
    // =================================================

    const obtener = id =>
        document.getElementById(id);

    const pagina =
        document.querySelector(".cli-page");

    const btnNuevo =
        obtener("btnNuevoCliente");

    const btnImportar =
        obtener("btnImportarClientes");

    const btnExportar =
        obtener("btnExportarClientes");

    const btnActualizar =
        obtener("btnActualizarClientes");

    const btnLimpiar =
        obtener("btnLimpiarFiltros");

    const buscarCliente =
        obtener("buscarCliente");

    const filtroEstado =
        obtener("filtroEstadoCliente");

    const filtroAsesor =
        obtener("filtroAsesorCliente");

    const filtroTipo =
        obtener("filtroTipoCliente");

    const resultadoClientes =
        obtener("resultadoClientes");

    const empresaActual =
        obtener("empresaClienteActual");

    const empresaRegistro =
        obtener("empresaRegistroCliente");

    const asesorCliente =
        obtener("asesorCliente");

    const modal =
        obtener("modalCliente");

    const formulario =
        obtener("formCliente");

    const tituloModal =
        obtener("tituloModalCliente");

    const btnCerrar =
        obtener("cerrarModalCliente");

    const btnCancelar =
        obtener("cancelarCliente");

    const btnGuardar =
        obtener("guardarCliente");

    const tipoCliente =
        obtener("tipoCliente");

    const tipoIdentificacion =
        obtener("tipoIdentificacion");

    const identificacion =
        obtener("identificacionCliente");

    const camposNatural =
        obtener("camposPersonaNatural");

    const camposJuridica =
        obtener("camposPersonaJuridica");

    const nombres =
        obtener("nombresCliente");

    const apellidos =
        obtener("apellidosCliente");

    const razonSocial =
        obtener("razonSocialCliente");

    const celular =
        obtener("celularCliente");

    const telefono =
        obtener("telefonoCliente");

    const correo =
        obtener("correoCliente");

    const estadoCliente =
        obtener("estadoCliente");

    const errorCliente =
        obtener("errorCliente");

    const notificaciones =
        obtener("notificacionesClientes");


    // =================================================
    // 3. ESTADO DEL MÓDULO
    // =================================================

    const MODO_DISENO = true;

    let accesoAutorizado = false;

    let usuarioActual = null;

    let focoAnterior = null;

    let overflowAnterior = "";


    // =================================================
    // 4. NOTIFICACIONES
    // =================================================

    function notificar(mensaje, tipo = "info") {

        const toast = document.createElement("div");

        toast.className =
            `cli-toast cli-toast-${tipo}`;

        toast.textContent = mensaje;

        notificaciones.appendChild(toast);

        setTimeout(() => {

            toast.remove();

        }, 4000);

    }


    // =================================================
    // 5. MANEJO DE ERRORES
    // =================================================

    function mostrarError(mensaje, campo = null) {

        errorCliente.textContent = mensaje;

        errorCliente.hidden = false;

        if (campo) {

            campo.setAttribute("aria-invalid", "true");

            campo.focus();

        }

    }

    function limpiarError() {

        errorCliente.textContent = "";

        errorCliente.hidden = true;

        formulario
            .querySelectorAll("[aria-invalid]")
            .forEach(campo => {

                campo.removeAttribute("aria-invalid");

            });

    }


    // =================================================
    // 6. CONTROL DE PERMISOS GENERALES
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
                    "No se pudieron cargar los permisos."
                );

            }

            usuarioActual =
                window.ControlAccesos.obtenerUsuario();

            if (!usuarioActual ||
                !tienePermiso("clientes.ver")) {

                pagina.hidden = true;

                notificar(
                    "No tienes permisos para visualizar clientes.",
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

            resultadoClientes.textContent =
                "No se pudieron verificar los permisos.";

            notificar(error.message, "error");

            return false;

        }

    }


    // =================================================
    // 7. CONFIGURAR ACCIONES
    // =================================================

    function configurarAcciones() {

        const puedeCrear =
            tienePermiso("clientes.crear");

        const esAdministrador =
            usuarioActual?.rol === "administrador";

        const esAsesor =
            usuarioActual?.rol === "asesor";

        btnNuevo.hidden = !puedeCrear;

        btnNuevo.disabled = !puedeCrear;

        // Importación y exportación:
        // visibles únicamente para el administrador.
        // Todavía no se encuentran implementadas.

        btnImportar.hidden = !esAdministrador;

        btnExportar.hidden = !esAdministrador;

        btnImportar.disabled = true;

        btnExportar.disabled = true;

        btnActualizar.disabled = true;

        btnGuardar.disabled = true;

        // El asesor no podrá asignar clientes
        // a otros integrantes del equipo comercial.

        filtroAsesor.hidden = esAsesor;

        filtroAsesor.disabled = esAsesor;

        asesorCliente.disabled = true;

        empresaRegistro.disabled = true;

        estadoCliente.disabled = true;

        if (esAsesor) {

            asesorCliente.options[0].textContent =
                "Asignación propia pendiente de conexión";

        }

    }


    // =================================================
    // 8. CONFIGURAR ENTORNO EMPRESARIAL
    // =================================================

    function configurarEntorno() {

        empresaActual.textContent =
            "Empresa pendiente de selección";

        empresaRegistro.replaceChildren();

        const opcion = document.createElement("option");

        opcion.value = "";

        opcion.textContent =
            "Empresa pendiente de selección";

        empresaRegistro.appendChild(opcion);

        empresaRegistro.disabled = true;

        // La sincronización con el selector principal
        // del Dashboard se realizará en la integración.

    }


    // =================================================
    // 9. PERSONA NATURAL Y JURÍDICA
    // =================================================

    function actualizarTipoCliente() {

        const esJuridica =
            tipoCliente.value === "juridica";

        camposNatural.hidden = esJuridica;

        camposJuridica.hidden = !esJuridica;

        camposNatural
            .querySelectorAll("input")
            .forEach(campo => {

                campo.disabled = esJuridica;

            });

        camposJuridica
            .querySelectorAll("input")
            .forEach(campo => {

                campo.disabled = !esJuridica;

            });

        nombres.required = !esJuridica;

        apellidos.required = !esJuridica;

        razonSocial.required = esJuridica;

        // Persona jurídica: únicamente RUC.

        Array.from(tipoIdentificacion.options)
            .forEach(opcion => {

                if (esJuridica) {

                    opcion.disabled =
                        opcion.value !== "ruc";

                } else {

                    opcion.disabled = false;

                }

            });

        if (esJuridica) {

            tipoIdentificacion.value = "ruc";

        }

        actualizarIdentificacion();

        limpiarError();

    }


    // =================================================
    // 10. CONFIGURAR IDENTIFICACIÓN
    // =================================================

    function actualizarIdentificacion() {

        const tipo = tipoIdentificacion.value;

        identificacion.removeAttribute("pattern");

        switch (tipo) {

            case "cedula":

                identificacion.maxLength = 10;

                identificacion.inputMode = "numeric";

                identificacion.pattern = "[0-9]{10}";

                identificacion.placeholder =
                    "Número de cédula (10 dígitos)";

                break;

            case "ruc":

                identificacion.maxLength = 13;

                identificacion.inputMode = "numeric";

                identificacion.pattern = "[0-9]{13}";

                identificacion.placeholder =
                    "Número de RUC (13 dígitos)";

                break;

            case "pasaporte":

                identificacion.maxLength = 30;

                identificacion.inputMode = "text";

                identificacion.placeholder =
                    "Número de pasaporte";

                break;

            default:

                identificacion.maxLength = 30;

                identificacion.inputMode = "text";

                identificacion.placeholder =
                    "Ingrese la identificación";

        }

    }


    // =================================================
    // 11. LIMPIAR FORMULARIO
    // =================================================

    function limpiarFormulario() {

        formulario.reset();

        limpiarError();

        tipoCliente.value = "natural";

        tipoIdentificacion.value = "";

        identificacion.value = "";

        estadoCliente.checked = true;

        estadoCliente.disabled = true;

        btnGuardar.disabled = true;

        actualizarTipoCliente();

    }


    // =================================================
    // 12. ABRIR FORMULARIO
    // =================================================

    function abrirFormulario() {

        if (!accesoAutorizado ||
            !tienePermiso("clientes.crear")) {

            notificar(
                "No tienes permisos para registrar clientes.",
                "error"
            );

            return;

        }

        limpiarFormulario();

        tituloModal.textContent = "Nuevo cliente";

        focoAnterior = document.activeElement;

        overflowAnterior =
            document.body.style.overflow;

        modal.hidden = false;

        pagina.inert = true;

        document.body.style.overflow = "hidden";

        tipoCliente.focus();

    }


    // =================================================
    // 13. CERRAR FORMULARIO
    // =================================================

    function cerrarFormulario() {

        if (modal.hidden) return;

        modal.hidden = true;

        pagina.inert = false;

        document.body.style.overflow =
            overflowAnterior;

        limpiarFormulario();

        if (focoAnterior &&
            focoAnterior.isConnected) {

            focoAnterior.focus();

        }

        focoAnterior = null;

    }


    // =================================================
    // 14. VALIDACIÓN DE IDENTIFICACIÓN
    // =================================================

    function validarIdentificacion() {

        const tipo =
            tipoIdentificacion.value;

        const numero =
            identificacion.value.trim();

        if (!tipo) {

            mostrarError(
                "Selecciona el tipo de identificación.",
                tipoIdentificacion
            );

            return false;

        }

        if (!numero) {

            mostrarError(
                "Ingresa el número de identificación.",
                identificacion
            );

            return false;

        }

        if (tipo === "cedula" &&
            !/^\d{10}$/.test(numero)) {

            mostrarError(
                "La cédula debe contener 10 dígitos.",
                identificacion
            );

            return false;

        }

        if (tipo === "ruc" &&
            !/^\d{13}$/.test(numero)) {

            mostrarError(
                "El RUC debe contener 13 dígitos.",
                identificacion
            );

            return false;

        }

        if (tipo === "pasaporte" &&
            !/^[a-zA-Z0-9-]{3,30}$/.test(numero)) {

            mostrarError(
                "Ingresa un número de pasaporte válido.",
                identificacion
            );

            return false;

        }

        return true;

    }


    // =================================================
    // 15. VALIDACIÓN DEL FORMULARIO
    // =================================================

    function validarFormulario() {

        limpiarError();

        if (!validarIdentificacion()) {

            return false;

        }

        if (tipoCliente.value === "natural") {

            if (nombres.value.trim().length < 2) {

                mostrarError(
                    "Ingresa los nombres del cliente.",
                    nombres
                );

                return false;

            }

            if (apellidos.value.trim().length < 2) {

                mostrarError(
                    "Ingresa los apellidos del cliente.",
                    apellidos
                );

                return false;

            }

        } else {

            if (razonSocial.value.trim().length < 2) {

                mostrarError(
                    "Ingresa la razón social.",
                    razonSocial
                );

                return false;

            }

        }

        const patronTelefono =
            /^[0-9+\s()-]{7,20}$/;

        if (celular.value.trim() &&
            !patronTelefono.test(celular.value.trim())) {

            mostrarError(
                "Ingresa un número de celular válido.",
                celular
            );

            return false;

        }

        if (telefono.value.trim() &&
            !patronTelefono.test(telefono.value.trim())) {

            mostrarError(
                "Ingresa un número de teléfono válido.",
                telefono
            );

            return false;

        }

        if (correo.value.trim() &&
            !correo.validity.valid) {

            mostrarError(
                "Ingresa un correo electrónico válido.",
                correo
            );

            return false;

        }

        if (!empresaRegistro.value) {

            mostrarError(
                "Selecciona un entorno empresarial autorizado."
            );

            return false;

        }

        return true;

    }


    // =================================================
    // 16. EVENTOS DEL FORMULARIO
    // =================================================

    btnNuevo.addEventListener(
        "click",
        abrirFormulario
    );

    btnCerrar.addEventListener(
        "click",
        cerrarFormulario
    );

    btnCancelar.addEventListener(
        "click",
        cerrarFormulario
    );

    tipoCliente.addEventListener(
        "change",
        actualizarTipoCliente
    );

    tipoIdentificacion.addEventListener(
        "change",
        () => {

            actualizarIdentificacion();

            limpiarError();

        }
    );

    identificacion.addEventListener(
        "input",
        () => {

            const tipo =
                tipoIdentificacion.value;

            if (tipo === "cedula" ||
                tipo === "ruc") {

                identificacion.value =
                    identificacion.value
                        .replace(/\D/g, "")
                        .slice(
                            0,
                            identificacion.maxLength
                        );

            }

            if (tipo === "pasaporte") {

                identificacion.value =
                    identificacion.value.toUpperCase();

            }

        }
    );

    modal.addEventListener("click", evento => {

        if (evento.target === modal) {

            cerrarFormulario();

        }

    });

    formulario.addEventListener("input", () => {

        limpiarError();

        // No guardar información durante el diseño.

        btnGuardar.disabled = true;

    });

    formulario.addEventListener("submit", evento => {

        evento.preventDefault();

        if (!accesoAutorizado ||
            !tienePermiso("clientes.crear")) {

            mostrarError(
                "No tienes autorización para registrar clientes."
            );

            return;

        }

        if (MODO_DISENO) {

            notificar(
                "El registro estará disponible cuando conectemos el módulo con el backend.",
                "info"
            );

            return;

        }

        validarFormulario();

        // El guardado real se implementará
        // posteriormente mediante una API segura.

    });


    // =================================================
    // 17. FILTROS VISUALES
    // =================================================

    function actualizarFiltros() {

        if (!accesoAutorizado) return;

        const busqueda =
            buscarCliente.value.trim();

        const estado =
            filtroEstado.value;

        const asesor =
            filtroAsesor.value;

        const tipo =
            filtroTipo.value;

        if (busqueda || estado || asesor || tipo) {

            resultadoClientes.textContent =
                "Filtros seleccionados · Datos pendientes de conexión";

        } else {

            resultadoClientes.textContent =
                "Diseño disponible · Datos pendientes de conexión";

        }

    }

    function limpiarFiltros() {

        if (!accesoAutorizado) return;

        buscarCliente.value = "";

        filtroEstado.value = "";

        filtroAsesor.value = "";

        filtroTipo.value = "";

        actualizarFiltros();

    }

    buscarCliente.addEventListener(
        "input",
        actualizarFiltros
    );

    filtroEstado.addEventListener(
        "change",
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
    // 18. ACCESIBILIDAD DEL MODAL
    // =================================================

    document.addEventListener("keydown", evento => {

        if (modal.hidden) return;

        if (evento.key === "Escape") {

            evento.preventDefault();

            cerrarFormulario();

            return;

        }

        if (evento.key !== "Tab") return;

        const elementos = Array.from(

            modal.querySelectorAll(

                'button:not([disabled]), ' +
                'input:not([disabled]), ' +
                'select:not([disabled]), ' +
                'textarea:not([disabled]), ' +
                'a[href]'

            )

        ).filter(elemento => {

            return elemento.getClientRects().length > 0;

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

    });


    // =================================================
    // 19. CONTROL DE NAVEGACIÓN
    // =================================================

    window.addEventListener("pageshow", evento => {

        if (evento.persisted) {

            window.location.reload();

        }

    });


    // =================================================
    // 20. INICIALIZACIÓN DEL MÓDULO
    // =================================================

    resultadoClientes.textContent =
        "Verificando permisos de acceso...";

    btnNuevo.disabled = true;

    btnImportar.disabled = true;

    btnExportar.disabled = true;

    btnActualizar.disabled = true;

    btnGuardar.disabled = true;

    btnLimpiar.disabled = true;

    const accesoValido = await cargarAccesos();

    if (!accesoValido) return;

    configurarAcciones();

    configurarEntorno();

    actualizarTipoCliente();

    btnLimpiar.disabled = false;

    resultadoClientes.textContent =
        "Diseño disponible · Datos pendientes de conexión";

    console.info(
        "CRM MUNDIEMPRESARIAL: módulo de Clientes inicializado."
    );

});
