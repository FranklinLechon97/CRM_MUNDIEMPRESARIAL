"use strict";

const servicio = require("../services/usuarios.service");

const {
    validarId,
    validarDatosUsuario,
    validarPassword,
    validarRol,
    puedeGestionarRol,
    validarEstado,
    validarEmpresas
} = require("../validators/usuarios.validator");

// RESPUESTAS CENTRALIZADAS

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

// MANEJO DE ERRORES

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
            "Ya existe un registro con esos datos.",
            409
        );
    }

    console.error(
    "[CONTROLADOR USUARIOS]",
    error.code || "ERROR_INTERNO"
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

// LISTAR USUARIOS

const listarUsuarios = ejecutarControlador(
    async (req, res) => {

        const resultado = await servicio.listarUsuarios(
            req.usuario.id
        );

        return responderExito(res, resultado);
    }
);

// CREAR USUARIO

const crearUsuario = ejecutarControlador(
    async (req, res) => {

        const body = req.body ?? {};

        const datosUsuario = validarDatosUsuario(body);

        if (datosUsuario.error) {
            return responderError(res, datosUsuario.error);
        }

        const password = validarPassword(body.password);

        if (password.error) {
            return responderError(res, password.error);
        }

        if (!validarRol(body.rol)) {
            return responderError(
                res,
                "El rol seleccionado no es valido."
            );
        }

        if (!puedeGestionarRol(req.usuario.rol, body.rol)) {
            return responderError(
                res,
                "No tiene autorizacion para asignar este rol.",
                403
            );
        }

        const empresas = validarEmpresas(body.empresas);

        if (empresas.error) {
            return responderError(res, empresas.error);
        }

        const resultado = await servicio.crearUsuario(
    req.usuario.id,
    req.versionSesion,
    {
                ...datosUsuario.datos,
                password: body.password,
                rol: body.rol,
                empresas: empresas.datos
            }
        );

        return responderExito(res, resultado, 201);
    }
);

// EDITAR USUARIO

const editarUsuario = ejecutarControlador(
    async (req, res) => {

        const usuarioId = req.params.id;

        if (!validarId(usuarioId)) {
            return responderError(
                res,
                "Identificador de usuario invalido."
            );
        }

        const validacion = validarDatosUsuario(req.body);

        if (validacion.error) {
            return responderError(res, validacion.error);
        }

        const resultado = await servicio.editarUsuario(
    req.usuario.id,
    req.versionSesion,
    usuarioId,
    validacion.datos
);

        return responderExito(res, resultado);
    }
);

// CAMBIAR ESTADO

const cambiarEstado = ejecutarControlador(
    async (req, res) => {

        const usuarioId = req.params.id;

        if (!validarId(usuarioId)) {
            return responderError(
                res,
                "Identificador de usuario invalido."
            );
        }

        const validacion = validarEstado(req.body?.activo);

        if (validacion.error) {
            return responderError(res, validacion.error);
        }

        const resultado = await servicio.cambiarEstado(
    req.usuario.id,
    req.versionSesion,
    usuarioId,
    validacion.datos
);

        return responderExito(res, resultado);
    }
);

// RESTABLECER PASSWORD

const restablecerPassword = ejecutarControlador(
    async (req, res) => {

        const usuarioId = req.params.id;
        const password = req.body?.password;

        if (!validarId(usuarioId)) {
            return responderError(
                res,
                "Identificador de usuario invalido."
            );
        }

        const validacion = validarPassword(password);

        if (validacion.error) {
            return responderError(res, validacion.error);
        }

        const resultado = await servicio.restablecerPassword(
    req.usuario.id,
    req.versionSesion,
    usuarioId,
    password
);

        return responderExito(res, resultado);
    }
);

// CAMBIAR ROL

const cambiarRol = ejecutarControlador(
    async (req, res) => {

        const usuarioId = req.params.id;
        const nuevoRol = req.body?.rol;

        if (!validarId(usuarioId)) {
            return responderError(
                res,
                "Identificador de usuario invalido."
            );
        }

        if (!validarRol(nuevoRol)) {
            return responderError(
                res,
                "El rol seleccionado no es valido."
            );
        }

        if (!puedeGestionarRol(req.usuario.rol, nuevoRol)) {
            return responderError(
                res,
                "No tiene autorizacion para asignar este rol.",
                403
            );
        }

       const resultado = await servicio.cambiarRol(
    req.usuario.id,
    req.versionSesion,
    usuarioId,
    nuevoRol
);

        return responderExito(res, resultado);
    }
);

// ACTUALIZAR EMPRESAS

const actualizarEmpresas = ejecutarControlador(
    async (req, res) => {

        const usuarioId = req.params.id;

        if (!validarId(usuarioId)) {
            return responderError(
                res,
                "Identificador de usuario invalido."
            );
        }

        const validacion = validarEmpresas(req.body?.empresas);

        if (validacion.error) {
            return responderError(res, validacion.error);
        }

        const resultado = await servicio.actualizarEmpresas(
    req.usuario.id,
    req.versionSesion,
    usuarioId,
    validacion.datos
);

        return responderExito(res, resultado);
    }
);

// CONSULTAR USUARIO

const consultarUsuario = ejecutarControlador(
    async (req, res) => {

        const usuarioId = req.params.id;

        if (!validarId(usuarioId)) {
            return responderError(
                res,
                "Identificador de usuario invalido."
            );
        }

        const resultado = await servicio.consultarUsuario(
            req.usuario.id,
            usuarioId
        );

        return responderExito(res, resultado);
    }
);

// EMPRESAS DISPONIBLES

const listarEmpresasDisponibles = ejecutarControlador(
    async (req, res) => {

        const resultado = await servicio.listarEmpresasDisponibles(
            req.usuario.id
        );

        return responderExito(res, resultado);
    }
);

// CONSULTAR AUDITORIA

const consultarAuditoria = ejecutarControlador(
    async (req, res) => {

        const resultado = await servicio.consultarAuditoria(
            req.usuario.id
        );

        return responderExito(res, resultado);
    }
);

// EXPORTAR CONTROLADORES

module.exports = {
    listarUsuarios,
    crearUsuario,
    editarUsuario,
    cambiarEstado,
    restablecerPassword,
    cambiarRol,
    actualizarEmpresas,
    consultarUsuario,
    listarEmpresasDisponibles,
    consultarAuditoria
};
