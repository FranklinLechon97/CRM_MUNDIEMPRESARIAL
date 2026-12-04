
"use strict";

/* =====================================================
   CRM MUNDIEMPRESARIAL
   MÓDULO: GESTIÓN DE TAREAS
   MODO: DEMOSTRACIÓN VISUAL
   ===================================================== */

document.addEventListener("DOMContentLoaded", () => {

    const $ = id => document.getElementById(id);

    /* =================================================
       ESTADO DEL MÓDULO
       ================================================= */

    const estado = {
        empresa: null,
        vista: "kanban",
        vistaPrevia: true,
        tareas: [],
        actividad: [],
        tareaSeleccionada: null
    };

    const responsables = [
        { id: "demo-1", nombre: "Asesor de prueba 1" },
        { id: "demo-2", nombre: "Asesor de prueba 2" },
        { id: "demo-3", nombre: "Supervisor de prueba" }
    ];

    const clientes = [
        { id: "demo-1", nombre: "Cliente de prueba 1" },
        { id: "demo-2", nombre: "Cliente de prueba 2" },
        { id: "demo-3", nombre: "Cliente de prueba 3" }
    ];

    const categorias = {
        comercial: "Gestión comercial",
        seguimiento: "Seguimiento",
        llamada: "Llamada",
        documentacion: "Documentación",
        administrativa: "Administrativa",
        reunion: "Reunión",
        otra: "Otra"
    };

    const prioridades = {
        baja: "Baja",
        media: "Media",
        alta: "Alta",
        urgente: "Urgente"
    };

    const estados = {
        pendiente: "Pendiente",
        proceso: "En proceso",
        completada: "Completada",
        vencida: "Vencida",
        cancelada: "Cancelada"
    };

    /* =================================================
       FUNCIONES GENERALES
       ================================================= */

    function crearElemento(tag, clase = "", texto = "") {

        const elemento = document.createElement(tag);

        if (clase) {
            elemento.className = clase;
        }

        elemento.textContent = texto;

        return elemento;
    }

    function mostrarTexto(id, texto) {
        $(id).textContent = texto;
    }

    function fechaLocal(fecha = new Date()) {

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

        if (!fecha) return "Sin fecha";

        const valor = new Date(`${fecha}T00:00:00`);

        return valor.toLocaleDateString("es-EC", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    }

    function formatearFechaHora(fecha) {

        return new Date(fecha).toLocaleString("es-EC", {
            dateStyle: "short",
            timeStyle: "short"
        });
    }

    function nombreResponsable(id) {

        return responsables.find(
            responsable => responsable.id === id
        )?.nombre || "Sin responsable";
    }

    function nombreCliente(id) {

        return clientes.find(
            cliente => cliente.id === id
        )?.nombre || "Sin cliente relacionado";
    }

    function iniciales(nombre) {

        return nombre
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map(palabra => palabra[0])
            .join("")
            .toUpperCase();
    }

    function fechaLimite(tarea) {

        const hora = tarea.horaVencimiento || "23:59";

        return new Date(
            `${tarea.fechaVencimiento}T${hora}:59`
        );
    }

    function obtenerEstado(tarea) {

        if (
            tarea.estado === "completada" ||
            tarea.estado === "cancelada"
        ) {
            return tarea.estado;
        }

        if (fechaLimite(tarea) < new Date()) {
            return "vencida";
        }

        return tarea.estado;
    }

    /* =================================================
       NOTIFICACIONES
       ================================================= */

    function mostrarToast(mensaje, tipo = "exito") {

        const toast = crearElemento(
            "div",
            `toast ${tipo}`,
            mensaje
        );

        $("toastContainer").appendChild(toast);

        setTimeout(() => {
            toast.remove();
        }, 3500);
    }

    function mostrarMensaje(mensaje, tipo = "error") {

        const elemento = $("mensajeFormulario");

        elemento.textContent = mensaje;

        elemento.className =
            `mensaje-formulario ${tipo}`;

        elemento.hidden = false;
    }

    function limpiarMensaje() {

        $("mensajeFormulario").hidden = true;

        $("mensajeFormulario").textContent = "";
    }

    /* =================================================
       ENTORNO DE DEMOSTRACIÓN
       ================================================= */

    function configurarEntorno() {

        mostrarTexto(
            "nombreEmpresa",
            "Tareas — Vista previa"
        );

        const descripcion = document.querySelector(
            ".empresa-banner p"
        );

        descripcion.textContent =
            "Demostración visual. No registra información en PostgreSQL.";

        document.querySelector(
            ".empresa-badge"
        ).textContent = "MODO DEMOSTRACIÓN";

        responsables.forEach(responsable => {

            $("tareaResponsable").add(
                new Option(
                    responsable.nombre,
                    responsable.id
                )
            );

            $("filtroResponsable").add(
                new Option(
                    responsable.nombre,
                    responsable.id
                )
            );

        });

        clientes.forEach(cliente => {

            $("tareaCliente").add(
                new Option(
                    cliente.nombre,
                    cliente.id
                )
            );

        });
    }

    /* =================================================
       INDICADORES
       ================================================= */

    function actualizarMetricas() {

        const total = estado.tareas.length;

        const contar = valor => estado.tareas.filter(
            tarea => obtenerEstado(tarea) === valor
        ).length;

        const pendientes = contar("pendiente");
        const proceso = contar("proceso");
        const completadas = contar("completada");
        const vencidas = contar("vencida");
        const canceladas = contar("cancelada");

        mostrarTexto("totalTareas", total);
        mostrarTexto("totalPendientes", pendientes);
        mostrarTexto("totalProceso", proceso);
        mostrarTexto("totalCompletadas", completadas);
        mostrarTexto("totalVencidas", vencidas);

        const evaluables = total - canceladas;

        const porcentaje = evaluables > 0
            ? Math.round(
                completadas / evaluables * 100
            )
            : 0;

        mostrarTexto(
            "porcentajeCumplimiento",
            `${porcentaje}%`
        );

        $("barraCumplimiento").style.width =
            `${porcentaje}%`;

        $("barraCumplimiento").setAttribute(
            "aria-valuenow",
            porcentaje
        );

        mostrarTexto(
            "detalleCumplimiento",
            `${completadas} de ${evaluables} tareas completadas`
        );
    }

    /* =================================================
       FILTROS
       ================================================= */

    function obtenerTareasFiltradas() {

        const busqueda = $("filtroBusqueda")
            .value.trim().toLowerCase();

        const responsable = $("filtroResponsable").value;
        const prioridad = $("filtroPrioridad").value;
        const filtroEstado = $("filtroEstado").value;
        const fecha = $("filtroFecha").value;

        return estado.tareas.filter(tarea => {

            const contenido = [
                tarea.titulo,
                tarea.descripcion,
                nombreCliente(tarea.cliente),
                nombreResponsable(tarea.responsable)
            ].join(" ").toLowerCase();

            return (
                (!busqueda || contenido.includes(busqueda)) &&

                (!responsable ||
                    tarea.responsable === responsable) &&

                (!prioridad ||
                    tarea.prioridad === prioridad) &&

                (!filtroEstado ||
                    obtenerEstado(tarea) === filtroEstado) &&

                (!fecha ||
                    tarea.fechaVencimiento === fecha)
            );

        }).sort(
            (a, b) => fechaLimite(a) - fechaLimite(b)
        );
    }

    function limpiarFiltros() {

        [
            "filtroBusqueda",
            "filtroResponsable",
            "filtroPrioridad",
            "filtroEstado",
            "filtroFecha"
        ].forEach(id => {

            $(id).value = "";

        });

        actualizarTodo();
    }

    /* =================================================
       COMPONENTES VISUALES
       ================================================= */

    function crearBadge(texto, clase) {

        return crearElemento(
            "span",
            `badge ${clase}`,
            texto
        );
    }

    function crearBoton(texto, clase, accion) {

        const boton = crearElemento(
            "button",
            `btn-accion ${clase}`,
            texto
        );

        boton.type = "button";

        boton.addEventListener("click", accion);

        return boton;
    }

    function crearEstadoVacio(titulo, descripcion) {

        const contenedor = crearElemento(
            "div",
            "estado-vacio"
        );

        contenedor.append(
            crearElemento("h4", "", titulo),
            crearElemento("p", "", descripcion)
        );

        return contenedor;
    }

    function crearProgreso(tarea) {

        const contenedor = crearElemento(
            "div",
            "tarea-progreso"
        );

        const informacion = crearElemento(
            "div",
            "progreso-info"
        );

        informacion.append(
            crearElemento("span", "", "Progreso"),
            crearElemento(
                "strong",
                "",
                `${tarea.progreso}%`
            )
        );

        const barra = crearElemento(
            "progress",
            `progreso-mini ${obtenerEstado(tarea)}`
        );

        barra.max = 100;
        barra.value = tarea.progreso;

        barra.setAttribute(
            "aria-label",
            `Progreso de ${tarea.titulo}`
        );

        contenedor.append(informacion, barra);

        return contenedor;
    }

    /* =================================================
       ACCIONES
       ================================================= */

    function crearAcciones(tarea) {

        const acciones = crearElemento(
            "div",
            "tarea-acciones"
        );

        acciones.append(

            crearBoton(
                "Ver",
                "",
                () => abrirDetalle(tarea.id)
            ),

            crearBoton(
                "Editar",
                "",
                () => abrirFormulario(tarea.id)
            )

        );

        if (tarea.estado === "pendiente") {

            acciones.append(
                crearBoton(
                    "Iniciar",
                    "iniciar",
                    () => cambiarEstado(
                        tarea.id,
                        "proceso"
                    )
                )
            );

        }

        if (
            tarea.estado === "pendiente" ||
            tarea.estado === "proceso"
        ) {

            acciones.append(

                crearBoton(
                    "Completar",
                    "completar",
                    () => cambiarEstado(
                        tarea.id,
                        "completada"
                    )
                ),

                crearBoton(
                    "Cancelar",
                    "cancelar",
                    () => {

                        const confirmar = window.confirm(
                            "¿Deseas cancelar esta tarea?"
                        );

                        if (confirmar) {

                            cambiarEstado(
                                tarea.id,
                                "cancelada"
                            );

                        }

                    }
                )

            );

        }

        return acciones;
    }

    /* =================================================
       TARJETAS KANBAN
       ================================================= */

    function crearTarjeta(tarea) {

        const tarjeta = crearElemento(
            "article",
            "tarea-card"
        );

        const encabezado = crearElemento(
            "div",
            "tarea-card-header"
        );

        encabezado.append(

            crearElemento(
                "span",
                "tarea-categoria",
                categorias[tarea.categoria]
            ),

            crearBadge(
                prioridades[tarea.prioridad],
                tarea.prioridad
            )

        );

        const descripcion =
            tarea.descripcion.length > 100

                ? `${tarea.descripcion.slice(0, 100)}...`

                : tarea.descripcion;

        const meta = crearElemento(
            "div",
            "tarea-meta"
        );

        meta.append(

            crearElemento(
                "span",
                "",
                `Cliente: ${nombreCliente(tarea.cliente)}`
            ),

            crearElemento(
                "span",
                "",
                `Vence: ${formatearFecha(tarea.fechaVencimiento)}`
            )

        );

        const responsable = crearElemento(
            "div",
            "tarea-responsable"
        );

        const nombre = nombreResponsable(
            tarea.responsable
        );

        responsable.append(

            crearElemento(
                "div",
                "avatar",
                iniciales(nombre)
            ),

            crearElemento(
                "span",
                "",
                nombre
            )

        );

        tarjeta.append(

            encabezado,

            crearElemento(
                "h3",
                "",
                tarea.titulo
            ),

            crearElemento(
                "p",
                "",
                descripcion
            ),

            meta,
            responsable,
            crearProgreso(tarea),
            crearAcciones(tarea)

        );

        return tarjeta;
    }

    /* =================================================
       RENDERIZAR KANBAN
       ================================================= */

    function renderizarKanban(tareas) {

        const columnas = [

            {
                estado: "pendiente",
                lista: "kanbanPendientes",
                contador: "contadorPendientes",
                titulo: "Sin tareas pendientes"
            },

            {
                estado: "proceso",
                lista: "kanbanProceso",
                contador: "contadorProceso",
                titulo: "Sin tareas en proceso"
            },

            {
                estado: "completada",
                lista: "kanbanCompletadas",
                contador: "contadorCompletadas",
                titulo: "Sin tareas completadas"
            },

            {
                estado: "vencida",
                lista: "kanbanVencidas",
                contador: "contadorVencidas",
                titulo: "Sin tareas vencidas"
            }

        ];

        columnas.forEach(columna => {

            const lista = $(columna.lista);

            lista.replaceChildren();

            const registros = tareas.filter(
                tarea => obtenerEstado(tarea) === columna.estado
            );

            mostrarTexto(
                columna.contador,
                registros.length
            );

            if (registros.length === 0) {

                lista.append(
                    crearEstadoVacio(
                        columna.titulo,
                        "No existen registros para mostrar."
                    )
                );

                return;
            }

            registros.forEach(tarea => {

                lista.append(
                    crearTarjeta(tarea)
                );

            });

        });
    }

    /* =================================================
       RENDERIZAR LISTADO
       ================================================= */

    function renderizarTabla(tareas) {

        const tabla = $("tablaTareas");

        tabla.replaceChildren();

        mostrarTexto(
            "contadorRegistros",
            `${tareas.length} registros`
        );

        if (tareas.length === 0) {

            const fila = crearElemento("tr");

            const celda = crearElemento(
                "td",
                "tabla-vacia",
                "No existen tareas registradas."
            );

            celda.colSpan = 9;

            fila.append(celda);
            tabla.append(fila);

            return;
        }

        tareas.forEach(tarea => {

            const fila = crearElemento("tr");

            const estadoActual = obtenerEstado(tarea);

            const prioridad = crearElemento("td");

            prioridad.append(
                crearBadge(
                    prioridades[tarea.prioridad],
                    tarea.prioridad
                )
            );

            const progreso = crearElemento(
                "td",
                "tabla-progreso"
            );

            progreso.append(
                crearProgreso(tarea)
            );

            const estadoCelda = crearElemento("td");

            estadoCelda.append(
                crearBadge(
                    estados[estadoActual],
                    estadoActual
                )
            );

            const acciones = crearElemento("td");

            const botones = crearAcciones(tarea);

            botones.className = "acciones-tabla";

            acciones.append(botones);

            fila.append(

                crearElemento(
                    "td",
                    "",
                    tarea.titulo
                ),

                crearElemento(
                    "td",
                    "",
                    nombreCliente(tarea.cliente)
                ),

                crearElemento(
                    "td",
                    "",
                    nombreResponsable(tarea.responsable)
                ),

                prioridad,

                crearElemento(
                    "td",
                    "",
                    formatearFecha(tarea.fechaInicio)
                ),

                crearElemento(
                    "td",
                    "",
                    formatearFecha(tarea.fechaVencimiento)
                ),

                progreso,
                estadoCelda,
                acciones

            );

            tabla.append(fila);

        });
    }

    /* =================================================
       PRÓXIMOS VENCIMIENTOS
       ================================================= */

    function renderizarVencimientos() {

        const contenedor = $("proximosVencimientos");

        contenedor.replaceChildren();

        const ahora = new Date();

        const limite = new Date(
            ahora.getTime() + 7 * 86400000
        );

        const tareas = estado.tareas.filter(tarea => {

            const fecha = fechaLimite(tarea);

            return (

                tarea.estado !== "completada" &&

                tarea.estado !== "cancelada" &&

                fecha >= ahora &&

                fecha <= limite

            );

        }).sort(
            (a, b) => fechaLimite(a) - fechaLimite(b)
        ).slice(0, 5);

        if (tareas.length === 0) {

            contenedor.append(
                crearEstadoVacio(
                    "Sin vencimientos próximos",
                    "No existen tareas por vencer en los próximos 7 días."
                )
            );

            return;
        }

        tareas.forEach(tarea => {

            const item = crearElemento(
                "div",
                "resumen-item"
            );

            const informacion = crearElemento("div");

            informacion.append(

                crearElemento(
                    "h4",
                    "",
                    tarea.titulo
                ),

                crearElemento(
                    "p",
                    "",
                    nombreResponsable(tarea.responsable)
                )

            );

            item.append(

                informacion,

                crearElemento(
                    "span",
                    "resumen-fecha",
                    formatearFecha(tarea.fechaVencimiento)
                )

            );

            contenedor.append(item);

        });
    }

    /* =================================================
       HISTORIAL Y ACTIVIDAD
       ================================================= */

    function registrarActividad(tarea, accion) {

        const registro = {

            accion,

            titulo: tarea.titulo,

            fecha: new Date().toISOString(),

            usuario: "Usuario de demostración"

        };

        tarea.historial.unshift(registro);

        estado.actividad.unshift(registro);
    }

    function renderizarActividad() {

        const contenedor = $("actividadReciente");

        contenedor.replaceChildren();

        if (estado.actividad.length === 0) {

            contenedor.append(
                crearEstadoVacio(
                    "Sin actividad reciente",
                    "Los cambios realizados aparecerán aquí."
                )
            );

            return;
        }

        estado.actividad.slice(0, 5).forEach(registro => {

            const item = crearElemento(
                "div",
                "resumen-item"
            );

            const informacion = crearElemento("div");

            informacion.append(

                crearElemento(
                    "h4",
                    "",
                    registro.accion
                ),

                crearElemento(
                    "p",
                    "",
                    registro.titulo
                )

            );

            item.append(

                informacion,

                crearElemento(
                    "span",
                    "resumen-fecha",
                    formatearFechaHora(registro.fecha)
                )

            );

            contenedor.append(item);

        });
    }

    /* =================================================
       CAMBIAR VISTA
       ================================================= */

    function cambiarVista(vista) {

        estado.vista = vista;

        $("vistaKanban").hidden = vista !== "kanban";

        $("vistaLista").hidden = vista !== "lista";

        document.querySelectorAll(
            ".vista-btn"
        ).forEach(boton => {

            const activo = boton.dataset.vista === vista;

            boton.classList.toggle(
                "active",
                activo
            );

            boton.setAttribute(
                "aria-pressed",
                String(activo)
            );

        });
    }

    /* =================================================
       FORMULARIO
       ================================================= */

    function abrirFormulario(
        id = null,
        estadoInicial = "pendiente"
    ) {

        $("formTarea").reset();

        limpiarMensaje();

        $("tareaId").value = "";

        $("tareaFechaInicio").value = fechaLocal();

        $("tareaFechaVencimiento").value = fechaLocal();

        $("tareaPrioridad").value = "media";

        $("tareaEstado").value = estadoInicial;

        $("tareaProgreso").value = 0;

        mostrarTexto("valorProgreso", "0%");

        mostrarTexto("tituloModal", "Nueva tarea");

        if (id) {

            const tarea = estado.tareas.find(
                item => item.id === id
            );

            if (!tarea) return;

            mostrarTexto(
                "tituloModal",
                "Editar tarea"
            );

            $("tareaId").value = tarea.id;
            $("tareaTitulo").value = tarea.titulo;
            $("tareaCategoria").value = tarea.categoria;
            $("tareaPrioridad").value = tarea.prioridad;
            $("tareaCliente").value = tarea.cliente;
            $("tareaResponsable").value = tarea.responsable;
            $("tareaFechaInicio").value = tarea.fechaInicio;
            $("tareaFechaVencimiento").value = tarea.fechaVencimiento;
            $("tareaHoraVencimiento").value = tarea.horaVencimiento;
            $("tareaEstado").value = tarea.estado;
            $("tareaProgreso").value = tarea.progreso;
            $("tareaRecordatorio").value = tarea.recordatorio;
            $("tareaDescripcion").value = tarea.descripcion;
            $("tareaObservaciones").value = tarea.observaciones;

            mostrarTexto(
                "valorProgreso",
                `${tarea.progreso}%`
            );
        }

        $("modalTarea").showModal();

        $("tareaTitulo").focus();
    }

    function cerrarFormulario() {

        $("modalTarea").close();

        limpiarMensaje();
    }

    /* =================================================
       GUARDAR TAREA
       ================================================= */

    function guardarTarea(evento) {

        evento.preventDefault();

        limpiarMensaje();

        const id = $("tareaId").value;

        const datos = {

            titulo: $("tareaTitulo").value.trim(),

            categoria: $("tareaCategoria").value,

            prioridad: $("tareaPrioridad").value,

            cliente: $("tareaCliente").value,

            responsable: $("tareaResponsable").value,

            fechaInicio: $("tareaFechaInicio").value,

            fechaVencimiento: $("tareaFechaVencimiento").value,

            horaVencimiento: $("tareaHoraVencimiento").value,

            estado: $("tareaEstado").value,

            progreso: Number($("tareaProgreso").value),

            recordatorio: Number($("tareaRecordatorio").value),

            descripcion: $("tareaDescripcion").value.trim(),

            observaciones: $("tareaObservaciones").value.trim()

        };

        if (

            !datos.titulo ||

            !datos.categoria ||

            !datos.responsable ||

            !datos.fechaInicio ||

            !datos.fechaVencimiento ||

            !datos.descripcion

        ) {

            mostrarMensaje(
                "Completa todos los campos obligatorios."
            );

            return;
        }

        if (datos.fechaVencimiento < datos.fechaInicio) {

            mostrarMensaje(
                "La fecha de vencimiento no puede ser anterior a la fecha de inicio."
            );

            return;
        }

        if (
            datos.estado === "completada" ||
            (
                datos.progreso === 100 &&
                datos.estado !== "cancelada"
            )
        ) {

            datos.estado = "completada";

            datos.progreso = 100;

        } else if (datos.estado === "pendiente") {

            datos.progreso = 0;

        }

        if (id) {

            const tarea = estado.tareas.find(
                item => item.id === id
            );

            if (!tarea) {

                mostrarMensaje(
                    "No se encontró la tarea seleccionada."
                );

                return;
            }

            Object.assign(tarea, datos, {
                actualizadoEn: new Date().toISOString()
            });

            registrarActividad(
                tarea,
                "Tarea actualizada"
            );

            mostrarToast(
                "Tarea actualizada correctamente en la demostración."
            );

        } else {

            const tarea = {

                id: crypto.randomUUID(),

                ...datos,

                creadoEn: new Date().toISOString(),

                actualizadoEn: new Date().toISOString(),

                historial: []

            };

            estado.tareas.unshift(tarea);

            registrarActividad(
                tarea,
                "Tarea registrada"
            );

            mostrarToast(
                "Tarea registrada correctamente en la demostración."
            );

        }

        cerrarFormulario();

        actualizarTodo();
    }

    /* =================================================
       CAMBIAR ESTADO
       ================================================= */

    function cambiarEstado(id, nuevoEstado) {

        const tarea = estado.tareas.find(
            item => item.id === id
        );

        if (!tarea) return;

        tarea.estado = nuevoEstado;

        if (nuevoEstado === "completada") {

            tarea.progreso = 100;

        }

        if (nuevoEstado === "pendiente") {

            tarea.progreso = 0;

        }

        tarea.actualizadoEn =
            new Date().toISOString();

        registrarActividad(
            tarea,
            `Estado cambiado a: ${estados[nuevoEstado]}`
        );

        mostrarToast(
            `Tarea: ${estados[nuevoEstado]}`
        );

        actualizarTodo();
    }

    /* =================================================
       DETALLE DE TAREA
       ================================================= */

    function abrirDetalle(id) {

        const tarea = estado.tareas.find(
            item => item.id === id
        );

        if (!tarea) return;

        estado.tareaSeleccionada = id;

        const contenedor = $("contenidoDetalle");

        contenedor.replaceChildren();

        const grid = crearElemento(
            "div",
            "detalle-grid"
        );

        const campos = [

            ["Título", tarea.titulo, true],

            ["Categoría", categorias[tarea.categoria]],

            ["Prioridad", prioridades[tarea.prioridad]],

            ["Cliente", nombreCliente(tarea.cliente)],

            ["Responsable", nombreResponsable(tarea.responsable)],

            ["Fecha de inicio", formatearFecha(tarea.fechaInicio)],

            ["Vencimiento", formatearFecha(tarea.fechaVencimiento)],

            ["Hora de vencimiento", tarea.horaVencimiento || "Fin del día"],

            ["Estado", estados[obtenerEstado(tarea)]],

            ["Progreso", `${tarea.progreso}%`],

            [
                "Recordatorio",
                tarea.recordatorio
                    ? `${tarea.recordatorio} minutos antes (simulado)`
                    : "Sin recordatorio"
            ],

            ["Descripción", tarea.descripcion, true],

            [
                "Observaciones",
                tarea.observaciones || "Sin observaciones",
                true
            ]

        ];

        campos.forEach(([titulo, valor, completo]) => {

            const item = crearElemento(
                "div",
                completo
                    ? "detalle-item detalle-completo"
                    : "detalle-item"
            );

            item.append(

                crearElemento(
                    "span",
                    "",
                    titulo
                ),

                crearElemento(
                    completo ? "p" : "strong",
                    "",
                    valor
                )

            );

            grid.append(item);

        });

        contenedor.append(grid);

        renderizarHistorial(tarea);

        $("modalDetalle").showModal();
    }

    function renderizarHistorial(tarea) {

        const contenedor = $("historialTarea");

        contenedor.replaceChildren();

        if (tarea.historial.length === 0) {

            contenedor.append(
                crearEstadoVacio(
                    "Sin historial",
                    "No existen cambios registrados."
                )
            );

            return;
        }

        tarea.historial.forEach(registro => {

            const item = crearElemento(
                "div",
                "historial-item"
            );

            item.append(

                crearElemento(
                    "h4",
                    "",
                    registro.accion
                ),

                crearElemento(
                    "p",
                    "",
                    registro.usuario
                ),

                crearElemento(
                    "small",
                    "",
                    formatearFechaHora(registro.fecha)
                )

            );

            contenedor.append(item);

        });
    }

    /* =================================================
       ACTUALIZACIÓN GENERAL
       ================================================= */

    function actualizarTodo() {

        const tareas = obtenerTareasFiltradas();

        actualizarMetricas();

        renderizarKanban(tareas);

        renderizarTabla(tareas);

        renderizarVencimientos();

        renderizarActividad();
    }

    /* =================================================
       EVENTOS
       ================================================= */

    $("btnNuevaTarea").addEventListener(
        "click",
        () => abrirFormulario()
    );

    $("btnCerrarModal").addEventListener(
        "click",
        cerrarFormulario
    );

    $("btnCancelarTarea").addEventListener(
        "click",
        cerrarFormulario
    );

    $("formTarea").addEventListener(
        "submit",
        guardarTarea
    );

    $("btnLimpiarFiltros").addEventListener(
        "click",
        limpiarFiltros
    );

    $("tareaProgreso").addEventListener(
        "input",
        evento => {

            const progreso = Number(evento.target.value);

            mostrarTexto(
                "valorProgreso",
                `${progreso}%`
            );

            if ($("tareaEstado").value === "cancelada") {
                return;
            }

            if (progreso === 100) {

                $("tareaEstado").value = "completada";

            } else if (progreso > 0) {

                $("tareaEstado").value = "proceso";

            } else {

                $("tareaEstado").value = "pendiente";

            }

        }
    );

    $("tareaEstado").addEventListener(
        "change",
        evento => {

            if (evento.target.value === "completada") {

                $("tareaProgreso").value = 100;

            } else if (evento.target.value === "pendiente") {

                $("tareaProgreso").value = 0;

            } else if (
                evento.target.value === "proceso" &&
                Number($("tareaProgreso").value) === 100
            ) {

                $("tareaProgreso").value = 95;

            }

            mostrarTexto(
                "valorProgreso",
                `${$("tareaProgreso").value}%`
            );

        }
    );

    $("filtroBusqueda").addEventListener(
        "input",
        actualizarTodo
    );

    [
        "filtroResponsable",
        "filtroPrioridad",
        "filtroEstado",
        "filtroFecha"
    ].forEach(id => {

        $(id).addEventListener(
            "change",
            actualizarTodo
        );

    });

    document.querySelectorAll(
        ".vista-btn"
    ).forEach(boton => {

        boton.addEventListener(
            "click",
            () => cambiarVista(boton.dataset.vista)
        );

    });

    document.querySelectorAll(
        "[data-nueva-tarea]"
    ).forEach(boton => {

        boton.addEventListener(
            "click",
            () => abrirFormulario(
                null,
                boton.dataset.nuevaTarea
            )
        );

    });

    $("btnCerrarDetalle").addEventListener(
        "click",
        () => $("modalDetalle").close()
    );

    $("btnCerrarDetalleFooter").addEventListener(
        "click",
        () => $("modalDetalle").close()
    );

    $("btnEditarDetalle").addEventListener(
        "click",
        () => {

            const id = estado.tareaSeleccionada;

            $("modalDetalle").close();

            abrirFormulario(id);

        }
    );

    /* =================================================
       INICIALIZACIÓN
       ================================================= */

    configurarEntorno();

    cambiarVista("kanban");

    actualizarTodo();

    setInterval(actualizarTodo, 60000);

    window.ModuloTareas = {

        vistaPrevia: true,

        actualizar: actualizarTodo

    };

});
