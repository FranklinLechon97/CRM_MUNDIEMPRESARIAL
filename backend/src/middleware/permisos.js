
"use strict";

const pool = require("../db/pool");

// ==========================================
// CRM EMPRESARIAL
// MIDDLEWARE DE PERMISOS DINÁMICOS
// ==========================================

const verificarPermiso = (codigoPermiso) => {

    return async (req, res, next) => {

        try {

            // VALIDAR AUTENTICACIÓN

            if (!req.usuario) {

                return res.status(401).json({
                    error: "Usuario no autenticado."
                });

            }

            // CONSULTAR PERMISO DEL ROL

            const resultado = await pool.query(`
                SELECT EXISTS (
                    SELECT 1
                    FROM public.roles_permisos rp
                    INNER JOIN public.permisos p
                        ON p.id = rp.permiso_id
                    WHERE rp.rol = $1
                        AND p.codigo = $2
                        AND rp.permitido = TRUE
                        AND p.activo = TRUE
                ) AS autorizado
            `, [
                req.usuario.rol,
                codigoPermiso
            ]);

            const autorizado =
                resultado.rows[0]?.autorizado === true;

            // VALIDAR AUTORIZACIÓN

            if (!autorizado) {

                return res.status(403).json({
                    error: "No tienes permisos para realizar esta acción."
                });

            }

            next();

        } catch (error) {

            console.error(
                "Error al verificar permiso:",
                error.message
            );

            return res.status(500).json({
                error: "Error al verificar los permisos."
            });

        }

    };

};

module.exports = {
    verificarPermiso
};
