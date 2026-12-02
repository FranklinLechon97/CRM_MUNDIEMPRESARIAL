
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

    const pagina =
        document.querySelector(".ase-page");

    const btnNuevoAsesor =
        document.getElementById("btnNuevoAsesor");

    const btnActualizarAsesores =
        document.getElementById("btnActualizarAsesores");

    const buscarAsesor =
        document.getElementById("buscarAsesor");

    const filtroEmpresa =
        document.getElementById("filtroEmpresaAsesor");

    const filtroEstado =
        document.getElementById("filtroEstadoAsesor");

    const resultadoAsesores =
        document.getElementById("resultadoAsesores");

    const modal =
        document.getElementById("modalAsesor");

    const formulario =
        document.getElementById("formAsesor");

    const tituloModal =
        document.getElementById("tituloModalAsesor");

    const btnCerrar =
        document.getElementById("cerrarModalAsesor");

    const btnCancelar =
        document.getElementById("cancelarAsesor");

    const btnGuardar =
        document.getElementById("guardarAsesor");

    const usuarioAsesor =
        document.getElementById("usuarioAsesor");

    const nombreAsesor =
        document.getElementById("nombreAsesor");

    const correoAsesor =
        document.getElementById("correoAsesor");

    const codigoAsesor =
        document.getElementById("codigoAsesor");

    const telefonoAsesor =
        document.getElementById("telefonoAsesor");

    const estadoAsesor =
        document.getElementById("estadoAsesor");

    const empresasAsesor =
        document.getElementById("empresasAsesor");

    const errorAsesor =
        document.getElementById("errorAsesor");

    const notificaciones =
        document.getElementById("notificacionesAsesores");


    // =================================================
    // 3. ESTADO DEL MÓDULO
    // =================================================

    let accesoAutorizado = false;

    let focoAnterior = null;

    let overflowAnterior = "";

    const MODO_DISENO = true;


    // =================================================
    // 4. NOTIFICACIONES
    // =================================================

    function notificar(mensaje, tipo = "info") {

        const toast = document.createElement("div");

        toast.className =
            `ase-toast ase-toast-${tipo}`;

        toast.textContent = mensaje;

        notificaciones.appendChild(toast);

        setTimeout(() => {

            toast.remove();

        }, 4000);

    }


    // =================================================
    // 5. MANEJO DE ERRORES
    // =================================================

    function mostrarError(mensaje) {

        errorAsesor.textContent = mensaje;

        errorAsesor.hidden = false;

    }

    function limpiarError() {

        errorAsesor.textContent = "";

        errorAsesor.hidden = true;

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

            if (!tienePermiso("asesores.ver")) {

                resultadoAsesores.textContent =
                    "No tienes acceso al módulo de Asesores.";

                pagina.hidden = true;

                notificar(
                    "No tienes permisos para visualizar asesores.",
                    "error"
                );

                return false;

            }

            accesoAutorizado = true;

            return true;

        } catch (error) {

            console.error(
                "Error de permisos:",
                error.message
            );

            resultadoAsesores.textContent =
                "No se pudieron verificar los permisos.";

            notificar(error.message, "error");

            return false;

        }

    }


    // =================================================
    // 7. CONFIGURAR BOTONES
    // =================================================

    function configurarAcciones() {

        const puedeCrear =
            tienePermiso("asesores.crear");

        btnNuevoAsesor.hidden = !puedeCrear;

        btnNuevoAsesor.disabled = !puedeCrear;

        // La actualización real todavía no está conectada.

        btnActualizarAsesores.disabled = true;

        // El guardado permanecerá deshabilitado
        // durante la etapa de diseño.

        btnGuardar.disabled = true;

    }


    // =================================================
    // 8. LIMPIAR FORMULARIO
    // =================================================

    function limpiarFormulario() {

        formulario.reset();

        limpiarError();

        usuarioAsesor.value = "";

        nombreAsesor.value = "";

        correoAsesor.value = "";

        codigoAsesor.value = "";

        telefonoAsesor.value = "";

        estadoAsesor.checked = true;

        empresasAsesor
            .querySelectorAll('input[type="checkbox"]')
            .forEach(empresa => {

                empresa.checked = false;

                empresa.disabled = true;

            });

        btnGuardar.disabled = true;

    }


    // =================================================
    // 9. ABRIR FORMULARIO
    // =================================================

    function abrirFormulario() {

        if (!accesoAutorizado ||
            !tienePermiso("asesores.crear")) {

            notificar(
                "No tienes permisos para crear asesores.",
                "error"
            );

            return;

        }

        limpiarFormulario();

        tituloModal.textContent = "Nuevo asesor";

        focoAnterior = document.activeElement;

        overflowAnterior = document.body.style.overflow;

        modal.hidden = false;

        pagina.inert = true;

        document.body.style.overflow = "hidden";

        usuarioAsesor.focus();

    }


    // =================================================
    // 10. CERRAR FORMULARIO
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
    // 11. VALIDACIÓN DEL FORMULARIO
    // =================================================

    function validarFormulario() {

        limpiarError();

        if (!usuarioAsesor.value) {

            mostrarError(
                "Selecciona un usuario asociado."
            );

            usuarioAsesor.focus();

            return false;

        }

        const telefono = telefonoAsesor.value.trim();

        if (telefono &&
            !/^[0-9+\s()-]{7,20}$/.test(telefono)) {

            mostrarError(
                "Ingresa un número de teléfono válido."
            );

            telefonoAsesor.focus();

            return false;

        }

        return true;

    }


    // =================================================
    // 12. EVENTOS DEL FORMULARIO
    // =================================================

    btnNuevoAsesor.addEventListener(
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

    modal.addEventListener("click", evento => {

        if (evento.target === modal) {

            cerrarFormulario();

        }

    });

    formulario.addEventListener("input", () => {

        limpiarError();

        // No permitir registros durante el diseño.

        btnGuardar.disabled = true;

    });

    formulario.addEventListener("submit", evento => {

        evento.preventDefault();

        if (!accesoAutorizado ||
            !tienePermiso("asesores.crear")) {

            mostrarError(
                "No tienes autorización para crear asesores."
            );

            return;

        }

        if (MODO_DISENO) {

            notificar(
                "El registro estará disponible cuando conectemos el módulo con PostgreSQL.",
                "info"
            );

            return;

        }

        validarFormulario();

    });


    // =================================================
    // 13. FILTROS VISUALES
    // =================================================

    function actualizarFiltros() {

        if (!accesoAutorizado) return;

        const busqueda =
            buscarAsesor.value.trim();

        const empresa =
            filtroEmpresa.value;

        const estado =
            filtroEstado.value;

        if (busqueda || empresa || estado) {

            resultadoAsesores.textContent =
                "Filtros seleccionados · Datos pendientes de conexión";

        } else {

            resultadoAsesores.textContent =
                "Diseño disponible · Datos pendientes de conexión";

        }

    }

    buscarAsesor.addEventListener(
        "input",
        actualizarFiltros
    );

    filtroEmpresa.addEventListener(
        "change",
        actualizarFiltros
    );

    filtroEstado.addEventListener(
        "change",
        actualizarFiltros
    );


    // =================================================
    // 14. ACCESIBILIDAD DEL MODAL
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
    // 15. VALIDAR AL REGRESAR A LA PÁGINA
    // =================================================

    window.addEventListener("pageshow", evento => {

        if (evento.persisted) {

            window.location.reload();

        }

    });


    // =================================================
    // 16. INICIALIZACIÓN DEL MÓDULO
    // =================================================

    resultadoAsesores.textContent =
        "Verificando permisos de acceso...";

    btnNuevoAsesor.disabled = true;

    btnActualizarAsesores.disabled = true;

    btnGuardar.disabled = true;

    const accesoValido = await cargarAccesos();

    if (!accesoValido) return;

    configurarAcciones();

    resultadoAsesores.textContent =
        "Diseño disponible · Datos pendientes de conexión";

    console.info(
        "CRM EMPRESARIAL: módulo de Asesores inicializado."
    );

});
