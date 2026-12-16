"use strict";

// =====================================================
// CRM MUNDIEMPRESARIAL
// MODULO: VALIDACIONES DE USUARIOS
// =====================================================

// ROLES PERMITIDOS

const ROLES_VALIDOS = Object.freeze([
    "administrador",
    "supervisor",
    "asesor"
]);

// =====================================================
// VALIDAR IDENTIFICADOR
// =====================================================

function validarId(id) {

    const valor = String(id ?? "");

    if (!/^[1-9]\d{0,18}$/.test(valor)) {
        return false;
    }

    return BigInt(valor) <= 9223372036854775807n;
}

// =====================================================
// NORMALIZAR CORREO ELECTRONICO
// =====================================================

function normalizarCorreo(correo) {

    return typeof correo === "string"
        ? correo.trim().toLowerCase()
        : "";
}

// =====================================================
// VALIDAR DATOS PERSONALES
// =====================================================

function validarDatosUsuario(body) {

    const datos = body ?? {};

    const nombre = typeof datos.nombre === "string"
        ? datos.nombre.trim()
        : "";

    const correo = normalizarCorreo(datos.correo);

    if (nombre.length < 2 || nombre.length > 150) {

        return {
            error: "El nombre debe contener entre 2 y 150 caracteres."
        };

    }

    if (
        correo.length > 150 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)
    ) {

        return {
            error: "Ingrese un correo electrónico válido."
        };

    }

    return {
        datos: {
            nombre,
            correo
        }
    };
}

// =====================================================
// VALIDAR CONTRASENA
// =====================================================

function validarPassword(password) {

    if (typeof password !== "string") {

        return {
            error: "La contraseña es obligatoria."
        };

    }

    if (password.length < 12) {

        return {
            error: "La contraseña debe tener al menos 12 caracteres."
        };

    }

    if (Buffer.byteLength(password, "utf8") > 72) {

        return {
            error: "La contraseña supera la longitud permitida."
        };

    }

    if (password.trim().length === 0) {

        return {
            error: "La contraseña no puede contener únicamente espacios."
        };

    }

    return {
        valido: true
    };
}

// =====================================================
// VALIDAR ROL
// =====================================================

function validarRol(rol) {

    return ROLES_VALIDOS.includes(rol);
}

// =====================================================
// VALIDAR JERARQUIA DE ROLES
// =====================================================

function puedeGestionarRol(rolResponsable, rolObjetivo) {

    if (!validarRol(rolObjetivo)) {
        return false;
    }

    if (rolResponsable === "administrador") {
        return true;
    }

    if (rolResponsable === "supervisor") {
        return rolObjetivo === "asesor";
    }

    return false;
}

// =====================================================
// VALIDAR ESTADO DEL USUARIO
// =====================================================

function validarEstado(activo) {

    if (typeof activo !== "boolean") {

        return {
            error: "El estado debe ser verdadero o falso."
        };

    }

    return {
        datos: activo
    };
}

// =====================================================
// VALIDAR EMPRESAS ASIGNADAS
// =====================================================

function validarEmpresas(empresas) {

    if (!Array.isArray(empresas)) {

        return {
            error: "Debe proporcionar un listado de empresas."
        };

    }

    const ids = [];

    for (const empresaId of empresas) {

        if (
            typeof empresaId !== "string" &&
            !Number.isSafeInteger(empresaId)
        ) {

            return {
                error: "Existe un identificador de empresa inválido."
            };

        }

        if (!validarId(empresaId)) {

            return {
                error: "Existe un identificador de empresa inválido."
            };

        }

        ids.push(String(empresaId));
    }

    const empresasUnicas = [...new Set(ids)];

    if (empresasUnicas.length === 0) {

        return {
            error: "Debe seleccionar al menos una empresa."
        };

    }

    return {
        datos: empresasUnicas
    };
}

// =====================================================
// EXPORTAR VALIDACIONES
// =====================================================

module.exports = {
    ROLES_VALIDOS,
    validarId,
    normalizarCorreo,
    validarDatosUsuario,
    validarPassword,
    validarRol,
    puedeGestionarRol,
    validarEstado,
    validarEmpresas
};