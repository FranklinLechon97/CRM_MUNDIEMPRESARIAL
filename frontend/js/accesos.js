
"use strict";

// ======================================================
// CRM MUNDIEMPRESARIAL
// CONTROL DINÁMICO DE ACCESOS
// ======================================================

window.ControlAccesos = (() => {

    // ==================================================
    // 1. CONFIGURACIÓN
    // ==================================================

    const API_PERMISOS = "/api/seguridad/permisos";

    let usuarioActual = null;

    let permisosActivos = new Set();

    let permisosCargados = false;

    // ==================================================
    // 2. RELACIÓN ENTRE MÓDULOS Y PERMISOS
    // ==================================================

    const MODULOS = Object.freeze({

        "Dashboard": "dashboard.empresa",

        "CHATAPP": "chatapp.acceder",

        "Clientes": "clientes.ver",

        "Activar / Inactivar clientes": "clientes.estado",

        "Asesores": "asesores.ver",

        "Asignaciones": "clientes.asignar",

        "Seguimientos": "seguimientos.gestionar",

        "Empresas": [
            "empresas.crear",
            "empresas.editar",
            "empresas.estado"
        ],

        "Usuarios": "usuarios.ver",

        "Reportes": "reportes.acceder"

    });

    // ==================================================
    // 3. MÓDULOS PENDIENTES DE IMPLEMENTACIÓN
    // ==================================================

    const MODULOS_PENDIENTES = new Set([

        "Calendario",

        "Tareas",

        "Automatizaciones",

        "Configuración"

    ]);

    // ==================================================
    // 4. LIMPIAR ESTADO DE SEGURIDAD
    // ==================================================

    function limpiar() {

        usuarioActual = null;

        permisosActivos.clear();

        permisosCargados = false;

    }

    // ==================================================
    // 5. CARGAR PERMISOS DESDE EL BACKEND
    // ==================================================

    async function cargar() {

        limpiar();

        try {

            const respuesta = await fetch(API_PERMISOS, {

                method: "GET",

                credentials: "same-origin",

                cache: "no-store",

                headers: {

                    "Accept": "application/json"

                }

            });

            // SESIÓN EXPIRADA

            if (respuesta.status === 401) {

                window.location.replace("/login.html");

                return false;

            }

            // VALIDAR RESPUESTA

            if (!respuesta.ok) {

                throw new Error(
                    "No se pudieron consultar los permisos."
                );

            }

            const datos = await respuesta.json();

            if (
                !datos.usuario ||
                !Array.isArray(datos.permisos)
            ) {

                throw new Error(
                    "Respuesta de permisos no válida."
                );

            }

            const rolesValidos = [

                "administrador",

                "supervisor",

                "asesor"

            ];

            if (!rolesValidos.includes(datos.usuario.rol)) {

                throw new Error(
                    "Rol de usuario no reconocido."
                );

            }

            usuarioActual = datos.usuario;

            // REGISTRAR ÚNICAMENTE PERMISOS HABILITADOS

            datos.permisos.forEach(permiso => {

                if (
                    permiso.permitido === true &&
                    permiso.activo !== false &&
                    typeof permiso.codigo === "string"
                ) {

                    permisosActivos.add(permiso.codigo);

                }

            });

            permisosCargados = true;

            console.info(
                "Control de accesos inicializado:",
                usuarioActual.rol,
                permisosActivos.size + " permisos habilitados"
            );

            return true;

        } catch (error) {

            limpiar();

            console.error(
                "Error al cargar los permisos:",
                error.message
            );

            return false;

        }

    }

    // ==================================================
    // 6. VERIFICAR UN PERMISO
    // ==================================================

    function tienePermiso(codigo) {

        if (!permisosCargados) {

            return false;

        }

        return permisosActivos.has(codigo);

    }

    // ==================================================
    // 7. VERIFICAR VARIOS PERMISOS
    // ==================================================

    function tieneAlgunPermiso(codigos) {

        if (!Array.isArray(codigos)) {

            return false;

        }

        return codigos.some(codigo =>

            tienePermiso(codigo)

        );

    }

    function tieneTodosLosPermisos(codigos) {

        if (
            !Array.isArray(codigos) ||
            codigos.length === 0
        ) {

            return false;

        }

        return codigos.every(codigo =>

            tienePermiso(codigo)

        );

    }

    // ==================================================
    // 8. VERIFICAR ROL DEL USUARIO
    // ==================================================

    function esAdministrador() {

        return permisosCargados &&
            usuarioActual?.rol === "administrador";

    }

    function esSupervisor() {

        return permisosCargados &&
            usuarioActual?.rol === "supervisor";

    }

    function esAsesor() {

        return permisosCargados &&
            usuarioActual?.rol === "asesor";

    }

    // ==================================================
    // 9. ACCESO AL DASHBOARD GENERAL
    // ==================================================

    function puedeVerGeneral() {

        return tienePermiso("dashboard.general");

    }

    // ==================================================
    // 10. ACCESO AL DASHBOARD POR EMPRESA
    // ==================================================

    function puedeVerDashboardEmpresa() {

        return tienePermiso("dashboard.empresa");

    }

    // ==================================================
    // 11. VERIFICAR ACCESO A UN MÓDULO
    // ==================================================

    function puedeAccederModulo(nombreModulo) {

        if (!permisosCargados) {

            return false;

        }

        // ADMINISTRACIÓN EXCLUSIVA DE PERMISOS

        if (nombreModulo === "Roles y Permisos") {

            return esAdministrador();

        }

        // DASHBOARD GENERAL O INDIVIDUAL

        if (nombreModulo === "Dashboard") {

            return puedeVerGeneral() ||
                puedeVerDashboardEmpresa();

        }

        // MÓDULOS SIN PERMISOS DEFINIDOS

        if (MODULOS_PENDIENTES.has(nombreModulo)) {

            return false;

        }

        // BUSCAR PERMISO DEL MÓDULO

        const permiso = MODULOS[nombreModulo];

        if (!permiso) {

            return false;

        }

        // MÓDULOS CON VARIOS PERMISOS

        if (Array.isArray(permiso)) {

            return tieneAlgunPermiso(permiso);

        }

        return tienePermiso(permiso);

    }

    // ==================================================
    // 12. APLICAR PERMISOS AL MENÚ LATERAL
    // ==================================================

    function aplicarMenu() {

        const botones = document.querySelectorAll(

            ".menu-item[data-module]"

        );

        botones.forEach(boton => {

            const nombreModulo = boton.dataset.module;

            const autorizado = puedeAccederModulo(
                nombreModulo
            );

            boton.hidden = !autorizado;

            boton.disabled = !autorizado;

        });

        actualizarEtiquetasMenu();

    }

    // ==================================================
    // 13. OCULTAR CATEGORÍAS VACÍAS
    // ==================================================

    function actualizarEtiquetasMenu() {

        const etiquetas = document.querySelectorAll(

            ".navigation .menu-label"

        );

        etiquetas.forEach(etiqueta => {

            let siguiente = etiqueta.nextElementSibling;

            let tieneModulosVisibles = false;

            while (
                siguiente &&
                !siguiente.classList.contains("menu-label")
            ) {

                if (
                    siguiente.classList.contains("menu-item") &&
                    !siguiente.hidden
                ) {

                    tieneModulosVisibles = true;

                }

                siguiente = siguiente.nextElementSibling;

            }

            etiqueta.hidden = !tieneModulosVisibles;

        });

    }

    // ==================================================
    // 14. CONTROL DE ELEMENTOS INDIVIDUALES
    // ==================================================

    function aplicarElementos() {

        const elementos = document.querySelectorAll(

            "[data-permiso]"

        );

        elementos.forEach(elemento => {

            const codigo = elemento.dataset.permiso;

            const autorizado = tienePermiso(codigo);

            elemento.hidden = !autorizado;

            if ("disabled" in elemento) {

                elemento.disabled = !autorizado;

            }

        });

    }

    // ==================================================
    // 15. ACTUALIZAR TODOS LOS ACCESOS
    // ==================================================

    async function actualizar() {

        const resultado = await cargar();

        aplicarMenu();

        aplicarElementos();

        return resultado;

    }

    // ==================================================
    // 16. OBTENER INFORMACIÓN DEL USUARIO
    // ==================================================

    function obtenerUsuario() {

        return usuarioActual
            ? { ...usuarioActual }
            : null;

    }

    function obtenerPermisos() {

        return Array.from(permisosActivos).sort();

    }

    function obtenerResumen() {

        return {

            cargado: permisosCargados,

            usuario: obtenerUsuario(),

            totalHabilitados: permisosActivos.size,

            permisos: obtenerPermisos()

        };

    }

    // ==================================================
    // 17. INTERFAZ PÚBLICA
    // ==================================================

    return Object.freeze({

        cargar,

        limpiar,

        actualizar,

        tienePermiso,

        tieneAlgunPermiso,

        tieneTodosLosPermisos,

        esAdministrador,

        esSupervisor,

        esAsesor,

        puedeVerGeneral,

        puedeVerDashboardEmpresa,

        puedeAccederModulo,

        aplicarMenu,

        aplicarElementos,

        obtenerUsuario,

        obtenerPermisos,

        obtenerResumen

    });

})();
