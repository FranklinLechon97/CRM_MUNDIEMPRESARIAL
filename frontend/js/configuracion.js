"use strict";

document.addEventListener("DOMContentLoaded", () => {

    // =================================================
    // CRM MUNDIEMPRESARIAL
    // MÓDULO CONFIGURACIÓN
    // =================================================

    const $ = id => document.getElementById(id);

    const empresas = {
        mundicredit: "MundiCredit",
        mundisalud: "MundiSalud",
        mundicars: "MundiCars",
        mundilegal: "MundiLegal"
    };

    const nombresCatalogos = {
        origen_cliente: "Origen de cliente",
        tipo_seguimiento: "Tipo de seguimiento",
        categoria_cliente: "Categoría de cliente"
    };

    const nombresIntegraciones = {
        whatsapp: "WhatsApp Business",
        messenger: "Facebook Messenger",
        instagram: "Instagram",
        correo: "Correo electrónico",
        calendario: "Google Calendar",
        api: "API y Webhooks"
    };

    const estado = {
        vistaPrevia: true,
        empresa: null,
        seccion: "general",
        catalogos: [],
        integraciones: {},
        respaldos: [],
        actividad: [],
        logo: null,
        configuracionGuardada: null,
        confirmacion: null
    };

    const camposConfiguracion = Array.from(
        document.querySelectorAll("[data-config]")
    );

    // =================================================
    // FUNCIONES GENERALES
    // =================================================

    function texto(id, valor) {
        const elemento = $(id);

        if (elemento) {
            elemento.textContent = valor;
        }
    }

    function crearElemento(etiqueta, clase, contenido) {

        const elemento = document.createElement(etiqueta);

        if (clase) {
            elemento.className = clase;
        }

        if (contenido !== undefined) {
            elemento.textContent = contenido;
        }

        return elemento;
    }

    function fechaActual() {

        return new Date().toLocaleString("es-EC", {
            timeZone: "America/Guayaquil",
            dateStyle: "short",
            timeStyle: "short"
        });
    }

    function generarId() {
        return crypto.randomUUID();
    }

    function copiarDatos(datos) {
        return JSON.parse(JSON.stringify(datos));
    }

    function normalizar(valor) {

        return String(valor ?? "")
            .trim()
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "");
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
        }, 4500);
    }

    function mostrarMensaje(id, mensaje, tipo = "error") {

        const elemento = $(id);

        elemento.textContent = mensaje;

        elemento.classList.remove(
            "error",
            "exito",
            "advertencia"
        );

        elemento.classList.add(tipo);

        elemento.hidden = false;
    }

    function ocultarMensaje(id) {

        const elemento = $(id);

        elemento.hidden = true;
        elemento.textContent = "";
    }

    function registrarActividad(titulo, descripcion) {

        estado.actividad.unshift({
            titulo,
            descripcion,
            fecha: fechaActual()
        });

        estado.actividad = estado.actividad.slice(0, 50);

        renderizarActividad();
    }

    function abrirModal(id) {

        const modal = $(id);

        if (!modal.open) {
            modal.showModal();
        }
    }

    function cerrarModal(id) {

        const modal = $(id);

        if (modal.open) {
            modal.close();
        }
    }

    // =================================================
    // CONTEXTO MULTIEMPRESA
    // =================================================

    function cargarContexto() {

        const parametros = new URLSearchParams(
            window.location.search
        );

        const codigo = parametros.get("empresa");

        if (codigo === "general") {

            estado.empresa = "general";

            texto(
                "nombreEmpresa",
                "Configuración corporativa — Vista previa"
            );

            texto(
                "descripcionEmpresa",
                "Preferencias generales del CRM MUNDIEMPRESARIAL."
            );

        } else if (
            codigo &&
            Object.hasOwn(empresas, codigo)
        ) {

            estado.empresa = codigo;

            texto(
                "nombreEmpresa",
                `${empresas[codigo]} — Vista previa`
            );

            texto(
                "descripcionEmpresa",
                "Preferencias individuales del entorno empresarial."
            );

            $("nombreComercial").value = empresas[codigo];

        } else {

            estado.empresa = null;

            texto(
                "nombreEmpresa",
                "Configuración — Vista previa"
            );

            texto(
                "descripcionEmpresa",
                "Demostración sin empresa seleccionada."
            );
        }

        texto("modoModulo", "MODO DEMOSTRACIÓN");

        texto("totalEmpresas", "—");
        texto("totalIntegraciones", "—");

        aplicarAlcance();
    }

    // =================================================
    // ALCANCE DE LAS SECCIONES
    // =================================================

    function seccionDisponible(seccion) {

        // Vista directa: permite revisar todo el diseño.
        if (estado.empresa === null) {
            return true;
        }

        const corporativas = [
            "seguridad",
            "respaldos",
            "sistema"
        ];

        const empresariales = [
            "comercial",
            "integraciones"
        ];

        if (estado.empresa === "general") {
            return !empresariales.includes(seccion);
        }

        return !corporativas.includes(seccion);
    }

    function aplicarAlcance() {

        document.querySelectorAll(".config-nav-btn")
            .forEach(boton => {

                const disponible = seccionDisponible(
                    boton.dataset.seccion
                );

                boton.disabled = !disponible;

                boton.title = disponible
                    ? ""
                    : "Selecciona el entorno correspondiente.";
            });

        const disponibles = Array.from(
            document.querySelectorAll(".config-nav-btn")
        ).filter(boton => !boton.disabled);

        texto("totalSecciones", disponibles.length);
    }

    // =================================================
    // NAVEGACIÓN INTERNA
    // =================================================

    function cambiarSeccion(seccion) {

        if (!seccionDisponible(seccion)) {

            notificar(
                "Esta sección no corresponde al entorno seleccionado.",
                "advertencia"
            );

            return;
        }

        const panel = Array.from(
            document.querySelectorAll("[data-panel]")
        ).find(elemento => {

            return elemento.dataset.panel === seccion;
        });

        if (!panel) {
            return;
        }

        estado.seccion = seccion;

        document.querySelectorAll("[data-panel]")
            .forEach(elemento => {

                elemento.hidden =
                    elemento.dataset.panel !== seccion;
            });

        document.querySelectorAll(".config-nav-btn")
            .forEach(boton => {

                const activo =
                    boton.dataset.seccion === seccion;

                boton.classList.toggle("active", activo);

                boton.setAttribute(
                    "aria-pressed",
                    String(activo)
                );
            });

        ocultarMensaje("mensajeConfiguracion");
    }

    // =================================================
    // CAPTURA DE CONFIGURACIÓN
    // =================================================

    function obtenerConfiguracion() {

        const valores = {};

        camposConfiguracion.forEach(campo => {

            valores[campo.id] =
                campo.type === "checkbox"
                    ? campo.checked
                    : campo.value;
        });

        return {
            valores,
            catalogos: copiarDatos(estado.catalogos),
            integraciones: copiarDatos(estado.integraciones),
            logo: estado.logo
        };
    }

    function aplicarConfiguracion(configuracion) {

        camposConfiguracion.forEach(campo => {

            if (
                !Object.hasOwn(
                    configuracion.valores,
                    campo.id
                )
            ) {
                return;
            }

            const valor =
                configuracion.valores[campo.id];

            if (campo.type === "checkbox") {
                campo.checked = Boolean(valor);
            } else {
                campo.value = valor;
            }

            campo.classList.remove("invalido");
        });

        estado.catalogos = copiarDatos(
            configuracion.catalogos
        );

        estado.integraciones = copiarDatos(
            configuracion.integraciones
        );

        estado.logo = configuracion.logo;

        $("archivoLogo").value = "";

        actualizarPersonalizacion();
        renderizarLogo();
        renderizarCatalogos();
        renderizarIntegraciones();
    }

    // =================================================
    // CAMBIOS PENDIENTES
    // =================================================

    function contarCambios() {

        if (!estado.configuracionGuardada) {
            return 0;
        }

        const actual = obtenerConfiguracion();

        const guardada =
            estado.configuracionGuardada;

        let cambios = 0;

        Object.keys(actual.valores)
            .forEach(clave => {

                if (
                    actual.valores[clave] !==
                    guardada.valores[clave]
                ) {
                    cambios++;
                }
            });

        if (actual.logo !== guardada.logo) {
            cambios++;
        }

        if (
            JSON.stringify(actual.catalogos) !==
            JSON.stringify(guardada.catalogos)
        ) {
            cambios++;
        }

        if (
            JSON.stringify(actual.integraciones) !==
            JSON.stringify(guardada.integraciones)
        ) {
            cambios++;
        }

        return cambios;
    }

    function actualizarCambios(guardado = false) {

        const cambios = contarCambios();

        const contenedor =
            document.querySelector(".estado-cambios");

        texto("totalCambios", cambios);

        contenedor.classList.toggle(
            "pendiente",
            cambios > 0
        );

        contenedor.classList.toggle(
            "guardado",
            guardado && cambios === 0
        );

        $("btnGuardarConfiguracion").disabled =
            cambios === 0;

        $("btnGuardarInferior").disabled =
            cambios === 0;

        $("btnRestablecer").disabled =
            cambios === 0;

        if (cambios > 0) {

            texto(
                "estadoCambios",
                `${cambios} cambios pendientes`
            );

            texto(
                "detalleCambios",
                "Guarda o restablece las preferencias temporales."
            );

        } else if (guardado) {

            texto(
                "estadoCambios",
                "Vista previa guardada"
            );

            texto(
                "detalleCambios",
                "Cambios conservados únicamente en esta pantalla."
            );

        } else {

            texto(
                "estadoCambios",
                "Sin cambios pendientes"
            );

            texto(
                "detalleCambios",
                "Las preferencias no modifican el servidor."
            );
        }
    }

    // =================================================
    // VALIDACIÓN DE CONFIGURACIÓN
    // =================================================

    function validarConfiguracion() {

        camposConfiguracion.forEach(campo => {
            campo.classList.remove("invalido");
        });

        for (const campo of camposConfiguracion) {

            if (
                !seccionDisponible(
                    campo.dataset.config
                )
            ) {
                continue;
            }

            const obligatorio = [
                "nombreSistema",
                "longitudPassword",
                "duracionSesion",
                "intentosLogin",
                "ventanaLogin",
                "diasSinGestion",
                "retencionRespaldo",
                "horaRespaldo"
            ].includes(campo.id);

            if (
                !campo.checkValidity() ||
                (
                    obligatorio &&
                    !String(campo.value).trim()
                )
            ) {

                cambiarSeccion(
                    campo.dataset.config
                );

                campo.classList.add("invalido");

                campo.focus();

                mostrarMensaje(
                    "mensajeConfiguracion",
                    "Revisa el campo señalado antes de guardar."
                );

                notificar(
                    "Existen campos incorrectos.",
                    "error"
                );

                return false;
            }
        }

        return true;
    }

    // =================================================
    // GUARDAR CONFIGURACIÓN TEMPORAL
    // =================================================

    function guardarConfiguracion() {

        ocultarMensaje("mensajeConfiguracion");

        if (!validarConfiguracion()) {
            return;
        }

        const cambios = contarCambios();

        if (cambios === 0) {
            return;
        }

        estado.configuracionGuardada =
            obtenerConfiguracion();

        registrarActividad(
            "Vista previa guardada",
            `${cambios} modificaciones temporales.`
        );

        actualizarCambios(true);

        mostrarMensaje(
            "mensajeConfiguracion",
            "Vista previa guardada. No se modificó PostgreSQL.",
            "exito"
        );

        notificar(
            "Configuración temporal guardada correctamente."
        );
    }

    // =================================================
    // CONFIRMACIONES
    // =================================================

    function confirmar(titulo, mensaje, accion) {

        texto("tituloConfirmacion", titulo);
        texto("textoConfirmacion", mensaje);

        estado.confirmacion = accion;

        abrirModal("modalConfirmacion");
    }

    function cancelarConfirmacion() {

        estado.confirmacion = null;

        cerrarModal("modalConfirmacion");
    }

    function restablecerConfiguracion() {

        confirmar(
            "Restablecer cambios",
            "Se descartarán las modificaciones pendientes de esta vista previa.",
            () => {

                aplicarConfiguracion(
                    estado.configuracionGuardada
                );

                ocultarMensaje(
                    "mensajeConfiguracion"
                );

                actualizarCambios();

                notificar(
                    "Cambios pendientes descartados."
                );
            }
        );
    }

    // =================================================
    // PERSONALIZACIÓN DE COLORES
    // =================================================

    function colorTexto(hexadecimal) {

        const hex = hexadecimal.replace("#", "");

        const r = parseInt(hex.slice(0, 2), 16);
        const g = parseInt(hex.slice(2, 4), 16);
        const b = parseInt(hex.slice(4, 6), 16);

        const luminosidad =
            (r * 299 + g * 587 + b * 114) / 1000;

        return luminosidad >= 150
            ? "#0f172a"
            : "#ffffff";
    }

    function actualizarPersonalizacion() {

        const primario = $("colorPrimario").value;
        const secundario = $("colorSecundario").value;
        const acento = $("colorAcento").value;

        texto(
            "valorColorPrimario",
            primario.toUpperCase()
        );

        texto(
            "valorColorSecundario",
            secundario.toUpperCase()
        );

        texto(
            "valorColorAcento",
            acento.toUpperCase()
        );

        const preview = $("temaPreview");

        preview.style.setProperty(
            "--preview-primary",
            primario
        );

        preview.style.setProperty(
            "--preview-secondary",
            secundario
        );

        preview.style.setProperty(
            "--preview-accent",
            acento
        );

        $("previewSidebar").style.color =
            colorTexto(secundario);

        $("previewBoton").style.color =
            colorTexto(primario);

        $("previewEstado").style.color =
            colorTexto(acento);

        const tema = $("temaInterfaz").value;

        const oscuro =
            tema === "oscuro" ||
            (
                tema === "sistema" &&
                window.matchMedia(
                    "(prefers-color-scheme: dark)"
                ).matches
            );

        preview.classList.toggle(
            "oscuro",
            oscuro
        );

        preview.classList.remove(
            "compacta",
            "amplia"
        );

        const densidad =
            $("densidadInterfaz").value;

        if (densidad !== "normal") {
            preview.classList.add(densidad);
        }
    }

    // =================================================
    // LOGOTIPO EMPRESARIAL
    // =================================================

    let versionCargaLogo = 0;

    function renderizarLogo() {

        const imagen = $("imagenLogo");

        if (estado.logo) {

            imagen.src = estado.logo;

            imagen.hidden = false;

            $("logoIniciales").hidden = true;

        } else {

            imagen.removeAttribute("src");

            imagen.hidden = true;

            $("logoIniciales").hidden = false;
        }

        $("btnQuitarLogo").disabled =
            !estado.logo;
    }

    async function cargarLogo() {

        const version = ++versionCargaLogo;

        const archivo =
            $("archivoLogo").files[0];

        if (!archivo) {
            return;
        }

        const tiposPermitidos = [
            "image/png",
            "image/jpeg",
            "image/webp"
        ];

        if (
            !tiposPermitidos.includes(
                archivo.type
            )
        ) {

            notificar(
                "Selecciona una imagen PNG, JPG o WebP.",
                "error"
            );

            $("archivoLogo").value = "";

            return;
        }

        if (archivo.size > 2 * 1024 * 1024) {

            notificar(
                "La imagen no puede superar los 2 MB.",
                "error"
            );

            $("archivoLogo").value = "";

            return;
        }

        try {

            const bitmap =
                await createImageBitmap(archivo);

            const escala = Math.min(
                1,
                512 / Math.max(
                    bitmap.width,
                    bitmap.height
                )
            );

            const canvas =
                document.createElement("canvas");

            canvas.width = Math.max(
                1,
                Math.round(bitmap.width * escala)
            );

            canvas.height = Math.max(
                1,
                Math.round(bitmap.height * escala)
            );

            const contexto =
                canvas.getContext("2d");

            contexto.drawImage(
                bitmap,
                0,
                0,
                canvas.width,
                canvas.height
            );

            bitmap.close();

            if (version !== versionCargaLogo) {
                return;
            }

            estado.logo =
                canvas.toDataURL("image/png");

            renderizarLogo();
            actualizarCambios();

            notificar(
                "Logotipo cargado en la vista previa."
            );

        } catch (error) {

            notificar(
                "No se pudo procesar la imagen.",
                "error"
            );

        } finally {

            if (version === versionCargaLogo) {
                $("archivoLogo").value = "";
            }
        }
    }

    function quitarLogo() {

        versionCargaLogo++;

        estado.logo = null;

        $("archivoLogo").value = "";

        renderizarLogo();
        actualizarCambios();

        notificar(
            "Logotipo retirado de la vista previa."
        );
    }

    // =================================================
    // CATÁLOGOS COMERCIALES
    // =================================================

    function abrirCatalogo(id = null) {

        if (!seccionDisponible("comercial")) {
            return;
        }

        $("formCatalogo").reset();

        ocultarMensaje("mensajeCatalogo");

        $("catalogoId").value = "";

        texto(
            "tituloModalCatalogo",
            "Nuevo elemento"
        );

        if (id) {

            const catalogo =
                estado.catalogos.find(
                    elemento => elemento.id === id
                );

            if (!catalogo) {
                return;
            }

            texto(
                "tituloModalCatalogo",
                "Editar elemento"
            );

            $("catalogoId").value =
                catalogo.id;

            $("catalogoTipo").value =
                catalogo.tipo;

            $("catalogoNombre").value =
                catalogo.nombre;

            $("catalogoDescripcion").value =
                catalogo.descripcion;

            $("catalogoEstado").value =
                catalogo.estado;
        }

        abrirModal("modalCatalogo");
    }

    function guardarCatalogo(evento) {

        evento.preventDefault();

        if (!seccionDisponible("comercial")) {
            return;
        }

        ocultarMensaje("mensajeCatalogo");

        const id = $("catalogoId").value;

        const tipo = $("catalogoTipo").value;

        const nombre =
            $("catalogoNombre").value.trim();

        const descripcion =
            $("catalogoDescripcion").value.trim();

        const estadoCatalogo =
            $("catalogoEstado").value;

        if (
            !nombre ||
            !Object.hasOwn(nombresCatalogos, tipo)
        ) {

            mostrarMensaje(
                "mensajeCatalogo",
                "Completa los campos obligatorios."
            );

            return;
        }

        if (
            !["activo", "inactivo"].includes(
                estadoCatalogo
            )
        ) {
            return;
        }

        const duplicado = estado.catalogos.some(
            catalogo => {

                return (
                    catalogo.id !== id &&
                    catalogo.tipo === tipo &&
                    normalizar(catalogo.nombre) ===
                    normalizar(nombre)
                );
            }
        );

        if (duplicado) {

            mostrarMensaje(
                "mensajeCatalogo",
                "Ya existe un elemento con ese nombre."
            );

            return;
        }

        const datos = {
            id: id || generarId(),
            tipo,
            nombre,
            descripcion,
            estado: estadoCatalogo
        };

        if (id) {

            const indice =
                estado.catalogos.findIndex(
                    catalogo => catalogo.id === id
                );

            if (indice === -1) {
                return;
            }

            estado.catalogos[indice] = datos;

        } else {

            estado.catalogos.push(datos);
        }

        cerrarModal("modalCatalogo");

        renderizarCatalogos();
        actualizarCambios();

        notificar(
            id
                ? "Elemento actualizado en la vista previa."
                : "Elemento creado en la vista previa."
        );
    }

    function cambiarEstadoCatalogo(id) {

        if (!seccionDisponible("comercial")) {
            return;
        }

        const catalogo =
            estado.catalogos.find(
                elemento => elemento.id === id
            );

        if (!catalogo) {
            return;
        }

        const nuevoEstado =
            catalogo.estado === "activo"
                ? "inactivo"
                : "activo";

        confirmar(
            "Cambiar estado",
            `¿Deseas cambiar el estado de "${catalogo.nombre}" a ${nuevoEstado}?`,
            () => {

                catalogo.estado = nuevoEstado;

                renderizarCatalogos();
                actualizarCambios();

                notificar(
                    "Estado temporal actualizado."
                );
            }
        );
    }

    function crearCelda(fila, contenido) {

        const celda = document.createElement("td");

        if (contenido instanceof Node) {

            celda.appendChild(contenido);

        } else {

            celda.textContent = contenido;
        }

        fila.appendChild(celda);

        return celda;
    }

    function filaVacia(tabla, columnas, mensaje) {

        const fila =
            document.createElement("tr");

        const celda =
            crearElemento(
                "td",
                "tabla-vacia",
                mensaje
            );

        celda.colSpan = columnas;

        fila.appendChild(celda);

        tabla.appendChild(fila);
    }

    function renderizarCatalogos() {

        const tabla = $("tablaCatalogos");

        tabla.replaceChildren();

        const tipo = $("filtroCatalogo").value;

        const busqueda = normalizar(
            $("buscarCatalogo").value
        );

        const registros =
            estado.catalogos.filter(catalogo => {

                const coincideTipo =
                    !tipo ||
                    catalogo.tipo === tipo;

                const contenido = normalizar(
                    `${catalogo.nombre} ${catalogo.descripcion}`
                );

                return (
                    coincideTipo &&
                    contenido.includes(busqueda)
                );
            });

        texto(
            "contadorCatalogos",
            `${registros.length} elementos`
        );

        if (registros.length === 0) {

            filaVacia(
                tabla,
                5,
                "No existen elementos para mostrar."
            );

            return;
        }

        registros.forEach(catalogo => {

            const fila =
                document.createElement("tr");

            crearCelda(
                fila,
                crearElemento(
                    "strong",
                    "tabla-nombre",
                    catalogo.nombre
                )
            );

            crearCelda(
                fila,
                nombresCatalogos[catalogo.tipo]
            );

            crearCelda(
                fila,
                catalogo.descripcion || "—"
            );

            crearCelda(
                fila,
                crearElemento(
                    "span",
                    `badge ${catalogo.estado}`,
                    catalogo.estado === "activo"
                        ? "Activo"
                        : "Inactivo"
                )
            );

            const acciones =
                crearElemento(
                    "div",
                    "acciones-tabla"
                );

            const editar =
                crearElemento(
                    "button",
                    "btn-accion",
                    "Editar"
                );

            editar.type = "button";

            editar.addEventListener(
                "click",
                () => abrirCatalogo(catalogo.id)
            );

            const activo =
                catalogo.estado === "activo";

            const cambiar =
                crearElemento(
                    "button",
                    `btn-accion ${activo ? "desactivar" : "activar"}`,
                    activo
                        ? "Inactivar"
                        : "Activar"
                );

            cambiar.type = "button";

            cambiar.addEventListener(
                "click",
                () => cambiarEstadoCatalogo(
                    catalogo.id
                )
            );

            acciones.append(editar, cambiar);

            crearCelda(fila, acciones);

            tabla.appendChild(fila);
        });
    }

    // =================================================
    // INTEGRACIONES EXTERNAS
    // =================================================

    function abrirIntegracion(tipo) {

        if (!seccionDisponible("integraciones")) {
            return;
        }

        if (
            !Object.hasOwn(
                nombresIntegraciones,
                tipo
            )
        ) {
            return;
        }

        $("formIntegracion").reset();

        ocultarMensaje("mensajeIntegracion");

        $("integracionTipo").value = tipo;

        texto(
            "tituloModalIntegracion",
            `Configurar ${nombresIntegraciones[tipo]}`
        );

        const datos =
            estado.integraciones[tipo];

        $("integracionNombre").value =
            datos?.nombre ||
            nombresIntegraciones[tipo];

        $("integracionReferencia").value =
            datos?.referencia || "";

        $("integracionAmbiente").value =
            datos?.ambiente || "pruebas";

        $("integracionObservaciones").value =
            datos?.observaciones || "";

        abrirModal("modalIntegracion");
    }

    function guardarIntegracion(evento) {

        evento.preventDefault();

        if (!seccionDisponible("integraciones")) {
            return;
        }

        const tipo =
            $("integracionTipo").value;

        const nombre =
            $("integracionNombre").value.trim();

        if (
            !nombre ||
            !Object.hasOwn(
                nombresIntegraciones,
                tipo
            )
        ) {

            mostrarMensaje(
                "mensajeIntegracion",
                "Completa los campos obligatorios."
            );

            return;
        }

        estado.integraciones[tipo] = {

            nombre,

            referencia:
                $("integracionReferencia")
                    .value.trim(),

            ambiente:
                $("integracionAmbiente").value,

            observaciones:
                $("integracionObservaciones")
                    .value.trim()
        };

        cerrarModal("modalIntegracion");

        renderizarIntegraciones();
        actualizarCambios();

        notificar(
            "Preferencias temporales guardadas. Servicio no conectado."
        );
    }

    function renderizarIntegraciones() {

        document.querySelectorAll(
            "[data-integracion]"
        ).forEach(boton => {

            const tipo =
                boton.dataset.integracion;

            const tarjeta =
                boton.closest(".integracion-card");

            const etiqueta =
                tarjeta.querySelector(".badge");

            const configurada =
                Object.hasOwn(
                    estado.integraciones,
                    tipo
                );

            etiqueta.className = configurada
                ? "badge vista_previa"
                : "badge pendiente";

            etiqueta.textContent = configurada
                ? "Vista previa configurada"
                : "No configurado";

            boton.textContent = configurada
                ? "Editar vista previa"
                : "Configurar vista previa";
        });

        // No se contabilizan configuraciones
        // temporales como servicios activos.

        texto("totalIntegraciones", "—");
    }

    // =================================================
    // SIMULACIÓN DE RESPALDOS
    // =================================================

    function simularRespaldo() {

        if (!seccionDisponible("respaldos")) {
            return;
        }

        const frecuencia =
            $("frecuenciaRespaldo").value;

        const hora =
            $("horaRespaldo").value;

        const retencion = Number(
            $("retencionRespaldo").value
        );

        if (
            !hora ||
            !Number.isInteger(retencion) ||
            retencion < 7 ||
            retencion > 365
        ) {

            notificar(
                "Revisa la hora y los días de retención.",
                "error"
            );

            return;
        }

        confirmar(
            "Simular planificación",
            "Se generará únicamente un registro visual. No se ejecutará una copia de PostgreSQL.",
            () => {

                estado.respaldos.unshift({

                    fecha: fechaActual(),
                    frecuencia,
                    hora,
                    retencion
                });

                registrarActividad(
                    "Planificación simulada",
                    `Frecuencia ${frecuencia}, hora ${hora}, retención ${retencion} días.`
                );

                renderizarRespaldos();

                notificar(
                    "Planificación simulada correctamente."
                );
            }
        );
    }

    function renderizarRespaldos() {

        const tabla = $("tablaRespaldos");

        tabla.replaceChildren();

        if (estado.respaldos.length === 0) {

            filaVacia(
                tabla,
                5,
                "No se han consultado respaldos reales."
            );

            return;
        }

        estado.respaldos.forEach(respaldo => {

            const fila =
                document.createElement("tr");

            crearCelda(
                fila,
                respaldo.fecha
            );

            crearCelda(
                fila,
                `Planificación ${respaldo.frecuencia}`
            );

            crearCelda(
                fila,
                "Sin archivo"
            );

            crearCelda(
                fila,
                crearElemento(
                    "span",
                    "badge simulado",
                    "Simulado"
                )
            );

            crearCelda(
                fila,
                "No disponible"
            );

            tabla.appendChild(fila);
        });

        // Los indicadores de respaldos reales
        // permanecen sin información.

        texto("ultimoRespaldo", "—");
        texto("totalRespaldos", "—");

        texto(
            "estadoRespaldos",
            "Sin integración"
        );
    }

    // =================================================
    // DIAGNÓSTICO VISUAL
    // =================================================

    function consultarDiagnostico() {

        if (!seccionDisponible("sistema")) {
            return;
        }

        texto(
            "estadoServidor",
            "No verificado"
        );

        texto(
            "estadoBaseDatos",
            "No verificada"
        );

        texto(
            "ultimoDiagnostico",
            `${fechaActual()} — Vista previa`
        );

        mostrarMensaje(
            "resultadoDiagnostico",
            "Demostración del panel de diagnóstico. La consulta real del servidor y PostgreSQL se habilitará en la etapa funcional.",
            "advertencia"
        );

        registrarActividad(
            "Diagnóstico visual",
            "No se realizaron consultas técnicas al servidor."
        );

        notificar(
            "Vista previa del diagnóstico disponible.",
            "advertencia"
        );
    }

    // =================================================
    // ACTIVIDAD DE CONFIGURACIÓN
    // =================================================

    function renderizarActividad() {

        const contenedor =
            $("actividadConfiguracion");

        contenedor.replaceChildren();

        if (estado.actividad.length === 0) {

            const vacio =
                crearElemento(
                    "div",
                    "estado-vacio"
                );

            vacio.appendChild(
                crearElemento(
                    "p",
                    "",
                    "No existen cambios registrados en esta vista previa."
                )
            );

            contenedor.appendChild(vacio);

            return;
        }

        estado.actividad.forEach(actividad => {

            const elemento =
                crearElemento(
                    "article",
                    "actividad-item"
                );

            elemento.append(

                crearElemento(
                    "h4",
                    "",
                    actividad.titulo
                ),

                crearElemento(
                    "p",
                    "",
                    actividad.descripcion
                ),

                crearElemento(
                    "small",
                    "",
                    actividad.fecha
                )
            );

            contenedor.appendChild(elemento);
        });
    }

    // =================================================
    // NOTIFICACIONES VISUALES
    // =================================================

    function probarNotificacion() {

        if (
            !$("notificacionesInternas").checked
        ) {

            notificar(
                "Las notificaciones internas están desactivadas en la vista previa.",
                "advertencia"
            );

            return;
        }

        notificar(
            "Notificación de prueba del CRM MUNDIEMPRESARIAL."
        );

        registrarActividad(
            "Notificación de prueba",
            "Aviso visual sin envío de mensajes externos."
        );
    }

    // =================================================
    // EVENTOS DEL MÓDULO
    // =================================================

    function registrarEventos() {

        document.querySelectorAll(
            ".config-nav-btn"
        ).forEach(boton => {

            boton.addEventListener(
                "click",
                () => cambiarSeccion(
                    boton.dataset.seccion
                )
            );
        });

        camposConfiguracion.forEach(campo => {

            const actualizar = () => {

                campo.classList.remove("invalido");

                if (
                    campo.dataset.config ===
                    "personalizacion"
                ) {
                    actualizarPersonalizacion();
                }

                ocultarMensaje(
                    "mensajeConfiguracion"
                );

                actualizarCambios();
            };

            campo.addEventListener(
                "input",
                actualizar
            );

            campo.addEventListener(
                "change",
                actualizar
            );
        });

        $("btnGuardarConfiguracion")
            .addEventListener(
                "click",
                guardarConfiguracion
            );

        $("btnGuardarInferior")
            .addEventListener(
                "click",
                guardarConfiguracion
            );

        $("btnRestablecer")
            .addEventListener(
                "click",
                restablecerConfiguracion
            );

        $("archivoLogo")
            .addEventListener(
                "change",
                cargarLogo
            );

        $("btnQuitarLogo")
            .addEventListener(
                "click",
                quitarLogo
            );

        $("btnProbarNotificacion")
            .addEventListener(
                "click",
                probarNotificacion
            );

        $("btnNuevoCatalogo")
            .addEventListener(
                "click",
                () => abrirCatalogo()
            );

        $("formCatalogo")
            .addEventListener(
                "submit",
                guardarCatalogo
            );

        $("filtroCatalogo")
            .addEventListener(
                "change",
                renderizarCatalogos
            );

        $("buscarCatalogo")
            .addEventListener(
                "input",
                renderizarCatalogos
            );

        document.querySelectorAll(
            "[data-integracion]"
        ).forEach(boton => {

            boton.addEventListener(
                "click",
                () => abrirIntegracion(
                    boton.dataset.integracion
                )
            );
        });

        $("formIntegracion")
            .addEventListener(
                "submit",
                guardarIntegracion
            );

        $("btnSimularRespaldo")
            .addEventListener(
                "click",
                simularRespaldo
            );

        $("btnDiagnostico")
            .addEventListener(
                "click",
                consultarDiagnostico
            );

        $("btnCerrarCatalogo")
            .addEventListener(
                "click",
                () => cerrarModal("modalCatalogo")
            );

        $("btnCancelarCatalogo")
            .addEventListener(
                "click",
                () => cerrarModal("modalCatalogo")
            );

        $("btnCerrarIntegracion")
            .addEventListener(
                "click",
                () => cerrarModal("modalIntegracion")
            );

        $("btnCancelarIntegracion")
            .addEventListener(
                "click",
                () => cerrarModal("modalIntegracion")
            );

        $("btnCerrarConfirmacion")
            .addEventListener(
                "click",
                cancelarConfirmacion
            );

        $("btnCancelarConfirmacion")
            .addEventListener(
                "click",
                cancelarConfirmacion
            );

        $("modalConfirmacion")
            .addEventListener("cancel", () => {

                estado.confirmacion = null;
            });

        $("btnAceptarConfirmacion")
            .addEventListener("click", () => {

                const accion =
                    estado.confirmacion;

                estado.confirmacion = null;

                cerrarModal("modalConfirmacion");

                if (typeof accion === "function") {
                    accion();
                }
            });

        window.matchMedia(
            "(prefers-color-scheme: dark)"
        ).addEventListener(
            "change",
            actualizarPersonalizacion
        );
    }

    // =================================================
    // INICIALIZACIÓN
    // =================================================

    function inicializar() {

        cargarContexto();

        estado.configuracionGuardada =
            obtenerConfiguracion();

        registrarEventos();

        cambiarSeccion("general");

        actualizarPersonalizacion();

        renderizarLogo();
        renderizarCatalogos();
        renderizarIntegraciones();
        renderizarRespaldos();
        renderizarActividad();

        actualizarCambios();

        console.info(
            "Módulo Configuración iniciado en modo demostración."
        );
    }

    // =================================================
    // INTERFAZ PÚBLICA DEL MÓDULO
    // =================================================

    window.ModuloConfiguracion = {

        vistaPrevia: true,

        actualizar() {

            actualizarPersonalizacion();

            renderizarCatalogos();
            renderizarIntegraciones();
            renderizarRespaldos();
            renderizarActividad();

            actualizarCambios();
        }
    };

    inicializar();

});