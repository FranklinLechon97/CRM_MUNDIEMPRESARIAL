"use strict";

// =====================================================
// CRM MUNDIEMPRESARIAL
// MODULO: VALIDADOR DE ASESORES
// =====================================================

function validarId(valor) {

    const id = String(valor ?? "");

    return /^[1-9][0-9]{0,18}$/.test(id) &&
        BigInt(id) <= 9223372036854775807n;

}

// VALIDAR INFORMACION COMERCIAL

function validarDatosAsesor(body) {

    if (!body || typeof body !== "object" ||
        Array.isArray(body)) {
        return { error: "Datos del asesor invalidos." };
    }

    if (
        body.telefono != null &&
        typeof body.telefono !== "string"
    ) {
        return { error: "Telefono invalido." };
    }

    if (
        body.observaciones != null &&
        typeof body.observaciones !== "string"
    ) {
        return { error: "Observaciones invalidas." };
    }

    const telefono = (body.telefono ?? "").trim();

    const observaciones =
        (body.observaciones ?? "").trim();

    if (
        telefono.length > 20 ||
        (telefono && !/^[0-9+(). -]+$/.test(telefono))
    ) {
        return {
            error: "Ingrese un telefono valido de hasta 20 caracteres."
        };
    }

    if (observaciones.length > 1000) {
        return {
            error: "Las observaciones no pueden superar los 1000 caracteres."
        };
    }

    return {
        datos: {
            telefono: telefono || null,
            observaciones: observaciones || null
        }
    };

}

// VALIDAR CREACION

function validarCreacion(body) {

    if (!validarId(body?.usuario_id)) {
        return {
            error: "Seleccione un usuario valido."
        };
    }

    const resultado = validarDatosAsesor(body);

    if (resultado.error) {
        return resultado;
    }

    return {
        datos: {
            usuario_id: String(body.usuario_id),
            ...resultado.datos
        }
    };

}

// VALIDAR ESTADO

function validarEstado(activo) {

    if (typeof activo !== "boolean") {
        return {
            error: "El estado debe ser verdadero o falso."
        };
    }

    return { datos: activo };

}

// EXPORTACIONES

module.exports = {
    validarId,
    validarDatosAsesor,
    validarCreacion,
    validarEstado
};