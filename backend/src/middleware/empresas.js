
"use strict";

const pool = require("../db/pool");

// ==========================================
// CRM EMPRESARIAL
// SEGURIDAD MULTIEMPRESA
// ==========================================

const verificarEmpresa = async (req, res, next) => {

    try {

        // VALIDAR USUARIO

        if (!req.usuario) {

            return res.status(401).json({
                error: "Usuario no autenticado."
            });

        }

        // OBTENER EMPRESA SOLICITADA

        const empresaId = req.params.empresaId;

        // VALIDAR IDENTIFICADOR BIGINT

        if (
            typeof empresaId !== "string" ||
            !/^[1-9]\d{0,18}$/.test(empresaId) ||
            BigInt(empresaId) > 9223372036854775807n
        ) {

            return res.status(400).json({
                error: "Selecciona una empresa válida."
            });

        }

        // VALIDAR ACCESO A LA EMPRESA

        const resultado = await pool.query(`
            SELECT
                e.id,
                e.nombre,
                e.codigo,
                e.color,
                e.logo
            FROM public.empresas e
            INNER JOIN public.usuarios_empresas ue
                ON ue.empresa_id = e.id
            WHERE ue.usuario_id = $1
                AND e.id = $2
                AND ue.activo = TRUE
                AND e.activo = TRUE
            LIMIT 1
        `, [
            req.usuario.id,
            empresaId
        ]);

        const empresa = resultado.rows[0];

        // VALIDAR AUTORIZACIÓN

        if (!empresa) {

            return res.status(403).json({
                error: "No tienes acceso a esta empresa."
            });

        }

        req.empresa = empresa;

        next();

    } catch (error) {

        console.error(
            "Error al verificar empresa:",
            error.message
        );

        return res.status(500).json({
            error: "Error al validar la empresa."
        });

    }

};

module.exports = {
    verificarEmpresa
};
