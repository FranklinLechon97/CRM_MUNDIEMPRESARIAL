"use strict";

// =====================================================
// CRM MUNDIEMPRESARIAL
// MODULO: RUTAS DE ASESORES
// =====================================================

const express = require("express");

const {
    autenticar
} = require("../middleware/autenticacion");

const {
    verificarPermiso
} = require("../middleware/permisos");

const controlador = require(
    "../controllers/asesores.controller"
);

const router = express.Router();

// =====================================================
// LISTAR ASESORES
// =====================================================

router.get(
    "/",
    autenticar,
    verificarPermiso("asesores.ver"),
    controlador.listarAsesores
);

// =====================================================
// CONSULTAR USUARIOS DISPONIBLES
// =====================================================

router.get(
    "/disponibles",
    autenticar,
    verificarPermiso("asesores.crear"),
    controlador.listarDisponibles
);

// =====================================================
// CONSULTAR AUDITORIA
// =====================================================

router.get(
    "/auditoria",
    autenticar,
    verificarPermiso("asesores.ver"),
    (req, res, next) => {
        if (req.usuario.rol !== "administrador") {
            return res.status(403).json({
                estado: "ERROR",
                mensaje: "No tiene autorizacion para consultar la auditoria."
            });
        }

        return next();
    },
    controlador.consultarAuditoria
);

// =====================================================
// CONSULTAR ASESOR INDIVIDUAL
// =====================================================

router.get(
    "/:id",
    autenticar,
    verificarPermiso("asesores.ver"),
    controlador.consultarAsesor
);

// =====================================================
// REGISTRAR ASESOR
// =====================================================

router.post(
    "/",
    autenticar,
    verificarPermiso("asesores.crear"),
    controlador.crearAsesor
);

// =====================================================
// EDITAR ASESOR
// =====================================================

router.put(
    "/:id",
    autenticar,
    verificarPermiso("asesores.editar"),
    controlador.editarAsesor
);

// =====================================================
// ACTIVAR E INACTIVAR ASESOR
// =====================================================

router.patch(
    "/:id/estado",
    autenticar,
    verificarPermiso("asesores.estado"),
    controlador.cambiarEstado
);

// =====================================================
// EXPORTAR ROUTER
// =====================================================

module.exports = router;