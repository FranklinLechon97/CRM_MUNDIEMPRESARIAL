"use strict";

// =====================================================
// CRM MUNDIEMPRESARIAL
// MÓDULO DE REPORTES EMPRESARIALES
// =====================================================

document.addEventListener("DOMContentLoaded", () => {

    const $ = id => document.getElementById(id);

    // =================================================
    // ESTADO DEL MÓDULO
    // =================================================

    const estado = {
        vistaPrevia: true,
        empresa: null,
        vista: "catalogo",
        reporteActual: null,
        reporteSeleccionado: null,
        historial: [],
        actividad: [],
        pagina: 1
    };

    // =================================================
    // CATÁLOGO DE EMPRESAS - DEMOSTRACIÓN
    // =================================================

    const empresas = [
        { codigo: "general", nombre: "Vista corporativa" },
        { codigo: "mundicredit", nombre: "MundiCredit" },
        { codigo: "mundisalud", nombre: "MundiSalud" },
        { codigo: "mundicars", nombre: "MundiCars" },
        { codigo: "mundilegal", nombre: "MundiLegal" }
    ];

    // =================================================
    // CATÁLOGO DE REPORTES
    // =================================================

    const reportes = {

        clientes: {
            nombre: "Reporte de clientes",
            descripcion: "Información general de clientes registrados.",
            estados: ["Activo", "Inactivo"],
            columnas: [
                "Identificación", "Cliente", "Empresa",
                "Asesor", "Estado", "Fecha de registro"
            ],
            indicadores: [
                "Total clientes", "Activos",
                "Inactivos", "Sin asignar"
            ]
        },

        asesores: {
            nombre: "Rendimiento de asesores",
            descripcion: "Indicadores de productividad comercial.",
            estados: ["Activo", "Inactivo"],
            columnas: [
                "Asesor", "Empresa", "Clientes asignados",
                "Seguimientos", "Estado"
            ],
            indicadores: [
                "Total asesores", "Activos",
                "Clientes asignados", "Gestiones"
            ]
        },

        asignaciones: {
            nombre: "Reporte de asignaciones",
            descripcion: "Distribución y asignación comercial.",
            estados: ["Asignado", "Sin asignar", "Reasignado"],
            columnas: [
                "Cliente", "Empresa", "Asesor anterior",
                "Asesor actual", "Fecha", "Estado"
            ],
            indicadores: [
                "Asignaciones", "Reasignaciones",
                "Sin asignar", "Asesores"
            ]
        },

        seguimientos: {
            nombre: "Reporte de seguimientos",
            descripcion: "Historial de gestiones comerciales.",
            estados: ["Pendiente", "Completado", "Cancelado"],
            columnas: [
                "Cliente", "Empresa", "Asesor",
                "Tipo de gestión", "Fecha", "Estado"
            ],
            indicadores: [
                "Total gestiones", "Pendientes",
                "Completadas", "Canceladas"
            ]
        },

        chatapp: {
            nombre: "Reporte de CHATAPP",
            descripcion: "Indicadores de atención y conversaciones.",
            estados: ["Abierta", "Pendiente", "Finalizada"],
            columnas: [
                "Cliente", "Empresa", "Asesor",
                "Conversación", "Tiempo de respuesta", "Estado"
            ],
            indicadores: [
                "Conversaciones", "Pendientes",
                "Finalizadas", "Tiempo de respuesta"
            ]
        },

        calendario: {
            nombre: "Reporte de calendario",
            descripcion: "Actividades y eventos empresariales.",
            estados: ["Programado", "Completado", "Cancelado"],
            columnas: [
                "Actividad", "Empresa", "Responsable",
                "Fecha", "Hora", "Estado"
            ],
            indicadores: [
                "Actividades", "Programadas",
                "Completadas", "Canceladas"
            ]
        },

        tareas: {
            nombre: "Reporte de tareas",
            descripcion: "Cumplimiento y gestión de tareas.",
            estados: [
                "Pendiente", "En proceso", "Completada",
                "Vencida", "Cancelada"
            ],
            columnas: [
                "Tarea", "Empresa", "Responsable",
                "Prioridad", "Vencimiento", "Estado"
            ],
            indicadores: [
                "Total tareas", "Pendientes",
                "Completadas", "Vencidas"
            ]
        },

        automatizaciones: {
            nombre: "Reporte de automatizaciones",
            descripcion: "Reglas y ejecuciones del sistema.",
            estados: ["Exitosa", "Fallida", "Omitida"],
            columnas: [
                "Automatización", "Empresa", "Evento",
                "Fecha", "Resultado"
            ],
            indicadores: [
                "Ejecuciones", "Exitosas",
                "Fallidas", "Omitidas"
            ]
        },

        empresas: {
            nombre: "Reporte consolidado de empresas",
            descripcion: "Comparación de indicadores empresariales.",
            estados: ["Activa", "Inactiva"],
            columnas: [
                "Empresa", "Clientes", "Asesores",
                "Seguimientos", "Conversaciones", "Estado"
            ],
            indicadores: [
                "Empresas", "Clientes",
                "Asesores", "Seguimientos"
            ]
        },

        usuarios: {
            nombre: "Reporte de usuarios",
            descripcion: "Información administrativa de usuarios.",
            estados: ["Activo", "Inactivo"],
            columnas: [
                "Usuario", "Correo", "Rol",
                "Empresas autorizadas", "Estado"
            ],
            indicadores: [
                "Usuarios", "Administradores",
                "Supervisores", "Asesores"
            ]
        },

        auditoria: {
            nombre: "Auditoría del sistema",
            descripcion: "Trazabilidad de operaciones auditadas.",
            estados: [],
            columnas: [
                "Fecha", "Usuario", "Módulo",
                "Operación", "Detalle"
            ],
            indicadores: [
                "Operaciones", "Usuarios",
                "Módulos", "Cambios registrados"
            ]
        }

    };

    // =================================================
    // FUNCIONES AUXILIARES
    // =================================================

    function crearElemento(etiqueta, clase, texto) {

        const elemento = document.createElement(etiqueta);

        if (clase) elemento.className = clase;

        if (texto !== undefined) {
            elemento.textContent = texto;
        }

        return elemento;
    }

    function mostrarTexto(id, texto) {

        const elemento = $(id);

        if (elemento) {
            elemento.textContent = texto;
        }
    }

    function normalizar(texto) {

        return String(texto || "")
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLowerCase()
            .trim();
    }

    function fechaISO(fecha = new Date()) {

        const anio = fecha.getFullYear();

        const mes = String(
            fecha.getMonth() + 1
        ).padStart(2, "0");

        const dia = String(
            fecha.getDate()
        ).padStart(2, "0");

        return `${anio}-${mes}-${dia}`;
    }

    function formatearFecha(fecha) {

        if (!fecha) return "—";

        const partes = fecha.split("-");

        return `${partes[2]}/${partes[1]}/${partes[0]}`;
    }

    function formatearFechaHora(fecha) {

        return new Intl.DateTimeFormat("es-EC", {
            dateStyle: "short",
            timeStyle: "short",
            timeZone: "America/Guayaquil"
        }).format(new Date(fecha));
    }

    function nombreEmpresa(codigo) {

        return empresas.find(
            empresa => empresa.codigo === codigo
        )?.nombre || "No disponible";
    }

    function notificar(mensaje, tipo = "exito") {

        const toast = crearElemento(
            "div",
            `toast ${tipo}`,
            mensaje
        );

        $("toastContainer").appendChild(toast);

        setTimeout(() => {
            toast.remove();
        }, 4000);
    }

    function mostrarError(mensaje) {

        const elemento = $("mensajeFormulario");

        elemento.textContent = mensaje;
        elemento.className = "mensaje-formulario error";
        elemento.hidden = false;
    }

    function limpiarError() {

        $("mensajeFormulario").hidden = true;
        $("mensajeFormulario").textContent = "";
    }

    function estadoVacio(contenedor, mensaje) {

        const caja = crearElemento("div", "estado-vacio");

        caja.appendChild(
            crearElemento("p", "", mensaje)
        );

        contenedor.replaceChildren(caja);
    }

    function tablaVacia(contenedor, columnas, mensaje) {

        const fila = document.createElement("tr");

        const celda = crearElemento(
            "td",
            "tabla-vacia",
            mensaje
        );

        celda.colSpan = columnas;

        fila.appendChild(celda);

        contenedor.replaceChildren(fila);
    }

    // =================================================
    // CONTEXTO EMPRESARIAL DE DEMOSTRACIÓN
    // =================================================

    function cargarContexto() {

        const parametros = new URLSearchParams(
            window.location.search
        );

        const codigo = parametros.get("empresa");

        const empresa = empresas.find(
            item => item.codigo === codigo
        );

        estado.empresa = empresa?.codigo || null;

        mostrarTexto(
            "nombreEmpresa",
            empresa
                ? `Reportes · ${empresa.nombre}`
                : "Reportes — Vista previa"
        );

        mostrarTexto(
            "descripcionEmpresa",
            "Demostración visual. No consulta datos de PostgreSQL."
        );

        mostrarTexto(
            "modoModulo",
            "MODO DEMOSTRACIÓN"
        );

        const selector = $("reporteEmpresa");

        selector.replaceChildren();

        selector.add(
            new Option("Seleccionar empresa", "")
        );

        empresas.forEach(item => {

            selector.add(
                new Option(
                    `${item.nombre} (demostración)`,
                    item.codigo
                )
            );

        });

        selector.value = estado.empresa || "";

        $("reporteAsesor").replaceChildren(
            new Option("Todos — Vista previa", "")
        );
    }

    // =================================================
    // NAVEGACIÓN INTERNA
    // =================================================

    function cambiarVista(vista) {

        estado.vista = vista;

        $("vistaCatalogo").hidden = vista !== "catalogo";
        $("vistaResultados").hidden = vista !== "resultados";
        $("vistaHistorial").hidden = vista !== "historial";

        document.querySelectorAll(".tab-btn").forEach(boton => {

            const activo = boton.dataset.tab === vista;

            boton.classList.toggle("active", activo);

            boton.setAttribute(
                "aria-pressed",
                String(activo)
            );

        });

        if (vista === "historial") {
            renderizarHistorial();
        }
    }

    // =================================================
    // FILTROS DEL CATÁLOGO
    // =================================================

    function filtrarCatalogo() {

        const busqueda = normalizar(
            $("buscarReporte").value
        );

        const categoria = $("filtroCategoria").value;

        let visibles = 0;

        document.querySelectorAll(".reporte-card").forEach(card => {

            const coincideBusqueda = normalizar(
                card.textContent
            ).includes(busqueda);

            const coincideCategoria =
                !categoria ||
                card.dataset.categoria === categoria;

            const visible =
                coincideBusqueda && coincideCategoria;

            card.hidden = !visible;

            if (visible) visibles++;

        });

        $("catalogoVacio").hidden = visibles !== 0;
    }

    function limpiarCatalogo() {

        $("buscarReporte").value = "";
        $("filtroCategoria").value = "";

        filtrarCatalogo();
    }

    // =================================================
    // PERÍODOS DE CONSULTA
    // =================================================

    function actualizarPeriodo() {

        const periodo = $("reportePeriodo").value;

        const hoy = new Date();

        let desde = new Date(hoy);
        let hasta = new Date(hoy);

        switch (periodo) {

            case "hoy":
                break;

            case "semana": {

                const dia = hoy.getDay();

                const diferencia = dia === 0
                    ? 6
                    : dia - 1;

                desde.setDate(
                    hoy.getDate() - diferencia
                );

                break;
            }

            case "mes":

                desde = new Date(
                    hoy.getFullYear(),
                    hoy.getMonth(),
                    1
                );

                break;

            case "mes_anterior":

                desde = new Date(
                    hoy.getFullYear(),
                    hoy.getMonth() - 1,
                    1
                );

                hasta = new Date(
                    hoy.getFullYear(),
                    hoy.getMonth(),
                    0
                );

                break;

            case "trimestre":

                desde = new Date(
                    hoy.getFullYear(),
                    Math.floor(hoy.getMonth() / 3) * 3,
                    1
                );

                break;

            case "anio":

                desde = new Date(
                    hoy.getFullYear(),
                    0,
                    1
                );

                break;

            case "personalizado":

                $("reporteDesde").readOnly = false;
                $("reporteHasta").readOnly = false;

                return;
        }

        $("reporteDesde").value = fechaISO(desde);
        $("reporteHasta").value = fechaISO(hasta);

        $("reporteDesde").readOnly = true;
        $("reporteHasta").readOnly = true;
    }

    // =================================================
    // FILTROS DINÁMICOS
    // =================================================

    function actualizarFiltrosReporte() {

        const tipo = $("reporteTipo").value;

        const reporte = reportes[tipo];

        const selector = $("reporteEstado");

        selector.replaceChildren(
            new Option("Todos los estados", "")
        );

        if (reporte) {

            reporte.estados.forEach(item => {

                selector.add(
                    new Option(item, normalizar(item))
                );

            });

        }

        selector.disabled =
            !reporte || reporte.estados.length === 0;

        const admiteAsesor = [
            "clientes",
            "asesores",
            "asignaciones",
            "seguimientos",
            "chatapp",
            "calendario",
            "tareas"
        ].includes(tipo);

        $("reporteAsesor").disabled = !admiteAsesor;
    }

    // =================================================
    // ABRIR FORMULARIO
    // =================================================

    function abrirFormulario(tipo = "", datos = null) {

        $("formReporte").reset();

        limpiarError();

        $("reporteTipo").value = tipo;

        $("reporteEmpresa").value =
            estado.empresa || "";

        $("reportePeriodo").value = "mes";

        actualizarPeriodo();
        actualizarFiltrosReporte();

        mostrarTexto(
            "tituloModal",
            tipo && reportes[tipo]
                ? reportes[tipo].nombre
                : "Generar reporte"
        );

        if (datos) {

            $("reporteTipo").value = datos.tipo;
            $("reporteEmpresa").value = datos.empresa;
            $("reportePeriodo").value = "personalizado";

            actualizarPeriodo();
            actualizarFiltrosReporte();

            $("reporteDesde").value = datos.desde;
            $("reporteHasta").value = datos.hasta;
            $("reporteEstado").value = datos.estado;
            $("reporteAgrupacion").value = datos.agrupacion;
            $("reporteObservaciones").value = datos.observaciones;

            $("incluirResumen").checked = datos.resumen;
            $("incluirGraficos").checked = datos.graficos;
            $("incluirDetalle").checked = datos.detalle;
            $("incluirEncabezado").checked = datos.encabezado;
        }

        if (!$("modalReporte").open) {
            $("modalReporte").showModal();
        }
    }

    function cerrarFormulario() {

        $("modalReporte").close();

        limpiarError();
    }

    // =================================================
    // VALIDACIÓN DEL FORMULARIO
    // =================================================

    function obtenerParametros() {

        const tipo = $("reporteTipo").value;
        const empresa = $("reporteEmpresa").value;
        const desde = $("reporteDesde").value;
        const hasta = $("reporteHasta").value;

        if (!Object.hasOwn(reportes, tipo)) {

            mostrarError(
                "Selecciona un tipo de reporte válido."
            );

            return null;
        }

        if (!empresas.some(item => item.codigo === empresa)) {

            mostrarError(
                "Selecciona una empresa para la demostración."
            );

            return null;
        }

        if (!desde || !hasta) {

            mostrarError(
                "Debes seleccionar las fechas de consulta."
            );

            return null;
        }

        if (desde > hasta) {

            mostrarError(
                "La fecha inicial no puede ser mayor a la fecha final."
            );

            return null;
        }

        if (hasta > fechaISO()) {

            mostrarError(
                "La fecha final no puede ser posterior a hoy."
            );

            return null;
        }

        const resumen = $("incluirResumen").checked;
        const graficos = $("incluirGraficos").checked;
        const detalle = $("incluirDetalle").checked;

        if (!resumen && !graficos && !detalle) {

            mostrarError(
                "Selecciona al menos una opción de presentación."
            );

            return null;
        }

        return {

            tipo,
            empresa,
            desde,
            hasta,

            asesor: $("reporteAsesor").value,

            estado: $("reporteEstado").disabled
                ? ""
                : $("reporteEstado").value,

            agrupacion: $("reporteAgrupacion").value,

            observaciones: $("reporteObservaciones")
                .value.trim(),

            resumen,
            graficos,
            detalle,

            encabezado: $("incluirEncabezado").checked
        };
    }

    // =================================================
    // GENERAR VISTA PREVIA
    // =================================================

    function generarReporte(event) {

        event.preventDefault();

        limpiarError();

        const parametros = obtenerParametros();

        if (!parametros) return;

        const reporte = {

            id: crypto.randomUUID(),

            ...parametros,

            nombre: reportes[parametros.tipo].nombre,

            fechaGeneracion: new Date().toISOString(),

            fechaLocal: fechaISO(),

            usuario: "Usuario de demostración",

            resultado: "vista_previa",

            registros: [],

            datosDisponibles: false
        };

        estado.reporteActual = reporte;

        estado.historial.unshift(reporte);

        registrarActividad(
            "Vista previa preparada",
            reporte.nombre
        );

        cerrarFormulario();

        renderizarReporte();
        actualizarIndicadores();
        renderizarHistorial();

        cambiarVista("resultados");

        notificar(
            "Vista previa preparada correctamente."
        );
    }

    // =================================================
    // RESULTADOS DEL REPORTE
    // =================================================

    function renderizarReporte() {

        const reporte = estado.reporteActual;

        if (!reporte) return;

        const configuracion = reportes[reporte.tipo];

        mostrarTexto(
            "tituloReporte",
            reporte.nombre
        );

        mostrarTexto(
            "descripcionReporte",
            `${configuracion.descripcion} · Vista previa sin datos reales.`
        );

        mostrarTexto(
            "resultadoEmpresa",
            nombreEmpresa(reporte.empresa)
        );

        mostrarTexto(
            "resultadoPeriodo",
            `${formatearFecha(reporte.desde)} - ${formatearFecha(reporte.hasta)}`
        );

        mostrarTexto(
            "resultadoRegistros",
            "No consultados"
        );

        mostrarTexto(
            "resultadoFecha",
            formatearFechaHora(reporte.fechaGeneracion)
        );

        $("btnModificarFiltros").disabled = false;
        $("btnActualizarReporte").disabled = false;

        // Las exportaciones reales permanecen deshabilitadas.

        $("btnExportarExcel").disabled = true;
        $("btnExportarPDF").disabled = true;
        $("btnImprimir").disabled = true;

        $("btnAnterior").disabled = true;
        $("btnSiguiente").disabled = true;

        mostrarTexto("paginaActual", "1");

        mostrarTexto(
            "informacionPaginacion",
            "Sin datos consultados"
        );

        renderizarResumen(reporte);
        renderizarGraficos(reporte);
        renderizarTabla(reporte);

        const informacion = document.querySelector(
            ".reporte-informacion"
        );

        if (informacion) {
            informacion.hidden = !reporte.encabezado;
        }
    }

    // =================================================
    // RESUMEN DE INDICADORES
    // =================================================

    function renderizarResumen(reporte) {

        const contenedor = $("resumenReporte");

        contenedor.replaceChildren();

        contenedor.hidden = !reporte.resumen;

        if (!reporte.resumen) return;

        const indicadores = reportes[
            reporte.tipo
        ].indicadores;

        indicadores.forEach(nombre => {

            const card = crearElemento(
                "article",
                "resumen-card"
            );

            card.append(

                crearElemento("span", "", nombre),

                crearElemento("strong", "", "—"),

                crearElemento(
                    "small",
                    "",
                    "Pendiente de consulta"
                )

            );

            contenedor.appendChild(card);

        });
    }

    // =================================================
    // GRÁFICOS ESTADÍSTICOS
    // =================================================

    function renderizarGraficos(reporte) {

        const contenedor = document.querySelector(
            ".graficos-grid"
        );

        contenedor.hidden = !reporte.graficos;

        estadoVacio(
            $("graficoDistribucion"),
            "Los gráficos estarán disponibles cuando se conecte PostgreSQL."
        );

        estadoVacio(
            $("graficoPeriodo"),
            "No existen datos consultados para el período seleccionado."
        );
    }

    // =================================================
    // TABLA DE RESULTADOS
    // =================================================

    function renderizarTabla(reporte) {

        const columnas = reportes[
            reporte.tipo
        ].columnas;

        const vista = $("vistaResultados");

        vista.querySelector(".tabla-toolbar").hidden =
            !reporte.detalle;

        vista.querySelector(".tabla-responsive").hidden =
            !reporte.detalle;

        vista.querySelector(".tabla-footer").hidden =
            !reporte.detalle;

        const fila = document.createElement("tr");

        columnas.forEach(columna => {

            fila.appendChild(
                crearElemento("th", "", columna)
            );

        });

        $("encabezadoResultados").replaceChildren(fila);

        tablaVacia(
            $("tablaResultados"),
            columnas.length,
            "Vista previa. No se ha realizado una consulta a PostgreSQL."
        );

        mostrarTexto(
            "contadorResultados",
            "Información pendiente de integración"
        );
    }

    // =================================================
    // ACTUALIZAR REPORTE
    // =================================================

    function actualizarReporte() {

        if (!estado.reporteActual) return;

        estado.reporteActual = {

            ...estado.reporteActual,

            fechaGeneracion: new Date().toISOString()
        };

        renderizarReporte();

        registrarActividad(
            "Vista previa actualizada",
            estado.reporteActual.nombre
        );

        notificar(
            "Vista previa actualizada. No se consultaron datos reales.",
            "advertencia"
        );
    }

    // =================================================
    // HISTORIAL DE REPORTES
    // =================================================

    function obtenerHistorialFiltrado() {

        const busqueda = normalizar(
            $("historialBusqueda").value
        );

        const desde = $("historialDesde").value;
        const hasta = $("historialHasta").value;
        const resultado = $("historialEstado").value;

        return estado.historial.filter(reporte => {

            const texto = normalizar(
                `${reporte.nombre} ${nombreEmpresa(reporte.empresa)}`
            );

            return (

                texto.includes(busqueda) &&

                (!desde || reporte.fechaLocal >= desde) &&

                (!hasta || reporte.fechaLocal <= hasta) &&

                (!resultado || reporte.resultado === resultado)

            );

        });
    }

    function renderizarHistorial() {

        const contenedor = $("tablaHistorial");

        const desde = $("historialDesde").value;
        const hasta = $("historialHasta").value;

        contenedor.replaceChildren();

        if (desde && hasta && desde > hasta) {

            tablaVacia(
                contenedor,
                7,
                "El rango de fechas no es válido."
            );

            mostrarTexto("contadorHistorial", "0 reportes");

            return;
        }

        const historial = obtenerHistorialFiltrado();

        mostrarTexto(
            "contadorHistorial",
            `${historial.length} reportes`
        );

        if (historial.length === 0) {

            tablaVacia(
                contenedor,
                7,
                "No existen reportes para los filtros seleccionados."
            );

            return;
        }

        historial.forEach(reporte => {

            const fila = document.createElement("tr");

            const valores = [

                formatearFechaHora(
                    reporte.fechaGeneracion
                ),

                reporte.nombre,

                nombreEmpresa(reporte.empresa),

                `${formatearFecha(reporte.desde)} - ${formatearFecha(reporte.hasta)}`,

                reporte.usuario
            ];

            valores.forEach(valor => {

                fila.appendChild(
                    crearElemento("td", "", valor)
                );

            });

            const celdaEstado = document.createElement("td");

            celdaEstado.appendChild(

                crearElemento(
                    "span",
                    "badge vista_previa",
                    "Vista previa"
                )

            );

            fila.appendChild(celdaEstado);

            const celdaAcciones = document.createElement("td");

            const acciones = crearElemento(
                "div",
                "acciones-tabla"
            );

            const btnDetalle = crearElemento(
                "button",
                "btn-accion",
                "Ver detalle"
            );

            btnDetalle.type = "button";

            btnDetalle.addEventListener("click", () => {

                abrirDetalle(reporte.id);

            });

            const btnConsultar = crearElemento(
                "button",
                "btn-accion",
                "Consultar"
            );

            btnConsultar.type = "button";

            btnConsultar.addEventListener("click", () => {

                abrirFormulario(reporte.tipo, reporte);

            });

            acciones.append(btnDetalle, btnConsultar);

            celdaAcciones.appendChild(acciones);

            fila.appendChild(celdaAcciones);

            contenedor.appendChild(fila);

        });
    }

    function limpiarHistorial() {

        $("historialBusqueda").value = "";
        $("historialDesde").value = "";
        $("historialHasta").value = "";
        $("historialEstado").value = "";

        renderizarHistorial();
    }

    // =================================================
    // DETALLE DEL HISTORIAL
    // =================================================

    function abrirDetalle(id) {

        const reporte = estado.historial.find(
            item => item.id === id
        );

        if (!reporte) return;

        estado.reporteSeleccionado = reporte;

        const contenedor = $("contenidoDetalle");

        const grid = crearElemento(
            "div",
            "detalle-grid"
        );

        const datos = [

            ["Reporte", reporte.nombre],

            ["Empresa", nombreEmpresa(reporte.empresa)],

            ["Usuario", reporte.usuario],

            ["Estado", "Vista previa"],

            ["Fecha inicial", formatearFecha(reporte.desde)],

            ["Fecha final", formatearFecha(reporte.hasta)],

            ["Filtro de estado", reporte.estado || "Todos"],

            ["Agrupación", reporte.agrupacion],

            ["Generado el", formatearFechaHora(
                reporte.fechaGeneracion
            )],

            ["Registros", "No consultados"],

            ["Observaciones", reporte.observaciones || "Sin observaciones"]

        ];

        datos.forEach(([etiqueta, valor]) => {

            const item = crearElemento(
                "div",
                etiqueta === "Observaciones"
                    ? "detalle-item detalle-completo"
                    : "detalle-item"
            );

            item.append(

                crearElemento("span", "", etiqueta),

                crearElemento("strong", "", valor)

            );

            grid.appendChild(item);

        });

        contenedor.replaceChildren(grid);

        $("modalDetalle").showModal();
    }

    function cerrarDetalle() {

        $("modalDetalle").close();

        estado.reporteSeleccionado = null;
    }

    function consultarDetalle() {

        const reporte = estado.reporteSeleccionado;

        if (!reporte) return;

        cerrarDetalle();

        abrirFormulario(reporte.tipo, reporte);
    }

    // =================================================
    // ACTIVIDAD RECIENTE
    // =================================================

    function registrarActividad(titulo, descripcion) {

        estado.actividad.unshift({

            titulo,

            descripcion,

            fecha: new Date().toISOString()

        });

        estado.actividad = estado.actividad.slice(0, 10);

        renderizarActividad();
    }

    function renderizarActividad() {

        const contenedor = $("actividadReciente");

        contenedor.replaceChildren();

        if (estado.actividad.length === 0) {

            estadoVacio(
                contenedor,
                "No existen actividades registradas."
            );

            return;
        }

        estado.actividad.slice(0, 5).forEach(actividad => {

            const item = crearElemento(
                "div",
                "actividad-item"
            );

            item.append(

                crearElemento("h4", "", actividad.titulo),

                crearElemento("p", "", actividad.descripcion),

                crearElemento(
                    "small",
                    "",
                    formatearFechaHora(actividad.fecha)
                )

            );

            contenedor.appendChild(item);

        });
    }

    // =================================================
    // INDICADORES GENERALES
    // =================================================

    function actualizarIndicadores() {

        [

            "totalClientes",
            "clientesActivos",
            "asesoresActivos",
            "totalSeguimientos",
            "totalConversaciones"

        ].forEach(id => {

            mostrarTexto(id, "—");

        });

        mostrarTexto(
            "totalReportes",
            String(estado.historial.length)
        );

        mostrarTexto(
            "estadoMotor",
            "Vista previa"
        );

        mostrarTexto(
            "estadoBaseDatos",
            "Pendiente de integración"
        );

        mostrarTexto(
            "estadoExportaciones",
            "Pendientes de habilitación"
        );

        mostrarTexto(
            "ultimoReporte",
            estado.historial.length
                ? formatearFechaHora(
                    estado.historial[0].fechaGeneracion
                )
                : "Sin registros"
        );
    }

    // =================================================
    // EVENTOS DEL MÓDULO
    // =================================================

    function registrarEventos() {

        document.querySelectorAll(".tab-btn").forEach(boton => {

            boton.addEventListener("click", () => {

                cambiarVista(boton.dataset.tab);

            });

        });

        document.querySelectorAll("[data-generar]").forEach(boton => {

            boton.addEventListener("click", () => {

                abrirFormulario(boton.dataset.generar);

            });

        });

        $("btnNuevoReporte").addEventListener(
            "click",
            () => abrirFormulario()
        );

        $("btnHistorial").addEventListener(
            "click",
            () => cambiarVista("historial")
        );

        $("buscarReporte").addEventListener(
            "input",
            filtrarCatalogo
        );

        $("filtroCategoria").addEventListener(
            "change",
            filtrarCatalogo
        );

        $("btnLimpiarCatalogo").addEventListener(
            "click",
            limpiarCatalogo
        );

        $("reporteTipo").addEventListener(
            "change",
            actualizarFiltrosReporte
        );

        $("reportePeriodo").addEventListener(
            "change",
            actualizarPeriodo
        );

        $("formReporte").addEventListener(
            "submit",
            generarReporte
        );

        $("btnCerrarModal").addEventListener(
            "click",
            cerrarFormulario
        );

        $("btnCancelarReporte").addEventListener(
            "click",
            cerrarFormulario
        );

        $("btnModificarFiltros").addEventListener("click", () => {

            if (estado.reporteActual) {

                abrirFormulario(
                    estado.reporteActual.tipo,
                    estado.reporteActual
                );

            }

        });

        $("btnActualizarReporte").addEventListener(
            "click",
            actualizarReporte
        );

        $("historialBusqueda").addEventListener(
            "input",
            renderizarHistorial
        );

        [

            "historialDesde",
            "historialHasta",
            "historialEstado"

        ].forEach(id => {

            $(id).addEventListener(
                "change",
                renderizarHistorial
            );

        });

        $("btnLimpiarHistorial").addEventListener(
            "click",
            limpiarHistorial
        );

        $("btnCerrarDetalle").addEventListener(
            "click",
            cerrarDetalle
        );

        $("btnCerrarDetalleFooter").addEventListener(
            "click",
            cerrarDetalle
        );

        $("btnConsultarDetalle").addEventListener(
            "click",
            consultarDetalle
        );

        $("modalDetalle").addEventListener("close", () => {

            estado.reporteSeleccionado = null;

        });

        $("modalReporte").addEventListener(
            "close",
            limpiarError
        );
    }

    // =================================================
    // INICIALIZACIÓN
    // =================================================

    function inicializar() {

        cargarContexto();

        registrarEventos();

        actualizarPeriodo();

        actualizarFiltrosReporte();

        actualizarIndicadores();

        filtrarCatalogo();

        renderizarHistorial();

        renderizarActividad();

        cambiarVista("catalogo");

        console.info(
            "Módulo Reportes iniciado en modo demostración."
        );
    }

    inicializar();

    // =================================================
    // INTERFAZ PARA FUTURA INTEGRACIÓN
    // =================================================

    window.ModuloReportes = {

        vistaPrevia: true,

        actualizar() {

            actualizarIndicadores();

            renderizarHistorial();

            renderizarActividad();

            if (estado.reporteActual) {
                renderizarReporte();
            }

        }

    };

});