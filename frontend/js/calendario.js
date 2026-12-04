
"use strict";

/* =====================================================
   CRM MUNDIEMPRESARIAL
   MÓDULO: CALENDARIO COMERCIAL
   MODO: VISTA PREVIA
   ===================================================== */

document.addEventListener("DOMContentLoaded", () => {

    const $ = id => document.getElementById(id);

    const estado = {
        empresa: null,
        vista: "mes",
        fechaActual: new Date(),
        fechaSeleccionada: new Date(),
        actividades: [],
        vistaPrevia: true
    };

    const tipos = {
        cita: "Cita",
        reunion: "Reunión",
        llamada: "Llamada",
        seguimiento: "Seguimiento",
        recordatorio: "Recordatorio",
        otro: "Otro"
    };

    const prioridades = {
        baja: "Baja",
        media: "Media",
        alta: "Alta",
        urgente: "Urgente"
    };

    const estados = {
        pendiente: "Pendiente",
        completada: "Completada",
        vencida: "Vencida",
        cancelada: "Cancelada"
    };

    /* =================================================
       UTILIDADES
       ================================================= */

    function crearElemento(etiqueta, clase, texto) {

        const elemento = document.createElement(etiqueta);

        if (clase) elemento.className = clase;

        if (texto !== undefined) {
            elemento.textContent = texto;
        }

        return elemento;
    }

    function fechaISO(fecha) {

        const anio = fecha.getFullYear();
        const mes = String(fecha.getMonth() + 1).padStart(2, "0");
        const dia = String(fecha.getDate()).padStart(2, "0");

        return `${anio}-${mes}-${dia}`;
    }

    function fechaLocal(valor) {

        const [anio, mes, dia] = valor.split("-").map(Number);

        return new Date(anio, mes - 1, dia);
    }

    function formatearFecha(fecha) {

        return fecha.toLocaleDateString("es-EC", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        });
    }

    function sumarDias(fecha, cantidad) {

        const nueva = new Date(fecha);

        nueva.setDate(nueva.getDate() + cantidad);

        return nueva;
    }

    function inicioSemana(fecha) {

        const nueva = new Date(fecha);
        const diferencia = (nueva.getDay() + 6) % 7;

        nueva.setDate(nueva.getDate() - diferencia);
        nueva.setHours(0, 0, 0, 0);

        return nueva;
    }

    function obtenerEstado(actividad) {

        if (actividad.estado !== "pendiente") {
            return actividad.estado;
        }

        const fecha = actividad.fechaFin || actividad.fecha;
        const hora = actividad.horaFin || actividad.hora;

        const vencimiento = new Date(`${fecha}T${hora}`);

        return vencimiento < new Date()
            ? "vencida"
            : "pendiente";
    }

    function ordenarActividades(actividades) {

        return [...actividades].sort((a, b) => {

            const fechaA = `${a.fecha}T${a.hora}`;
            const fechaB = `${b.fecha}T${b.hora}`;

            return fechaA.localeCompare(fechaB);
        });
    }

    /* =================================================
       CONTEXTO DE VISTA PREVIA
       ================================================= */

    function configurarVistaPrevia() {

        $("nombreEmpresa").textContent =
            "Calendario — Vista previa";

        const banner = document.querySelector(".empresa-banner p");

        banner.textContent =
            "Demostración visual. No registra información en PostgreSQL.";

        const badge = document.querySelector(".empresa-badge");

        badge.textContent = "MODO DEMOSTRACIÓN";

        // Datos ficticios exclusivos de la vista previa.

        $("actividadResponsable").add(
            new Option("Asesor de prueba", "demo-asesor")
        );

        $("filtroAsesor").add(
            new Option("Asesor de prueba", "demo-asesor")
        );

        $("actividadCliente").add(
            new Option("Cliente de prueba", "demo-cliente")
        );
    }

    /* =================================================
       FILTROS
       ================================================= */

    function obtenerActividadesFiltradas() {

        const busqueda = $("filtroBusqueda")
            .value.trim().toLowerCase();

        const asesor = $("filtroAsesor").value;
        const tipo = $("filtroTipo").value;
        const estadoFiltro = $("filtroEstado").value;

        return ordenarActividades(

            estado.actividades.filter(actividad => {

                const texto = [
                    actividad.titulo,
                    actividad.clienteNombre,
                    actividad.responsableNombre
                ].join(" ").toLowerCase();

                return (
                    (!busqueda || texto.includes(busqueda)) &&
                    (!asesor || actividad.responsable === asesor) &&
                    (!tipo || actividad.tipo === tipo) &&
                    (!estadoFiltro ||
                        obtenerEstado(actividad) === estadoFiltro)
                );
            })
        );
    }

    function limpiarFiltros() {

        $("filtroBusqueda").value = "";
        $("filtroAsesor").value = "";
        $("filtroTipo").value = "";
        $("filtroEstado").value = "";

        renderizarTodo();
    }

    /* =================================================
       INDICADORES
       ================================================= */

    function actualizarMetricas() {

        const actividades = estado.actividades;

        $("totalActividades").textContent =
            actividades.length;

        $("totalPendientes").textContent =
            actividades.filter(a =>
                obtenerEstado(a) === "pendiente"
            ).length;

        $("totalCompletadas").textContent =
            actividades.filter(a =>
                obtenerEstado(a) === "completada"
            ).length;

        $("totalVencidas").textContent =
            actividades.filter(a =>
                obtenerEstado(a) === "vencida"
            ).length;
    }

    /* =================================================
       CALENDARIO
       ================================================= */

    function renderizarCalendario() {

        const grid = $("calendarioGrid");

        grid.replaceChildren();

        grid.className =
            `calendario-grid vista-${estado.vista}`;

        $("diasSemana").hidden = estado.vista === "dia";

        document.querySelectorAll(".vista-btn")
            .forEach(boton => {

                const activo =
                    boton.dataset.vista === estado.vista;

                boton.classList.toggle("active", activo);

                boton.setAttribute("aria-pressed", String(activo));
            });

        if (estado.vista === "mes") {

            renderizarMes();

        } else if (estado.vista === "semana") {

            renderizarSemana();

        } else {

            renderizarDia();
        }
    }

    function renderizarMes() {

        const anio = estado.fechaActual.getFullYear();
        const mes = estado.fechaActual.getMonth();

        const primerDia = new Date(anio, mes, 1);
        const inicio = inicioSemana(primerDia);

        $("tituloCalendario").textContent =
            primerDia.toLocaleDateString("es-EC", {
                month: "long",
                year: "numeric"
            });

        for (let i = 0; i < 42; i++) {

            const fecha = sumarDias(inicio, i);

            $("calendarioGrid").appendChild(
                crearDiaCalendario(
                    fecha,
                    fecha.getMonth() !== mes
                )
            );
        }
    }

    function renderizarSemana() {

        const inicio = inicioSemana(estado.fechaActual);
        const fin = sumarDias(inicio, 6);

        const formato = {
            day: "numeric",
            month: "short",
            year: "numeric"
        };

        $("tituloCalendario").textContent =
            `${inicio.toLocaleDateString("es-EC", formato)} - ` +
            fin.toLocaleDateString("es-EC", formato);

        for (let i = 0; i < 7; i++) {

            $("calendarioGrid").appendChild(
                crearDiaCalendario(sumarDias(inicio, i), false)
            );
        }
    }

    function renderizarDia() {

        $("tituloCalendario").textContent =
            formatearFecha(estado.fechaActual);

        $("calendarioGrid").appendChild(
            crearDiaCalendario(estado.fechaActual, false)
        );
    }

    function crearDiaCalendario(fecha, otroMes) {

        const fechaTexto = fechaISO(fecha);

        const celda = crearElemento("div", "dia-calendario");

        celda.dataset.fecha = fechaTexto;

        if (otroMes) {
            celda.classList.add("otro-mes");
        }

        if (fechaTexto === fechaISO(new Date())) {
            celda.classList.add("hoy");
        }

        if (fechaTexto === fechaISO(estado.fechaSeleccionada)) {
            celda.classList.add("seleccionado");
        }

        if ([0, 6].includes(fecha.getDay())) {
            celda.classList.add("fin-semana");
        }

        const numero = crearElemento(
            "button",
            "numero-dia btn-icon",
            fecha.getDate()
        );

        numero.type = "button";

        numero.setAttribute(
            "aria-label",
            formatearFecha(fecha)
        );

        celda.appendChild(numero);

        const eventos = crearElemento("div", "eventos-dia");

        const actividades = obtenerActividadesFiltradas()
            .filter(a => a.fecha === fechaTexto);

        const limite = estado.vista === "mes"
            ? 3
            : actividades.length;

        actividades.slice(0, limite).forEach(actividad => {

            const evento = crearElemento(
                "button",
                `evento-calendario ${actividad.tipo}`,
                `${actividad.hora} ${actividad.titulo}`
            );

            evento.type = "button";
            evento.title = actividad.titulo;

            evento.addEventListener("click", event => {

                event.stopPropagation();

                abrirModal(actividad);
            });

            eventos.appendChild(evento);
        });

        if (actividades.length > limite) {

            eventos.appendChild(
                crearElemento(
                    "span",
                    "mas-eventos",
                    `+${actividades.length - limite} más`
                )
            );
        }

        celda.appendChild(eventos);

        celda.addEventListener("click", () => {

            estado.fechaSeleccionada = new Date(fecha);

            if (otroMes) {
                estado.fechaActual = new Date(fecha);
            }

            renderizarTodo();
        });

        celda.addEventListener("dblclick", event => {

            if (event.target.closest(".evento-calendario")) {
                return;
            }

            estado.fechaSeleccionada = new Date(fecha);

            abrirModal();
        });

        return celda;
    }

    /* =================================================
       NAVEGACIÓN
       ================================================= */

    function cambiarPeriodo(direccion) {

        if (estado.vista === "mes") {

            estado.fechaActual = new Date(
                estado.fechaActual.getFullYear(),
                estado.fechaActual.getMonth() + direccion,
                1
            );

        } else {

            estado.fechaActual = sumarDias(
                estado.fechaActual,
                estado.vista === "semana"
                    ? direccion * 7
                    : direccion
            );
        }

        estado.fechaSeleccionada =
            new Date(estado.fechaActual);

        renderizarTodo();
    }

    function irHoy() {

        estado.fechaActual = new Date();
        estado.fechaSeleccionada = new Date();

        renderizarTodo();
    }

    function cambiarVista(vista) {

        if (!["mes", "semana", "dia"].includes(vista)) {
            return;
        }

        estado.vista = vista;

        estado.fechaActual =
            new Date(estado.fechaSeleccionada);

        renderizarTodo();
    }

    /* =================================================
       AGENDA
       ================================================= */

    function mostrarEstadoVacio(contenedor, titulo, mensaje) {

        const bloque = crearElemento("div", "estado-vacio");

        bloque.append(
            crearElemento("h3", "", titulo),
            crearElemento("p", "", mensaje)
        );

        contenedor.appendChild(bloque);
    }

    function crearBadge(valor, catalogo) {

        return crearElemento(
            "span",
            `badge ${valor}`,
            catalogo[valor] || valor
        );
    }

    function crearItemAgenda(actividad, mostrarFecha = false) {

        const item = crearElemento("article", "agenda-item");

        const horario = mostrarFecha
            ? `${actividad.fecha} | ${actividad.hora}`
            : actividad.hora;

        item.append(
            crearElemento("span", "agenda-hora", horario),
            crearElemento("h3", "", actividad.titulo),
            crearElemento(
                "p",
                "",
                tipos[actividad.tipo] || actividad.tipo
            ),
            crearElemento(
                "p",
                "",
                actividad.responsableNombre
            )
        );

        const acciones = crearElemento("div", "agenda-acciones");

        acciones.appendChild(
            crearBadge(obtenerEstado(actividad), estados)
        );

        const editar = crearElemento(
            "button",
            "btn-accion",
            "Ver / Editar"
        );

        editar.type = "button";

        editar.addEventListener("click", () => {
            abrirModal(actividad);
        });

        acciones.appendChild(editar);

        item.appendChild(acciones);

        return item;
    }

    function renderizarAgenda() {

        const contenedor = $("agendaDia");

        contenedor.replaceChildren();

        $("fechaSeleccionada").textContent =
            formatearFecha(estado.fechaSeleccionada);

        const actividades = obtenerActividadesFiltradas()
            .filter(a =>
                a.fecha === fechaISO(estado.fechaSeleccionada)
            );

        if (!actividades.length) {

            mostrarEstadoVacio(
                contenedor,
                "Sin actividades",
                "No existen actividades para esta fecha."
            );

            return;
        }

        actividades.forEach(actividad => {

            contenedor.appendChild(
                crearItemAgenda(actividad)
            );
        });
    }

    function renderizarProximas() {

        const contenedor = $("proximasActividades");

        contenedor.replaceChildren();

        const ahora = new Date();

        const actividades = obtenerActividadesFiltradas()
            .filter(a => {

                const inicio = new Date(`${a.fecha}T${a.hora}`);

                return a.estado === "pendiente" &&
                    inicio >= ahora;
            })
            .slice(0, 5);

        if (!actividades.length) {

            mostrarEstadoVacio(
                contenedor,
                "Sin actividades próximas",
                "Las actividades programadas aparecerán aquí."
            );

            return;
        }

        actividades.forEach(actividad => {

            contenedor.appendChild(
                crearItemAgenda(actividad, true)
            );
        });
    }

    /* =================================================
       TABLA DE ACTIVIDADES
       ================================================= */

    function renderizarTabla() {

        const tabla = $("tablaActividades");

        tabla.replaceChildren();

        const actividades = obtenerActividadesFiltradas();

        $("contadorRegistros").textContent =
            `${actividades.length} registros`;

        if (!actividades.length) {

            const fila = document.createElement("tr");

            const celda = crearElemento(
                "td",
                "tabla-vacia",
                "No existen actividades registradas."
            );

            celda.colSpan = 8;

            fila.appendChild(celda);
            tabla.appendChild(fila);

            return;
        }

        actividades.forEach(actividad => {

            const fila = document.createElement("tr");

            const datos = [
                actividad.titulo,
                actividad.clienteNombre || "Sin cliente",
                actividad.responsableNombre,
                tipos[actividad.tipo],
                `${actividad.fecha} ${actividad.hora}`
            ];

            datos.forEach(dato => {

                fila.appendChild(
                    crearElemento("td", "", dato)
                );
            });

            const prioridad = document.createElement("td");

            prioridad.appendChild(
                crearBadge(actividad.prioridad, prioridades)
            );

            fila.appendChild(prioridad);

            const celdaEstado = document.createElement("td");

            celdaEstado.appendChild(
                crearBadge(obtenerEstado(actividad), estados)
            );

            fila.appendChild(celdaEstado);

            const celdaAcciones = document.createElement("td");

            const acciones = crearElemento(
                "div",
                "acciones-tabla"
            );

            const editar = crearElemento(
                "button",
                "btn-accion",
                "Editar"
            );

            editar.type = "button";

            editar.addEventListener("click", () => {
                abrirModal(actividad);
            });

            acciones.appendChild(editar);

            if (actividad.estado === "pendiente") {

                const completar = crearElemento(
                    "button",
                    "btn-accion completar",
                    "Completar"
                );

                completar.type = "button";

                completar.addEventListener("click", () => {

                    cambiarEstadoActividad(
                        actividad.id,
                        "completada"
                    );
                });

                const cancelar = crearElemento(
                    "button",
                    "btn-accion cancelar",
                    "Cancelar"
                );

                cancelar.type = "button";

                cancelar.addEventListener("click", () => {

                    cambiarEstadoActividad(
                        actividad.id,
                        "cancelada"
                    );
                });

                acciones.append(completar, cancelar);
            }

            celdaAcciones.appendChild(acciones);

            fila.appendChild(celdaAcciones);

            tabla.appendChild(fila);
        });
    }

    /* =================================================
       MODAL DE ACTIVIDADES
       ================================================= */

    function abrirModal(actividad = null) {

        $("formActividad").reset();

        $("mensajeFormulario").hidden = true;
        $("actividadId").value = "";

        $("tituloModal").textContent = actividad
            ? "Editar actividad"
            : "Nueva actividad";

        $("actividadFecha").value =
            fechaISO(estado.fechaSeleccionada);

        $("actividadHora").value = "09:00";

        if (actividad) {

            $("actividadId").value = actividad.id;
            $("actividadTitulo").value = actividad.titulo;
            $("actividadTipo").value = actividad.tipo;
            $("actividadPrioridad").value = actividad.prioridad;
            $("actividadCliente").value = actividad.cliente;
            $("actividadResponsable").value = actividad.responsable;
            $("actividadFecha").value = actividad.fecha;
            $("actividadHora").value = actividad.hora;
            $("actividadFechaFin").value = actividad.fechaFin;
            $("actividadHoraFin").value = actividad.horaFin;
            $("actividadEstado").value = actividad.estado;
            $("actividadRecordatorio").value = actividad.recordatorio;
            $("actividadUbicacion").value = actividad.ubicacion;
            $("actividadDescripcion").value = actividad.descripcion;
        }

        if (!$("modalActividad").open) {

            $("modalActividad").showModal();
        }

        $("actividadTitulo").focus();
    }

    function cerrarModal() {

        $("modalActividad").close();

        $("formActividad").reset();

        $("mensajeFormulario").hidden = true;
    }

    function mostrarMensajeFormulario(mensaje) {

        const elemento = $("mensajeFormulario");

        elemento.textContent = mensaje;
        elemento.className = "mensaje-formulario error";
        elemento.hidden = false;
    }

    /* =================================================
       REGISTRO TEMPORAL DE ACTIVIDADES
       ================================================= */

    function guardarActividad(event) {

        event.preventDefault();

        const id = $("actividadId").value;

        const cliente = $("actividadCliente");
        const responsable = $("actividadResponsable");

        const actividad = {

            id: id || crypto.randomUUID(),

            titulo: $("actividadTitulo").value.trim(),

            tipo: $("actividadTipo").value,

            prioridad: $("actividadPrioridad").value,

            cliente: cliente.value,

            clienteNombre: cliente.value
                ? cliente.selectedOptions[0].textContent
                : "",

            responsable: responsable.value,

            responsableNombre: responsable.value
                ? responsable.selectedOptions[0].textContent
                : "",

            fecha: $("actividadFecha").value,

            hora: $("actividadHora").value,

            fechaFin: $("actividadFechaFin").value,

            horaFin: $("actividadHoraFin").value,

            estado: $("actividadEstado").value,

            recordatorio: $("actividadRecordatorio").value,

            ubicacion: $("actividadUbicacion").value.trim(),

            descripcion: $("actividadDescripcion").value.trim()
        };

        if (
            !actividad.titulo ||
            !actividad.tipo ||
            !actividad.responsable ||
            !actividad.fecha ||
            !actividad.hora
        ) {

            mostrarMensajeFormulario(
                "Completa todos los campos obligatorios."
            );

            return;
        }

        if (Boolean(actividad.fechaFin) !== Boolean(actividad.horaFin)) {

            mostrarMensajeFormulario(
                "Completa la fecha y hora de finalización."
            );

            return;
        }

        if (actividad.fechaFin && actividad.horaFin) {

            const inicio = new Date(
                `${actividad.fecha}T${actividad.hora}`
            );

            const fin = new Date(
                `${actividad.fechaFin}T${actividad.horaFin}`
            );

            if (fin <= inicio) {

                mostrarMensajeFormulario(
                    "La finalización debe ser posterior al inicio."
                );

                return;
            }
        }

        if (id) {

            const indice = estado.actividades.findIndex(
                a => a.id === id
            );

            if (indice === -1) {

                mostrarMensajeFormulario(
                    "No se encontró la actividad."
                );

                return;
            }

            estado.actividades[indice] = actividad;

        } else {

            estado.actividades.push(actividad);
        }

        estado.fechaSeleccionada =
            fechaLocal(actividad.fecha);

        estado.fechaActual =
            fechaLocal(actividad.fecha);

        cerrarModal();

        renderizarTodo();

        mostrarToast(
            id
                ? "Actividad de prueba actualizada."
                : "Actividad de prueba registrada.",
            "exito"
        );
    }

    function cambiarEstadoActividad(id, nuevoEstado) {

        const actividad = estado.actividades.find(
            a => a.id === id
        );

        if (!actividad || actividad.estado !== "pendiente") {
            return;
        }

        const mensaje = nuevoEstado === "completada"
            ? "¿Deseas completar esta actividad de prueba?"
            : "¿Deseas cancelar esta actividad de prueba?";

        if (!window.confirm(mensaje)) {
            return;
        }

        actividad.estado = nuevoEstado;

        renderizarTodo();

        mostrarToast(
            "Estado de prueba actualizado.",
            "exito"
        );
    }

    /* =================================================
       NOTIFICACIONES
       ================================================= */

    function mostrarToast(mensaje, tipo = "") {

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

    /* =================================================
       ACTUALIZACIÓN GENERAL
       ================================================= */

    function renderizarTodo() {

        actualizarMetricas();

        renderizarCalendario();

        renderizarAgenda();

        renderizarProximas();

        renderizarTabla();
    }

    /* =================================================
       EVENTOS
       ================================================= */

    $("btnAnterior").addEventListener("click", () => {
        cambiarPeriodo(-1);
    });

    $("btnSiguiente").addEventListener("click", () => {
        cambiarPeriodo(1);
    });

    $("btnHoy").addEventListener("click", irHoy);

    $("btnNuevaActividad").addEventListener("click", () => {
        abrirModal();
    });

    $("btnActividadDia").addEventListener("click", () => {
        abrirModal();
    });

    $("btnCerrarModal").addEventListener("click", cerrarModal);

    $("btnCancelarActividad").addEventListener("click", cerrarModal);

    $("btnLimpiarFiltros").addEventListener("click", limpiarFiltros);

    $("formActividad").addEventListener("submit", guardarActividad);

    $("filtroBusqueda").addEventListener("input", renderizarTodo);

    [
        "filtroAsesor",
        "filtroTipo",
        "filtroEstado"
    ].forEach(id => {

        $(id).addEventListener("change", renderizarTodo);
    });

    document.querySelectorAll(".vista-btn")
        .forEach(boton => {

            boton.addEventListener("click", () => {

                cambiarVista(boton.dataset.vista);
            });
        });

    /* =================================================
       INICIALIZACIÓN
       ================================================= */

    configurarVistaPrevia();

    renderizarTodo();

    window.ModuloCalendario = {

        vistaPrevia: true,

        actualizar: renderizarTodo,

        irHoy: irHoy
    };

    console.info(
        "CRM: módulo Calendario inicializado en modo vista previa."
    );

});
