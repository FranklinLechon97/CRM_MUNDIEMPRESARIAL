"use strict";

// =====================================================
// CRM MUNDIEMPRESARIAL
// MODULO: RUTAS DE USUARIOS
// =====================================================

const express = require("express");

const {
    autenticar
} = require("../middleware/autenticacion");

const {
    verificarPermiso
} = require("../middleware/permisos");

const controlador = require(
    "../controllers/usuarios.controller"
);

const router = express.Router();

// =====================================================
// CONSULTAR USUARIOS
// =====================================================

router.get(
    "/",
    autenticar,
    verificarPermiso("usuarios.ver"),
    controlador.listarUsuarios
);

// =====================================================
// CONSULTAR EMPRESAS DISPONIBLES
// =====================================================

router.get(
    "/empresas",
    autenticar,
    verificarPermiso("usuarios.asignar_empresas"),
    controlador.listarEmpresasDisponibles
);

// =====================================================
// CONSULTAR AUDITORIA
// =====================================================

router.get(
    "/auditoria",
    autenticar,
    verificarPermiso("usuarios.auditoria"),
    controlador.consultarAuditoria
);

// =====================================================
// CONSULTAR USUARIO INDIVIDUAL
// =====================================================

router.get(
    "/:id",
    autenticar,
    verificarPermiso("usuarios.ver"),
    controlador.consultarUsuario
);

// =====================================================
// REGISTRAR USUARIO
// =====================================================

router.post(
    "/",
    autenticar,
    verificarPermiso("usuarios.crear"),
    verificarPermiso("usuarios.asignar_roles"),
    verificarPermiso("usuarios.asignar_empresas"),
    controlador.crearUsuario
);

// =====================================================
// EDITAR USUARIO
// =====================================================

router.put(
    "/:id",
    autenticar,
    verificarPermiso("usuarios.editar"),
    controlador.editarUsuario
);

// =====================================================
// ACTIVAR E INACTIVAR USUARIO
// =====================================================

router.patch(
    "/:id/estado",
    autenticar,
    verificarPermiso("usuarios.estado"),
    controlador.cambiarEstado
);

// =====================================================
// RESTABLECER CONTRASENA
// =====================================================

router.patch(
    "/:id/password",
    autenticar,
    verificarPermiso("usuarios.restablecer_password"),
    controlador.restablecerPassword
);

// =====================================================
// CAMBIAR ROL
// =====================================================

router.patch(
    "/:id/rol",
    autenticar,
    verificarPermiso("usuarios.asignar_roles"),
    controlador.cambiarRol
);

// =====================================================
// ACTUALIZAR EMPRESAS ASIGNADAS
// =====================================================

router.put(
    "/:id/empresas",
    autenticar,
    verificarPermiso("usuarios.asignar_empresas"),
    controlador.actualizarEmpresas
);

// =====================================================
// EXPORTAR ROUTER
// =====================================================

module.exports = router;