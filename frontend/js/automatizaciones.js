"use strict";

/* =====================================================
   CRM MUNDIEMPRESARIAL
   MÓDULO: AUTOMATIZACIONES
   MODO: DEMOSTRACIÓN VISUAL
   ===================================================== */

document.addEventListener("DOMContentLoaded", () => {

    const $ = id => document.getElementById(id);

    /* =================================================
       ESTADO DEL MÓDULO
       ================================================= */

    const estado = {
        empresa: null,
        vistaPrevia: true,
        automatizaciones: [],
        historial: [],
        actividad: [],
        seleccionada: null,
        simulacion: null
    };

    /* =================================================
       CATÁLOGOS
       ================================================= */

    const modulos = {
        clientes: "Clientes",
        seguimientos: "Seguimientos",
        tareas: "Tareas",
        chatapp: "CHATAPP",
        calendario: "Calendario"
    };

    const eventos = {

        cliente_creado: {
            nombre: "Cliente registrado",
            modulo: "clientes",
            tiempo: false
        },

        cliente_actualizado: {
            nombre: "Cliente actualizado",
            modulo: "clientes",
            tiempo: false
        },

        cliente_sin_gestion: {
            nombre: "Cliente sin gestión",
            modulo: "clientes",
            tiempo: true
        },

        seguimiento_pendiente: {
            nombre: "Seguimiento pendiente",
            modulo: "seguimientos",
            tiempo: true
        },

        tarea_vencida: {
            nombre: "Tarea vencida",
            modulo: "tareas",
            tiempo: false
        },

        tarea_completada: {
            nombre: "Tarea completada",
            modulo: "tareas",
            tiempo: false
        },

        mensaje_recibido: {
            nombre: "Mensaje recibido",
            modulo: "chatapp",
            tiempo: false
        },

        chat_sin_respuesta: {
            nombre: "Conversación sin respuesta",
            modulo: "chatapp",
            tiempo: true
        },

        actividad_proxima: {
            nombre: "Actividad próxima",
            modulo: "calendario",
            tiempo: true
        }

    };

    const campos = {

        clientes: {
            asesor: "Asesor asignado",
            estado: "Estado del cliente",
            origen: "Origen del cliente",
            dias_sin_gestion: "Días sin gestión"
        },

        seguimientos: {
            estado: "Estado del seguimiento",
            responsable: "Responsable",
            tipo: "Tipo de seguimiento"
        },

        tareas: {
            estado: "Estado de la tarea",
            prioridad: "Prioridad",
            responsable: "Responsable",
            progreso: "Porcentaje de progreso"
        },

        chatapp: {
            estado: "Estado de conversación",
            asesor: "Asesor asignado",
            canal: "Canal de comunicación",
            minutos_sin_respuesta: "Minutos sin respuesta"
        },

        calendario: {
            estado: "Estado de actividad",
            tipo: "Tipo de actividad",
            responsable: "Responsable"
        }

    };

    const operadores = {
        igual: "Es igual a",
        diferente: "Es diferente de",
        contiene: "Contiene",
        mayor: "Es mayor que",
        menor: "Es menor que",
        vacio: "Está vacío",
        no_vacio: "No está vacío"
    };

    const acciones = {

        asignar_asesor: {
            nombre: "Asignar asesor automáticamente",
            etiqueta: "Método de asignación",
            opciones: {
                menor_carga: "Asesor con menor carga",
                rotacion: "Asignación rotativa"
            }
        },

        crear_tarea: {
            nombre: "Crear tarea de seguimiento",
            etiqueta: "Título de la tarea"
        },

        crear_seguimiento: {
            nombre: "Crear seguimiento",
            etiqueta: "Descripción del seguimiento"
        },

        notificar_responsable: {
            nombre: "Notificar al responsable",
            etiqueta: "Mensaje de notificación"
        },

        notificar_supervisor: {
            nombre: "Notificar al supervisor",
            etiqueta: "Mensaje de notificación"
        },

        crear_recordatorio: {
            nombre: "Crear recordatorio",
            etiqueta: "Descripción del recordatorio"
        },

        registrar_actividad: {
            nombre: "Registrar actividad",
            etiqueta: "Descripción de la actividad"
        }

    };

    const resultados = {
        exitosa: "Exitosa",
        fallida: "Fallida",
        omitida: "Omitida"
    };

    const prioridades = {
        baja: "Baja",
        media: "Media",
        alta: "Alta"
    };

    const unidades = {
        minutos: "minutos",
        horas: "horas",
        dias: "días"
    };

    /* =================================================
       PLANTILLAS PREDEFINIDAS
       ================================================= */

    const plantillas = {

        asignacion_cliente: {

            nombre: "Asignación automática de clientes",

            modulo: "clientes",

            descripcion:
                "Asignar un asesor a los nuevos clientes sin responsable.",

            evento: "cliente_creado",

            condiciones: [
                {
                    campo: "asesor",
                    operador: "vacio",
                    valor: ""
                }
            ],

            acciones: [
                {
                    tipo: "asignar_asesor",
                    valor: "menor_carga"
                },
                {
                    tipo: "crear_tarea",
                    valor: "Contactar al nuevo cliente"
                },
                {
                    tipo: "notificar_responsable",
                    valor: "Se ha asignado un nuevo cliente."
                }
            ]

        },

        seguimiento_cliente: {

            nombre: "Recordatorio de seguimiento",

            modulo: "seguimientos",

            descripcion:
                "Recordar al asesor los seguimientos pendientes.",

            evento: "seguimiento_pendiente",

            tiempo: 1,

            unidad: "dias",

            condiciones: [
                {
                    campo: "estado",
                    operador: "igual",
                    valor: "pendiente"
                }
            ],

            acciones: [
                {
                    tipo: "notificar_responsable",
                    valor: "Tiene un seguimiento pendiente."
                }
            ]

        },

        tarea_vencida: {

            nombre: "Alerta de tareas vencidas",

            modulo: "tareas",

            descripcion:
                "Notificar las tareas que han superado su vencimiento.",

            evento: "tarea_vencida",

            condiciones: [],

            acciones: [
                {
                    tipo: "notificar_responsable",
                    valor: "Una de sus tareas está vencida."
                },
                {
                    tipo: "notificar_supervisor",
                    valor: "Existe una tarea vencida."
                }
            ]

        },

        chat_pendiente: {

            nombre: "Conversaciones sin respuesta",

            modulo: "chatapp",

            descripcion:
                "Alertar sobre conversaciones pendientes de atención.",

            evento: "chat_sin_respuesta",

            tiempo: 30,

            unidad: "minutos",

            condiciones: [],

            acciones: [
                {
                    tipo: "notificar_responsable",
                    valor: "Existe una conversación sin respuesta."
                }
            ]

        },

        recordatorio_actividad: {

            nombre: "Recordatorio de actividades",

            modulo: "calendario",

            descripcion:
                "Recordar las actividades próximas del calendario.",

            evento: "actividad_proxima",

            tiempo: 30,

            unidad: "minutos",

            condiciones: [],

            acciones: [
                {
                    tipo: "crear_recordatorio",
                    valor: "Actividad próxima del calendario."
                },
                {
                    tipo: "notificar_responsable",
                    valor: "Tiene una actividad programada."
                }
            ]

        },

        cliente_sin_gestion: {

            nombre: "Clientes sin gestión comercial",

            modulo: "clientes",

            descripcion:
                "Alertar sobre clientes que no han recibido seguimiento.",

            evento: "cliente_sin_gestion",

            tiempo: 7,

            unidad: "dias",

            condiciones: [
                {
                    campo: "estado",
                    operador: "igual",
                    valor: "activo"
                }
            ],

            acciones: [
                {
                    tipo: "notificar_supervisor",
                    valor: "Existe un cliente sin gestión comercial."
                },
                {
                    tipo: "crear_tarea",
                    valor: "Realizar seguimiento al cliente"
                }
            ]

        }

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

    function generarId() {

        return crypto.randomUUID();

    }

    function copiarDatos(datos) {

        return JSON.parse(JSON.stringify(datos));

    }

    function formatearFecha(fecha) {

        if (!fecha) {
            return "Sin registros";
        }

        return new Date(fecha).toLocaleString("es-EC", {
            dateStyle: "short",
            timeStyle: "short"
        });

    }

    function fechaLocal(fecha) {

        const valor = new Date(fecha);

        return [
            valor.getFullYear(),
            String(valor.getMonth() + 1).padStart(2, "0"),
            String(valor.getDate()).padStart(2, "0")
        ].join("-");

    }

    function buscarAutomatizacion(id) {

        return estado.automatizaciones.find(
            regla => regla.id === id
        );

    }

    function nombreEvento(codigo) {

        return eventos[codigo]?.nombre || "Sin evento";

    }

    function nombreAccion(codigo) {

        return acciones[codigo]?.nombre || "Sin acción";

    }

    function crearBoton(texto, clase, callback) {

        const boton = crearElemento(
            "button",
            clase,
            texto
        );

        boton.type = "button";

        boton.addEventListener("click", callback);

        return boton;

    }

    function crearBadge(texto, clase) {

        return crearElemento(
            "span",
            `badge ${clase}`,
            texto
        );

    }

    function llenarSelect(
        select,
        opciones,
        valor = "",
        placeholder = ""
    ) {

        select.replaceChildren();

        if (placeholder) {

            select.add(
                new Option(placeholder, "")
            );

        }

        Object.entries(opciones).forEach(
            ([codigo, nombre]) => {

                select.add(
                    new Option(nombre, codigo)
                );

            }
        );

        if (valor) {
            select.value = valor;
        }

    }

    function crearCampo(etiqueta, control) {

        const campo = crearElemento("div", "campo");

        const label = crearElemento(
            "label",
            "",
            etiqueta
        );

        if (!control.id) {
            control.id = generarId();
        }

        label.htmlFor = control.id;

        campo.append(label, control);

        return campo;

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

        elemento.className =
            `mensaje-formulario ${tipo}`;

        elemento.textContent = mensaje;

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
            "Automatizaciones — Vista previa"
        );

        mostrarTexto(
            "descripcionEmpresa",
            "Demostración visual. No modifica información en PostgreSQL."
        );

        mostrarTexto(
            "modoModulo",
            "MODO DEMOSTRACIÓN"
        );

        mostrarTexto(
            "estadoMotor",
            "Modo demostración"
        );

        mostrarTexto(
            "detalleMotor",
            "El motor real de automatizaciones todavía no está conectado."
        );

        mostrarTexto(
            "estadoEjecucion",
            "No habilitada"
        );

    }

    /* =================================================
       INDICADORES
       ================================================= */

    function actualizarMetricas() {

        const total = estado.automatizaciones.length;

        const activas = estado.automatizaciones.filter(
            regla => regla.estado === "activa"
        ).length;

        const inactivas = total - activas;

        const exitosas = estado.historial.filter(
            registro => registro.resultado === "exitosa"
        ).length;

        const fallidas = estado.historial.filter(
            registro => registro.resultado === "fallida"
        ).length;

        const evaluadas = exitosas + fallidas;

        const porcentaje = evaluadas
            ? Math.round((exitosas / evaluadas) * 100)
            : 0;

        mostrarTexto("totalAutomatizaciones", total);

        mostrarTexto("totalActivas", activas);

        mostrarTexto("totalInactivas", inactivas);

        mostrarTexto("totalExitosas", exitosas);

        mostrarTexto("totalFallidas", fallidas);

        mostrarTexto(
            "porcentajeExito",
            `${porcentaje}%`
        );

        $("barraExito").style.width =
            `${porcentaje}%`;

        $("barraExito").setAttribute(
            "aria-valuenow",
            porcentaje
        );

        mostrarTexto(
            "detalleRendimiento",
            evaluadas
                ? `${exitosas} de ${evaluadas} simulaciones evaluadas fueron exitosas.`
                : "No existen simulaciones evaluadas."
        );

        mostrarTexto(
            "ultimaEjecucion",
            estado.historial.length
                ? formatearFecha(estado.historial[0].fecha)
                : "Sin registros"
        );

    }

    /* =================================================
       FILTROS
       ================================================= */

    function obtenerAutomatizacionesFiltradas() {

        const busqueda = $("filtroBusqueda")
            .value.trim().toLowerCase();

        const modulo = $("filtroModulo").value;

        const estadoFiltro = $("filtroEstado").value;

        const evento = $("filtroEvento").value;

        return estado.automatizaciones.filter(regla => {

            const texto = [
                regla.nombre,
                regla.descripcion,
                nombreEvento(regla.evento)
            ].join(" ").toLowerCase();

            return (

                (!busqueda || texto.includes(busqueda)) &&

                (!modulo || regla.modulo === modulo) &&

                (!estadoFiltro || regla.estado === estadoFiltro) &&

                (!evento || regla.evento === evento)

            );

        });

    }

    function limpiarFiltros() {

        [
            "filtroBusqueda",
            "filtroModulo",
            "filtroEstado",
            "filtroEvento"
        ].forEach(id => {

            $(id).value = "";

        });

        renderizarAutomatizaciones();

    }

    function obtenerHistorialFiltrado() {

        const busqueda = $("historialBusqueda")
            .value.trim().toLowerCase();

        const resultado = $("historialResultado").value;

        const desde = $("historialDesde").value;

        const hasta = $("historialHasta").value;

        return estado.historial.filter(registro => {

            const fecha = fechaLocal(registro.fecha);

            return (

                (!busqueda ||
                    registro.nombre.toLowerCase().includes(busqueda)) &&

                (!resultado ||
                    registro.resultado === resultado) &&

                (!desde || fecha >= desde) &&

                (!hasta || fecha <= hasta)

            );

        });

    }

    function limpiarHistorial() {

        [
            "historialBusqueda",
            "historialResultado",
            "historialDesde",
            "historialHasta"
        ].forEach(id => {

            $(id).value = "";

        });

        renderizarHistorial();

    }

    /* =================================================
       TABLA DE AUTOMATIZACIONES
       ================================================= */

    function renderizarAutomatizaciones() {

        const tabla = $("tablaAutomatizaciones");

        tabla.replaceChildren();

        const reglas = obtenerAutomatizacionesFiltradas();

        mostrarTexto(
            "contadorRegistros",
            `${reglas.length} registros`
        );

        if (!reglas.length) {

            const fila = document.createElement("tr");

            const celda = crearElemento(
                "td",
                "tabla-vacia",
                "No existen automatizaciones para mostrar."
            );

            celda.colSpan = 8;

            fila.appendChild(celda);

            tabla.appendChild(fila);

            return;

        }

        reglas.forEach(regla => {

            const fila = document.createElement("tr");

            const nombre = document.createElement("td");

            nombre.append(

                crearElemento(
                    "strong",
                    "tabla-nombre",
                    regla.nombre
                ),

                crearElemento(
                    "small",
                    "tabla-descripcion",
                    regla.descripcion || "Sin descripción"
                )

            );

            fila.appendChild(nombre);

            fila.appendChild(
                crearElemento(
                    "td",
                    "",
                    modulos[regla.modulo]
                )
            );

            fila.appendChild(
                crearElemento(
                    "td",
                    "",
                    nombreEvento(regla.evento)
                )
            );

            fila.appendChild(
                crearElemento(
                    "td",
                    "",
                    `${regla.acciones.length} acciones`
                )
            );

            const celdaEstado = document.createElement("td");

            celdaEstado.appendChild(
                crearBadge(
                    regla.estado === "activa"
                        ? "Activa"
                        : "Inactiva",
                    regla.estado
                )
            );

            fila.appendChild(celdaEstado);

            const ejecuciones = estado.historial.filter(
                registro => registro.automatizacionId === regla.id
            );

            fila.appendChild(
                crearElemento(
                    "td",
                    "",
                    String(ejecuciones.length)
                )
            );

            fila.appendChild(
                crearElemento(
                    "td",
                    "",
                    formatearFecha(ejecuciones[0]?.fecha)
                )
            );

            const celdaAcciones = document.createElement("td");

            const contenedor = crearElemento(
                "div",
                "acciones-tabla"
            );

            contenedor.append(

                crearBoton(
                    "Ver",
                    "btn-accion",
                    () => abrirDetalle(regla.id)
                ),

                crearBoton(
                    "Editar",
                    "btn-accion",
                    () => abrirFormulario(regla)
                ),

                crearBoton(
                    regla.estado === "activa"
                        ? "Inactivar"
                        : "Activar",

                    regla.estado === "activa"
                        ? "btn-accion desactivar"
                        : "btn-accion activar",

                    () => cambiarEstado(regla.id)
                ),

                crearBoton(
                    "Simular",
                    "btn-accion simular",
                    () => abrirSimulacion(regla.id)
                ),

                crearBoton(
                    "Duplicar",
                    "btn-accion",
                    () => duplicarAutomatizacion(regla.id)
                )

            );

            celdaAcciones.appendChild(contenedor);

            fila.appendChild(celdaAcciones);

            tabla.appendChild(fila);

        });

    }

    /* =================================================
       EVENTOS POR MÓDULO
       ================================================= */

    function cargarEventos(valor = "") {

        const modulo = $("automatizacionModulo").value;

        const disponibles = {};

        Object.entries(eventos).forEach(
            ([codigo, evento]) => {

                if (evento.modulo === modulo) {

                    disponibles[codigo] = evento.nombre;

                }

            }
        );

        llenarSelect(
            $("automatizacionEvento"),
            disponibles,
            valor,
            "Seleccionar evento"
        );

        actualizarTiempoEvento();

    }

    function actualizarTiempoEvento() {

        const evento = eventos[
            $("automatizacionEvento").value
        ];

        const requiereTiempo = Boolean(evento?.tiempo);

        $("campoTiempoEvento").hidden = !requiereTiempo;

        $("campoUnidadEvento").hidden = !requiereTiempo;

        $("tiempoEvento").disabled = !requiereTiempo;

        $("unidadEvento").disabled = !requiereTiempo;

        $("tiempoEvento").required = requiereTiempo;

        actualizarFlujo();

    }

    /* =================================================
       CONDICIONES DINÁMICAS
       ================================================= */

    function agregarCondicion(datos = {}) {

        const modulo = $("automatizacionModulo").value;

        if (!modulo) {

            mostrarMensaje(
                "Selecciona primero el módulo de la automatización."
            );

            return;

        }

        limpiarMensaje();

        const fila = crearElemento(
            "div",
            "condicion-item"
        );

        const campo = document.createElement("select");

        campo.className = "condicion-campo";

        campo.required = true;

        llenarSelect(
            campo,
            campos[modulo] || {},
            datos.campo || "",
            "Seleccionar campo"
        );

        const operador = document.createElement("select");

        operador.className = "condicion-operador";

        llenarSelect(
            operador,
            operadores,
            datos.operador || "igual"
        );

        const valor = document.createElement("input");

        valor.type = "text";

        valor.className = "condicion-valor";

        valor.maxLength = 200;

        valor.placeholder = "Valor de comparación";

        valor.value = datos.valor || "";

        const quitar = crearBoton(
            "×",
            "btn-quitar",
            () => {

                fila.remove();

                actualizarFlujo();

            }
        );

        quitar.setAttribute(
            "aria-label",
            "Quitar condición"
        );

        function actualizarValor() {

            const sinValor = [
                "vacio",
                "no_vacio"
            ].includes(operador.value);

            valor.disabled = sinValor;

            valor.required = !sinValor;

            if (sinValor) {
                valor.value = "";
            }

            actualizarFlujo();

        }

        campo.addEventListener(
            "change",
            actualizarFlujo
        );

        operador.addEventListener(
            "change",
            actualizarValor
        );

        valor.addEventListener(
            "input",
            actualizarFlujo
        );

        fila.append(

            crearCampo("Campo", campo),

            crearCampo("Operador", operador),

            crearCampo("Valor", valor),

            quitar

        );

        $("listaCondiciones").appendChild(fila);

        actualizarValor();

    }

    function obtenerCondiciones() {

        return Array.from(

            $("listaCondiciones").querySelectorAll(
                ".condicion-item"
            )

        ).map(fila => ({

            campo: fila.querySelector(
                ".condicion-campo"
            ).value,

            operador: fila.querySelector(
                ".condicion-operador"
            ).value,

            valor: fila.querySelector(
                ".condicion-valor"
            ).value.trim()

        }));

    }

    /* =================================================
       ACCIONES DINÁMICAS
       ================================================= */

    function accionesDisponibles() {

        const modulo = $("automatizacionModulo").value;

        const disponibles = {};

        Object.entries(acciones).forEach(
            ([codigo, accion]) => {

                if (
                    codigo === "asignar_asesor" &&
                    modulo !== "clientes"
                ) {
                    return;
                }

                disponibles[codigo] = accion.nombre;

            }
        );

        return disponibles;

    }

    function agregarAccion(datos = {}) {

        if (!$("automatizacionModulo").value) {

            mostrarMensaje(
                "Selecciona primero el módulo."
            );

            return;

        }

        limpiarMensaje();

        const fila = crearElemento(
            "div",
            "accion-item"
        );

        const encabezado = crearElemento(
            "div",
            "accion-header"
        );

        const titulo = crearElemento(
            "strong",
            "",
            "Acción automática"
        );

        const quitar = crearBoton(
            "×",
            "btn-quitar",
            () => {

                fila.remove();

                numerarAcciones();

                actualizarFlujo();

            }
        );

        quitar.setAttribute(
            "aria-label",
            "Quitar acción"
        );

        encabezado.append(titulo, quitar);

        const tipo = document.createElement("select");

        tipo.className = "accion-tipo";

        tipo.required = true;

        llenarSelect(
            tipo,
            accionesDisponibles(),
            datos.tipo || "",
            "Seleccionar acción"
        );

        const configuracion = crearElemento(
            "div",
            "accion-configuracion"
        );

        function configurarAccion(valor = "") {

            configuracion.replaceChildren();

            const definicion = acciones[tipo.value];

            if (!definicion) {

                actualizarFlujo();

                return;

            }

            let control;

            if (definicion.opciones) {

                control = document.createElement("select");

                llenarSelect(
                    control,
                    definicion.opciones,
                    valor,
                    "Seleccionar método"
                );

            } else {

                control = document.createElement("input");

                control.type = "text";

                control.maxLength = 500;

                control.placeholder = definicion.etiqueta;

                control.value = valor;

            }

            control.className = "accion-valor";

            control.required = true;

            control.addEventListener(
                "input",
                actualizarFlujo
            );

            control.addEventListener(
                "change",
                actualizarFlujo
            );

            configuracion.appendChild(
                crearCampo(
                    definicion.etiqueta,
                    control
                )
            );

            actualizarFlujo();

        }

        tipo.addEventListener("change", () => {

            configurarAccion();

        });

        fila.append(

            encabezado,

            crearCampo("Tipo de acción", tipo),

            configuracion

        );

        $("listaAcciones").appendChild(fila);

        configurarAccion(datos.valor || "");

        numerarAcciones();

    }

    function numerarAcciones() {

        $("listaAcciones").querySelectorAll(
            ".accion-header strong"
        ).forEach((titulo, indice) => {

            titulo.textContent =
                `Acción ${indice + 1}`;

        });

    }

    function obtenerAcciones() {

        return Array.from(

            $("listaAcciones").querySelectorAll(
                ".accion-item"
            )

        ).map(fila => ({

            tipo: fila.querySelector(
                ".accion-tipo"
            ).value,

            valor: fila.querySelector(
                ".accion-valor"
            )?.value.trim() || ""

        }));

    }

    /* =================================================
       CONSTRUCTOR VISUAL DEL FLUJO
       ================================================= */

    function crearNodo(tipo, etiqueta, titulo, detalle = "") {

        const nodo = crearElemento(
            "div",
            `flujo-nodo ${tipo}`
        );

        nodo.append(

            crearElemento("span", "", etiqueta),

            crearElemento("strong", "", titulo)

        );

        if (detalle) {

            nodo.appendChild(
                crearElemento("small", "", detalle)
            );

        }

        return nodo;

    }

    function agregarConector(contenedor) {

        contenedor.appendChild(
            crearElemento(
                "div",
                "flujo-conector",
                "↓"
            )
        );

    }

    function dibujarFlujo(contenedor, regla) {

        contenedor.replaceChildren();

        const evento = eventos[regla.evento];

        let detalleEvento = "";

        if (evento?.tiempo) {

            detalleEvento =
                `${regla.tiempo} ${unidades[regla.unidad] || ""}`;

        }

        contenedor.appendChild(

            crearNodo(
                "evento",
                "EVENTO",
                evento?.nombre || "Seleccionar evento",
                detalleEvento
            )

        );

        agregarConector(contenedor);

        const condiciones = regla.condiciones || [];

        const nodoCondiciones = crearNodo(

            "condicion",

            "CONDICIONES",

            condiciones.length
                ? regla.operadorCondiciones === "cualquiera"
                    ? "Cumplir al menos una condición"
                    : "Cumplir todas las condiciones"
                : "Sin condiciones adicionales"

        );

        condiciones.forEach(condicion => {

            const campo = campos[regla.modulo]?.[
                condicion.campo
            ] || "Seleccionar campo";

            const operador = operadores[
                condicion.operador
            ] || "";

            nodoCondiciones.appendChild(

                crearElemento(
                    "small",
                    "",
                    `${campo} ${operador} ${condicion.valor}`
                )

            );

        });

        contenedor.appendChild(nodoCondiciones);

        const lista = regla.acciones || [];

        if (!lista.length) {

            agregarConector(contenedor);

            contenedor.appendChild(

                crearNodo(
                    "accion",
                    "ACCIÓN",
                    "Agregar una acción"
                )

            );

            return;

        }

        lista.forEach((accion, indice) => {

            agregarConector(contenedor);

            const definicion = acciones[accion.tipo];

            const detalle =
                definicion?.opciones?.[accion.valor] ||
                accion.valor;

            contenedor.appendChild(

                crearNodo(
                    "accion",
                    `ACCIÓN ${indice + 1}`,
                    nombreAccion(accion.tipo),
                    detalle
                )

            );

        });

    }

    function actualizarFlujo() {

        const regla = {

            modulo: $("automatizacionModulo").value,

            evento: $("automatizacionEvento").value,

            tiempo: Number($("tiempoEvento").value),

            unidad: $("unidadEvento").value,

            operadorCondiciones:
                $("operadorCondiciones").value,

            condiciones: obtenerCondiciones(),

            acciones: obtenerAcciones()

        };

        dibujarFlujo(
            $("flujoAutomatizacion"),
            regla
        );

    }

    /* =================================================
       FORMULARIO
       ================================================= */

    function abrirFormulario(regla = null, plantilla = false) {

        $("formAutomatizacion").reset();

        limpiarMensaje();

        $("listaCondiciones").replaceChildren();

        $("listaAcciones").replaceChildren();

        $("automatizacionId").value = "";

        mostrarTexto(
            "tituloModal",
            "Nueva automatización"
        );

        if (regla) {

            $("automatizacionId").value =
                plantilla ? "" : regla.id || "";

            $("automatizacionNombre").value =
                regla.nombre || "";

            $("automatizacionModulo").value =
                regla.modulo || "";

            $("automatizacionDescripcion").value =
                regla.descripcion || "";

            $("automatizacionEstado").value =
                plantilla
                    ? "inactiva"
                    : regla.estado || "inactiva";

            $("tiempoEvento").value =
                regla.tiempo || 30;

            $("unidadEvento").value =
                regla.unidad || "minutos";

            $("operadorCondiciones").value =
                regla.operadorCondiciones || "todas";

            $("automatizacionPrioridad").value =
                regla.prioridad || "media";

            $("limiteEjecuciones").value =
                regla.limiteEjecuciones || 100;

            $("evitarDuplicados").checked =
                regla.evitarDuplicados ?? true;

            $("notificarErrores").checked =
                regla.notificarErrores ?? true;

            $("detenerSiFalla").checked =
                regla.detenerSiFalla ?? true;

            cargarEventos(regla.evento);

            (regla.condiciones || []).forEach(
                agregarCondicion
            );

            (regla.acciones || []).forEach(
                agregarAccion
            );

            mostrarTexto(
                "tituloModal",
                plantilla
                    ? "Configurar plantilla"
                    : "Editar automatización"
            );

        } else {

            cargarEventos();

        }

        actualizarFlujo();

        $("modalAutomatizacion").showModal();

        $("automatizacionNombre").focus();

    }

    function cerrarFormulario() {

        $("modalAutomatizacion").close();

    }

    function guardarAutomatizacion(evento) {

        evento.preventDefault();

        limpiarMensaje();

        const id = $("automatizacionId").value;

        const existente = buscarAutomatizacion(id);

        const fecha = new Date().toISOString();

        const regla = {

            id: id || generarId(),

            nombre: $("automatizacionNombre").value.trim(),

            modulo: $("automatizacionModulo").value,

            descripcion:
                $("automatizacionDescripcion").value.trim(),

            estado: $("automatizacionEstado").value,

            evento: $("automatizacionEvento").value,

            tiempo: Number($("tiempoEvento").value),

            unidad: $("unidadEvento").value,

            operadorCondiciones:
                $("operadorCondiciones").value,

            condiciones: obtenerCondiciones(),

            acciones: obtenerAcciones(),

            prioridad: $("automatizacionPrioridad").value,

            limiteEjecuciones:
                Number($("limiteEjecuciones").value),

            evitarDuplicados:
                $("evitarDuplicados").checked,

            notificarErrores:
                $("notificarErrores").checked,

            detenerSiFalla:
                $("detenerSiFalla").checked,

            fechaCreacion:
                existente?.fechaCreacion || fecha,

            fechaActualizacion: fecha

        };

        /* VALIDACIONES */

        if (!regla.nombre || regla.nombre.length > 150) {

            mostrarMensaje(
                "Ingresa un nombre válido para la automatización."
            );

            return;

        }

        if (!modulos[regla.modulo]) {

            mostrarMensaje(
                "Selecciona un módulo válido."
            );

            return;

        }

        if (
            !eventos[regla.evento] ||
            eventos[regla.evento].modulo !== regla.modulo
        ) {

            mostrarMensaje(
                "Selecciona un evento válido para el módulo."
            );

            return;

        }

        if (
            eventos[regla.evento].tiempo &&
            (
                !Number.isInteger(regla.tiempo) ||
                regla.tiempo < 1 ||
                regla.tiempo > 43200 ||
                !unidades[regla.unidad]
            )
        ) {

            mostrarMensaje(
                "Configura un tiempo de espera válido."
            );

            return;

        }

        if (
            !Number.isInteger(regla.limiteEjecuciones) ||
            regla.limiteEjecuciones < 1 ||
            regla.limiteEjecuciones > 10000
        ) {

            mostrarMensaje(
                "El límite diario debe estar entre 1 y 10000."
            );

            return;

        }

        const condicionInvalida = regla.condiciones.some(
            condicion => {

                const sinValor = [
                    "vacio",
                    "no_vacio"
                ].includes(condicion.operador);

                return (

                    !campos[regla.modulo]?.[condicion.campo] ||

                    !operadores[condicion.operador] ||

                    (!sinValor && !condicion.valor)

                );

            }
        );

        if (condicionInvalida) {

            mostrarMensaje(
                "Completa correctamente todas las condiciones."
            );

            return;

        }

        if (!regla.acciones.length) {

            mostrarMensaje(
                "Debes agregar al menos una acción automática."
            );

            return;

        }

        const disponibles = accionesDisponibles();

        const accionInvalida = regla.acciones.some(
            accion => {

                const definicion = acciones[accion.tipo];

                return (

                    !disponibles[accion.tipo] ||

                    !accion.valor ||

                    (
                        definicion?.opciones &&
                        !definicion.opciones[accion.valor]
                    )

                );

            }
        );

        if (accionInvalida) {

            mostrarMensaje(
                "Completa correctamente todas las acciones."
            );

            return;

        }

        const duplicada = estado.automatizaciones.some(
            item =>

                item.id !== regla.id &&

                item.nombre.toLowerCase() ===
                    regla.nombre.toLowerCase()

        );

        if (duplicada) {

            mostrarMensaje(
                "Ya existe una automatización con ese nombre."
            );

            return;

        }

        if (existente) {

            const indice = estado.automatizaciones.findIndex(
                item => item.id === regla.id
            );

            estado.automatizaciones[indice] = regla;

            registrarActividad(
                "Automatización actualizada",
                regla.nombre
            );

        } else {

            estado.automatizaciones.unshift(regla);

            registrarActividad(
                "Automatización creada",
                regla.nombre
            );

        }

        cerrarFormulario();

        actualizarTodo();

        mostrarToast(
            existente
                ? "Automatización actualizada correctamente."
                : "Automatización creada en modo demostración."
        );

    }

    /* =================================================
       ACTIVAR / INACTIVAR
       ================================================= */

    function cambiarEstado(id) {

        const regla = buscarAutomatizacion(id);

        if (!regla) return;

        regla.estado =
            regla.estado === "activa"
                ? "inactiva"
                : "activa";

        regla.fechaActualizacion =
            new Date().toISOString();

        registrarActividad(

            regla.estado === "activa"
                ? "Automatización activada"
                : "Automatización inactivada",

            regla.nombre

        );

        actualizarTodo();

        mostrarToast(
            `Regla ${regla.estado} en modo demostración.`
        );

    }

    /* =================================================
       DUPLICAR AUTOMATIZACIÓN
       ================================================= */

    function duplicarAutomatizacion(id) {

        const regla = buscarAutomatizacion(id);

        if (!regla) return;

        const copia = copiarDatos(regla);

        copia.id = "";

        copia.estado = "inactiva";

        const nombreBase =
            regla.nombre.slice(0, 125) + " — Copia";

        let nombre = nombreBase;

        let numero = 2;

        while (

            estado.automatizaciones.some(
                item => item.nombre.toLowerCase() ===
                    nombre.toLowerCase()
            )

        ) {

            nombre = `${nombreBase} ${numero}`;

            numero++;

        }

        copia.nombre = nombre;

        abrirFormulario(copia, true);

        mostrarTexto(
            "tituloModal",
            "Duplicar automatización"
        );

    }

    /* =================================================
       DETALLE DE AUTOMATIZACIÓN
       ================================================= */

    function crearDetalle(etiqueta, valor, completo = false) {

        const item = crearElemento(

            "div",

            completo
                ? "detalle-item detalle-completo"
                : "detalle-item"

        );

        item.append(

            crearElemento("span", "", etiqueta),

            crearElemento(
                "strong",
                "",
                String(valor ?? "Sin información")
            )

        );

        return item;

    }

    function abrirDetalle(id) {

        const regla = buscarAutomatizacion(id);

        if (!regla) return;

        estado.seleccionada = id;

        const contenedor = $("contenidoDetalle");

        contenedor.replaceChildren();

        contenedor.append(

            crearDetalle(
                "Nombre",
                regla.nombre,
                true
            ),

            crearDetalle(
                "Módulo",
                modulos[regla.modulo]
            ),

            crearDetalle(
                "Estado",
                regla.estado === "activa"
                    ? "Activa"
                    : "Inactiva"
            ),

            crearDetalle(
                "Evento",
                nombreEvento(regla.evento)
            ),

            crearDetalle(
                "Prioridad",
                prioridades[regla.prioridad]
            ),

            crearDetalle(
                "Condiciones",
                regla.condiciones.length
            ),

            crearDetalle(
                "Acciones",
                regla.acciones.length
            ),

            crearDetalle(
                "Límite diario",
                regla.limiteEjecuciones
            ),

            crearDetalle(
                "Evitar duplicados",
                regla.evitarDuplicados ? "Sí" : "No"
            ),

            crearDetalle(
                "Notificar errores",
                regla.notificarErrores ? "Sí" : "No"
            ),

            crearDetalle(
                "Detener si falla",
                regla.detenerSiFalla ? "Sí" : "No"
            ),

            crearDetalle(
                "Fecha de creación",
                formatearFecha(regla.fechaCreacion)
            ),

            crearDetalle(
                "Última actualización",
                formatearFecha(regla.fechaActualizacion)
            ),

            crearDetalle(
                "Descripción",
                regla.descripcion || "Sin descripción",
                true
            )

        );

        dibujarFlujo(
            $("flujoDetalle"),
            regla
        );

        $("modalDetalle").showModal();

    }

    /* =================================================
       SIMULACIÓN DE EJECUCIONES
       ================================================= */

    function abrirSimulacion(id) {

        const regla = buscarAutomatizacion(id);

        if (!regla) return;

        estado.simulacion = id;

        $("resultadoSimulado").value = "exitosa";

        $("resultadoSimulacion").hidden = true;

        $("btnEjecutarSimulacion").disabled = false;

        const contenedor = $("informacionSimulacion");

        contenedor.replaceChildren();

        contenedor.append(

            crearDetalle(
                "Automatización",
                regla.nombre,
                true
            ),

            crearDetalle(
                "Evento",
                nombreEvento(regla.evento)
            ),

            crearDetalle(
                "Estado de la regla",
                regla.estado
            ),

            crearDetalle(
                "Acciones configuradas",
                regla.acciones.length
            )

        );

        $("modalSimulacion").showModal();

    }

    function ejecutarSimulacion() {

        const regla = buscarAutomatizacion(
            estado.simulacion
        );

        if (!regla) return;

        const resultado = $("resultadoSimulado").value;

        if (!resultados[resultado]) return;

        $("btnEjecutarSimulacion").disabled = true;

        const pasos = [];

        pasos.push({

            nombre: nombreEvento(regla.evento),

            detalle: "Evento de prueba generado.",

            resultado: "exitosa"

        });

        if (resultado === "omitida") {

            pasos.push({

                nombre: "Evaluación de condiciones",

                detalle:
                    "Escenario de prueba: condiciones no cumplidas.",

                resultado: "omitida"

            });

        } else {

            pasos.push({

                nombre: "Evaluación de condiciones",

                detalle:
                    "Escenario de prueba: condiciones cumplidas.",

                resultado: "exitosa"

            });

            regla.acciones.forEach((accion, indice) => {

                let estadoPaso = "exitosa";

                let detalle =
                    "Acción simulada. No se modificaron datos.";

                if (
                    resultado === "fallida" &&
                    indice === 0
                ) {

                    estadoPaso = "fallida";

                    detalle = "Error de prueba generado.";

                } else if (

                    resultado === "fallida" &&
                    indice > 0 &&
                    regla.detenerSiFalla

                ) {

                    estadoPaso = "omitida";

                    detalle =
                        "Acción omitida por un error anterior.";

                }

                pasos.push({

                    nombre: nombreAccion(accion.tipo),

                    detalle,

                    resultado: estadoPaso

                });

            });

        }

        const mensajes = {

            exitosa:
                "Simulación completada correctamente.",

            fallida:
                "Simulación finalizada con un error de prueba.",

            omitida:
                "Simulación omitida por condiciones no cumplidas."

        };

        const registro = {

            id: generarId(),

            automatizacionId: regla.id,

            nombre: regla.nombre,

            evento: regla.evento,

            resultado,

            detalle: mensajes[resultado],

            fecha: new Date().toISOString(),

            simulada: true,

            pasos

        };

        estado.historial.unshift(registro);

        registrarActividad(
            "Simulación realizada",
            `${regla.nombre} — ${resultados[resultado]}`
        );

        const contenedor = $("resultadoSimulacion");

        contenedor.className =
            `resultado-simulacion ${resultado}`;

        contenedor.replaceChildren();

        contenedor.append(

            crearElemento(
                "h3",
                "",
                resultados[resultado]
            ),

            crearElemento(
                "p",
                "",
                mensajes[resultado]
            ),

            crearElemento(
                "p",
                "",
                "No se ejecutaron acciones reales."
            )

        );

        pasos.forEach(paso => {

            contenedor.appendChild(

                crearElemento(
                    "p",
                    "",
                    `${paso.nombre}: ${resultados[paso.resultado]}`
                )

            );

        });

        contenedor.hidden = false;

        actualizarTodo();

    }

    /* =================================================
       HISTORIAL DE EJECUCIONES
       ================================================= */

    function renderizarHistorial() {

        const tabla = $("tablaHistorial");

        tabla.replaceChildren();

        const registros = obtenerHistorialFiltrado();

        mostrarTexto(
            "contadorHistorial",
            `${registros.length} registros`
        );

        if (!registros.length) {

            const fila = document.createElement("tr");

            const celda = crearElemento(
                "td",
                "tabla-vacia",
                "No existen simulaciones registradas."
            );

            celda.colSpan = 6;

            fila.appendChild(celda);

            tabla.appendChild(fila);

            return;

        }

        registros.forEach(registro => {

            const fila = document.createElement("tr");

            fila.append(

                crearElemento(
                    "td",
                    "",
                    formatearFecha(registro.fecha)
                ),

                crearElemento(
                    "td",
                    "",
                    registro.nombre
                ),

                crearElemento(
                    "td",
                    "",
                    nombreEvento(registro.evento)
                )

            );

            const resultado = document.createElement("td");

            resultado.appendChild(

                crearBadge(
                    resultados[registro.resultado],
                    registro.resultado
                )

            );

            fila.appendChild(resultado);

            fila.appendChild(

                crearElemento(
                    "td",
                    "",
                    registro.detalle
                )

            );

            const gestion = document.createElement("td");

            gestion.appendChild(

                crearBoton(
                    "Ver detalle",
                    "btn-accion",
                    () => abrirHistorial(registro.id)
                )

            );

            fila.appendChild(gestion);

            tabla.appendChild(fila);

        });

    }

    function abrirHistorial(id) {

        const registro = estado.historial.find(
            item => item.id === id
        );

        if (!registro) return;

        const contenedor = $("contenidoHistorial");

        contenedor.replaceChildren();

        contenedor.append(

            crearDetalle(
                "Automatización",
                registro.nombre,
                true
            ),

            crearDetalle(
                "Evento",
                nombreEvento(registro.evento)
            ),

            crearDetalle(
                "Resultado",
                resultados[registro.resultado]
            ),

            crearDetalle(
                "Fecha",
                formatearFecha(registro.fecha)
            ),

            crearDetalle(
                "Tipo de ejecución",
                "Simulación"
            ),

            crearDetalle(
                "Detalle",
                registro.detalle,
                true
            )

        );

        const pasos = $("pasosHistorial");

        pasos.replaceChildren();

        registro.pasos.forEach((paso, indice) => {

            const item = crearElemento(
                "div",
                `historial-item ${paso.resultado}`
            );

            item.append(

                crearElemento(
                    "h4",
                    "",
                    `${indice + 1}. ${paso.nombre}`
                ),

                crearElemento(
                    "p",
                    "",
                    paso.detalle
                ),

                crearBadge(
                    resultados[paso.resultado],
                    paso.resultado
                )

            );

            pasos.appendChild(item);

        });

        $("modalHistorial").showModal();

    }

    /* =================================================
       ACTIVIDAD RECIENTE
       ================================================= */

    function registrarActividad(titulo, detalle) {

        estado.actividad.unshift({

            titulo,

            detalle,

            fecha: new Date().toISOString()

        });

        estado.actividad = estado.actividad.slice(0, 50);

    }

    function renderizarActividad() {

        const contenedor = $("actividadReciente");

        contenedor.replaceChildren();

        if (!estado.actividad.length) {

            const vacio = crearElemento(
                "div",
                "estado-vacio"
            );

            vacio.append(

                crearElemento(
                    "h4",
                    "",
                    "Sin actividad reciente"
                ),

                crearElemento(
                    "p",
                    "",
                    "Los movimientos aparecerán aquí."
                )

            );

            contenedor.appendChild(vacio);

            return;

        }

        estado.actividad.slice(0, 5).forEach(registro => {

            const item = crearElemento(
                "div",
                "actividad-item"
            );

            const informacion = document.createElement("div");

            informacion.append(

                crearElemento(
                    "h4",
                    "",
                    registro.titulo
                ),

                crearElemento(
                    "p",
                    "",
                    registro.detalle
                )

            );

            item.append(

                informacion,

                crearElemento(
                    "small",
                    "",
                    formatearFecha(registro.fecha)
                )

            );

            contenedor.appendChild(item);

        });

    }

    /* =================================================
       NAVEGACIÓN INTERNA
       ================================================= */

    function cambiarVista(vista) {

        $("vistaReglas").hidden =
            vista !== "reglas";

        $("vistaHistorial").hidden =
            vista !== "historial";

        document.querySelectorAll(
            "[data-tab]"
        ).forEach(boton => {

            const activo = boton.dataset.tab === vista;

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
       ACTUALIZACIÓN GENERAL
       ================================================= */

    function actualizarTodo() {

        actualizarMetricas();

        renderizarAutomatizaciones();

        renderizarHistorial();

        renderizarActividad();

    }

    /* =================================================
       EVENTOS DEL FORMULARIO
       ================================================= */

    $("btnNuevaAutomatizacion").addEventListener(

        "click",

        () => abrirFormulario()

    );

    $("btnCerrarModal").addEventListener(
        "click",
        cerrarFormulario
    );

    $("btnCancelarAutomatizacion").addEventListener(
        "click",
        cerrarFormulario
    );

    $("formAutomatizacion").addEventListener(
        "submit",
        guardarAutomatizacion
    );

    $("automatizacionModulo").addEventListener(
        "change",
        () => {

            $("listaCondiciones").replaceChildren();

            $("listaAcciones").replaceChildren();

            cargarEventos();

            limpiarMensaje();

            actualizarFlujo();

        }
    );

    $("automatizacionEvento").addEventListener(
        "change",
        actualizarTiempoEvento
    );

    $("tiempoEvento").addEventListener(
        "input",
        actualizarFlujo
    );

    $("unidadEvento").addEventListener(
        "change",
        actualizarFlujo
    );

    $("operadorCondiciones").addEventListener(
        "change",
        actualizarFlujo
    );

    $("btnAgregarCondicion").addEventListener(
        "click",
        () => agregarCondicion()
    );

    $("btnAgregarAccion").addEventListener(
        "click",
        () => agregarAccion()
    );

    /* =================================================
       EVENTOS DE PLANTILLAS
       ================================================= */

    document.querySelectorAll(
        "[data-plantilla]"
    ).forEach(boton => {

        boton.addEventListener("click", () => {

            const plantilla = plantillas[
                boton.dataset.plantilla
            ];

            if (!plantilla) return;

            abrirFormulario(
                copiarDatos(plantilla),
                true
            );

        });

    });

    /* =================================================
       EVENTOS DE NAVEGACIÓN
       ================================================= */

    document.querySelectorAll(
        "[data-tab]"
    ).forEach(boton => {

        boton.addEventListener("click", () => {

            cambiarVista(boton.dataset.tab);

        });

    });

    /* =================================================
       EVENTOS DE FILTROS
       ================================================= */

    $("filtroBusqueda").addEventListener(
        "input",
        renderizarAutomatizaciones
    );

    [
        "filtroModulo",
        "filtroEstado",
        "filtroEvento"
    ].forEach(id => {

        $(id).addEventListener(
            "change",
            renderizarAutomatizaciones
        );

    });

    $("btnLimpiarFiltros").addEventListener(
        "click",
        limpiarFiltros
    );

    $("historialBusqueda").addEventListener(
        "input",
        renderizarHistorial
    );

    [
        "historialResultado",
        "historialDesde",
        "historialHasta"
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

    /* =================================================
       EVENTOS DEL MODAL DETALLE
       ================================================= */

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

            const regla = buscarAutomatizacion(
                estado.seleccionada
            );

            $("modalDetalle").close();

            if (regla) {
                abrirFormulario(regla);
            }

        }
    );

    $("btnSimularDetalle").addEventListener(
        "click",
        () => {

            const id = estado.seleccionada;

            $("modalDetalle").close();

            abrirSimulacion(id);

        }
    );

    /* =================================================
       EVENTOS DE SIMULACIÓN
       ================================================= */

    $("btnCerrarSimulacion").addEventListener(
        "click",
        () => $("modalSimulacion").close()
    );

    $("btnCancelarSimulacion").addEventListener(
        "click",
        () => $("modalSimulacion").close()
    );

    $("btnEjecutarSimulacion").addEventListener(
        "click",
        ejecutarSimulacion
    );

    /* =================================================
       EVENTOS DEL HISTORIAL
       ================================================= */

    $("btnCerrarHistorial").addEventListener(
        "click",
        () => $("modalHistorial").close()
    );

    $("btnCerrarHistorialFooter").addEventListener(
        "click",
        () => $("modalHistorial").close()
    );

    /* =================================================
       INICIALIZACIÓN
       ================================================= */

    configurarEntorno();

    cargarEventos();

    cambiarVista("reglas");

    actualizarTodo();

    /* =================================================
       INTERFAZ DEL MÓDULO
       ================================================= */

    window.ModuloAutomatizaciones = {

        vistaPrevia: true,

        actualizar: actualizarTodo

    };

    console.info(
        "CRM MUNDIEMPRESARIAL: Automatizaciones inicializado en modo demostración."
    );

});