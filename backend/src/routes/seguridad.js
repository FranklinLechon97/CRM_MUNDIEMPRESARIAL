
"use strict";

const express = require("express");
const pool = require("../db/pool");

const {
    autenticar
} = require("../middleware/autenticacion");

const {
    verificarPermiso
} = require("../middleware/permisos");

const {
    verificarEmpresa
} = require("../middleware/empresas");

const router = express.Router();

// ==========================================
// CRM EMPRESARIAL
// VALIDACIÓN DE SEGURIDAD
// ==========================================

router.get("/verificar", autenticar, (req, res) => {

    res.json({
        estado: "OK",
        mensaje: "Usuario autenticado correctamente.",
        usuario: req.usuario
    });

});

// ==========================================
// CONSULTAR PERMISOS DEL USUARIO
// ==========================================

router.get("/permisos", autenticar, async (req, res) => {

    try {

        const resultado = await pool.query(`
            SELECT
                p.codigo,
                p.nombre,
                p.modulo,
                COALESCE(rp.permitido, FALSE) AS permitido
            FROM public.permisos p
            LEFT JOIN public.roles_permisos rp
                ON rp.permiso_id = p.id
                AND rp.rol = $1
            WHERE p.activo = TRUE
            ORDER BY p.modulo, p.codigo
        `, [req.usuario.rol]);

        res.json({
            usuario: req.usuario,
            total: resultado.rows.length,
            habilitados: resultado.rows.filter(
                p => p.permitido === true
            ).length,
            restringidos: resultado.rows.filter(
                p => p.permitido === false
            ).length,
            permisos: resultado.rows
        });

    } catch (error) {

        console.error(
            "Error al consultar permisos:",
            error.message
        );

        res.status(500).json({
            error: "No se pudieron consultar los permisos."
        });

    }

});

// ==========================================
// VERIFICAR UN PERMISO ESPECÍFICO
// ==========================================

router.get(
    "/permiso/:codigo",
    autenticar,
    (req, res, next) => {

        return verificarPermiso(
            req.params.codigo
        )(req, res, next);

    },
    (req, res) => {

        res.json({
            estado: "OK",
            autorizado: true,
            permiso: req.params.codigo
        });

    }
);

// ==========================================
// VERIFICAR ACCESO A UNA EMPRESA
// ==========================================

router.get(
    "/empresa/:empresaId",
    autenticar,
    verificarEmpresa,
    (req, res) => {

        res.json({
            estado: "OK",
            autorizado: true,
            empresa: req.empresa
        });

    }
);

module.exports = router;

