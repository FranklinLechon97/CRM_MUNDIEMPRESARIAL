
"use strict";

// =====================================================
// CRM MUNDIEMPRESARIAL
// MODULO: CONTROLADOR DE ASESORES
// =====================================================

const servicio = require("../services/asesores.service");

const {
    validarId,
    validarDatosAsesor,
    validarCreacion,
    validarEstado
} = require("../validators/asesores.validator");

// =====================================================
// RESPUESTAS CENTRALIZADAS
// =====================================================

function responderExito(res, datos, status = 200) {

    return res.status(status).json({
        estado: "OK",
        ...datos
    });

}

function responderError(res, mensaje, status = 400) {

    return res.status(status).json({
        estado: "ERROR",
        mensaje
    });

}

// =====================================================
// MANEJO DE ERRORES
// =====================================================

function manejarError(res, error) {

    if (error instanceof servicio.ErrorServicio) {

        return responderError(
            res,
            error.message,
            error.status
        );

    }

    if (error.code === "23505") {

        return responderError(
            res,
            "Existe un conflicto con un registro comercial.",
            409
        );

    }

    console.error(
        "[CONTROLADOR ASESORES]",
        error.code || error.name || "ERROR_INTERNO"
    );

    return responderError(
        res,
        "Error interno del servidor.",
        500
    );

}

function ejecutarControlador(operacion) {

    return async (req, res) => {

        try {

            return await operacion(req, res);

        } catch (error) {

            return manejarError(res, error);

        }

    };

}

// =====================================================
// LISTAR ASESORES
// =====================================================

const listarAsesores = ejecutarControlador(
    async (req, res) => {

        const resultado = await servicio.listarAsesores(
            req.usuario.id,
            req.versionSesion
        );

        return responderExito(res, resultado);

    }
);

// =====================================================
// USUARIOS DISPONIBLES
// =====================================================

const listarDisponibles = ejecutarControlador(
    async (req, res) => {

        const resultado = await servicio.listarDisponibles(
            req.usuario.id,
            req.versionSesion
        );

        return responderExito(res, resultado);

    }
);

// =====================================================
// CONSULTAR ASESOR
// =====================================================

const consultarAsesor = ejecutarControlador(
    async (req, res) => {

        const asesorId = req.params.id;

        if (!validarId(asesorId)) {

            return responderError(
                res,
                "Identificador de asesor invalido."
            );

        }

        const resultado = await servicio.consultarAsesor(
            req.usuario.id,
            req.versionSesion,
            asesorId
        );

        return responderExito(res, resultado);

    }
);

// =====================================================
// CREAR ASESOR
// =====================================================

const crearAsesor = ejecutarControlador(
    async (req, res) => {

        const validacion = validarCreacion(req.body);

        if (validacion.error) {

            return responderError(
                res,
                validacion.error
            );

        }

        const resultado = await servicio.crearAsesor(
            req.usuario.id,
            req.versionSesion,
            validacion.datos
        );

        return responderExito(res, resultado, 201);

    }
);

// =====================================================
// EDITAR ASESOR
// =====================================================

const editarAsesor = ejecutarControlador(
    async (req, res) => {

        const asesorId = req.params.id;

        if (!validarId(asesorId)) {

            return responderError(
                res,
                "Identificador de asesor invalido."
            );

        }

        const validacion = validarDatosAsesor(req.body);

        if (validacion.error) {

            return responderError(
                res,
                validacion.error
            );

        }

        const resultado = await servicio.editarAsesor(
            req.usuario.id,
            req.versionSesion,
            asesorId,
            validacion.datos
        );

        return responderExito(res, resultado);

    }
);

// =====================================================
// CAMBIAR ESTADO
// =====================================================

const cambiarEstado = ejecutarControlador(
    async (req, res) => {

        const asesorId = req.params.id;

        if (!validarId(asesorId)) {

            return responderError(
                res,
                "Identificador de asesor invalido."
            );

        }

        const validacion = validarEstado(
            req.body?.activo
        );

        if (validacion.error) {

            return responderError(
                res,
                validacion.error
            );

        }

        const resultado = await servicio.cambiarEstado(
            req.usuario.id,
            req.versionSesion,
            asesorId,
            validacion.datos
        );

        return responderExito(res, resultado);

    }
);

// =====================================================
// CONSULTAR AUDITORIA
// =====================================================

const consultarAuditoria = ejecutarControlador(
    async (req, res) => {

        const resultado = await servicio.consultarAuditoria(
            req.usuario.id,
            req.versionSesion
        );

        return responderExito(res, resultado);

    }
);

// =====================================================
// EXPORTACIONES
// =====================================================

module.exports = {
    listarAsesores,
    listarDisponibles,
    consultarAsesor,
    crearAsesor,
    editarAsesor,
    cambiarEstado,
    consultarAuditoria
};
