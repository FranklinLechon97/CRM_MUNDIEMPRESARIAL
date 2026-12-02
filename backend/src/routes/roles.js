
"use strict";

const express = require("express");
const pool = require("../db/pool");

const {
    autenticar
} = require("../middleware/autenticacion");

const router = express.Router();

// ==========================================
// CRM MUNDIEMPRESARIAL
// ADMINISTRACIÓN DE ROLES Y PERMISOS
// ==========================================

// ==========================================
// 1. VALIDAR ACCESO ADMINISTRATIVO
// ==========================================

function soloAdministrador(req, res, next) {

    if (req.usuario.rol !== "administrador") {

        return res.status(403).json({
            error: "No tiene autorización para administrar permisos."
        });

    }

    next();

}

// ==========================================
// 2. CONSULTAR MATRIZ DE ROLES Y PERMISOS
// ==========================================

router.get(
    "/permisos",
    autenticar,
    soloAdministrador,
    async (req, res) => {

        try {

            const resultado = await pool.query(`

                SELECT
                    p.id,
                    p.codigo,
                    p.nombre,
                    p.modulo,
                    p.descripcion,
                    p.activo,

                    COALESCE(
                        BOOL_OR(rp.permitido) FILTER (
                            WHERE rp.rol = 'administrador'
                        ),
                        FALSE
                    ) AS administrador,

                    COALESCE(
                        BOOL_OR(rp.permitido) FILTER (
                            WHERE rp.rol = 'supervisor'
                        ),
                        FALSE
                    ) AS supervisor,

                    COALESCE(
                        BOOL_OR(rp.permitido) FILTER (
                            WHERE rp.rol = 'asesor'
                        ),
                        FALSE
                    ) AS asesor

                FROM public.permisos p

                LEFT JOIN public.roles_permisos rp
                    ON rp.permiso_id = p.id

                GROUP BY
                    p.id,
                    p.codigo,
                    p.nombre,
                    p.modulo,
                    p.descripcion,
                    p.activo

                ORDER BY
                    p.modulo,
                    p.id

            `);

            return res.json({
                estado: "OK",
                total: resultado.rows.length,
                roles: [
                    "administrador",
                    "supervisor",
                    "asesor"
                ],
                permisos: resultado.rows
            });

        } catch (error) {

            console.error(
                "Error al consultar matriz de permisos:",
                error.message
            );

            return res.status(500).json({
                error: "No se pudo consultar la matriz de permisos."
            });

        }

    }
);

// ==========================================
// 3. ACTUALIZAR PERMISOS Y REGISTRAR AUDITORÍA
// ==========================================

router.put(
    "/permisos",
    autenticar,
    soloAdministrador,
    async (req, res) => {

        const { rol, codigo, permitido } = req.body || {};

        const rolesPermitidos = [
            "supervisor",
            "asesor"
        ];

        // VALIDAR ROL

        if (!rolesPermitidos.includes(rol)) {

            return res.status(400).json({
                error: "No se permite modificar los permisos de este rol."
            });

        }

        // VALIDAR CÓDIGO

        if (
            typeof codigo !== "string" ||
            codigo.trim().length === 0 ||
            codigo.length > 100
        ) {

            return res.status(400).json({
                error: "Código de permiso inválido."
            });

        }

        // VALIDAR ESTADO

        if (typeof permitido !== "boolean") {

            return res.status(400).json({
                error: "El permiso debe ser true o false."
            });

        }

        let client;

        try {

            client = await pool.connect();

            await client.query("BEGIN");

            // BLOQUEAR OPERACIONES CONCURRENTES
            // SOBRE EL MISMO PERMISO

            await client.query(`
                SELECT pg_advisory_xact_lock(
                    hashtext($1::text),
                    hashtext($2::text)
                )
            `, [
                "crm.roles_permisos",
                codigo.trim()
            ]);

            // CONSULTAR PERMISO

            const permiso = await client.query(`

                SELECT
                    id,
                    codigo,
                    nombre

                FROM public.permisos

                WHERE codigo = $1
                    AND activo = TRUE

            `, [codigo.trim()]);

            if (permiso.rowCount === 0) {

                await client.query("ROLLBACK");

                return res.status(404).json({
                    error: "El permiso no existe o está inactivo."
                });

            }

            const permisoId = permiso.rows[0].id;

            // CONSULTAR VALOR ANTERIOR

            const anterior = await client.query(`

                SELECT permitido

                FROM public.roles_permisos

                WHERE rol = $1
                    AND permiso_id = $2

                FOR UPDATE

            `, [
                rol,
                permisoId
            ]);

            const valorAnterior =
                anterior.rowCount > 0
                    ? anterior.rows[0].permitido
                    : null;

            // EVITAR CAMBIOS INNECESARIOS

            if (valorAnterior === permitido) {

                await client.query("COMMIT");

                return res.json({
                    estado: "OK",
                    mensaje: "El permiso ya tiene el estado solicitado.",
                    cambio: false,
                    permiso: {
                        rol,
                        codigo: codigo.trim(),
                        permitido
                    }
                });

            }

            // ACTUALIZAR PERMISO

            await client.query(`

                INSERT INTO public.roles_permisos (
                    rol,
                    permiso_id,
                    permitido,
                    creado_en
                )

                VALUES ($1, $2, $3, NOW())

                ON CONFLICT (rol, permiso_id)

                DO UPDATE SET
                    permitido = EXCLUDED.permitido

            `, [
                rol,
                permisoId,
                permitido
            ]);

            // REGISTRAR AUDITORÍA

            await client.query(`

                INSERT INTO public.auditoria_permisos (
                    usuario_id,
                    rol_afectado,
                    permiso_id,
                    codigo_permiso,
                    valor_anterior,
                    valor_nuevo,
                    fecha
                )

                VALUES (
                    $1,
                    $2,
                    $3,
                    $4,
                    $5,
                    $6,
                    NOW()
                )

            `, [
                req.usuario.id,
                rol,
                permisoId,
                codigo.trim(),
                valorAnterior,
                permitido
            ]);

            // CONFIRMAR TRANSACCIÓN

            await client.query("COMMIT");

            return res.json({
                estado: "OK",
                mensaje: "Permiso actualizado correctamente.",
                cambio: true,
                auditoria: true,
                permiso: {
                    rol,
                    codigo: codigo.trim(),
                    permitido
                }
            });

        } catch (error) {

            if (client) {

                try {

                    await client.query("ROLLBACK");

                } catch (rollbackError) {

                    console.error(
                        "Error al revertir transacción:",
                        rollbackError.message
                    );

                }

            }

            console.error(
                "Error al actualizar permiso:",
                error.message
            );

            return res.status(500).json({
                error: "No se pudo actualizar el permiso."
            });

        } finally {

            if (client) {
                client.release();
            }

        }

    }
);

// ==========================================
// 4. CONSULTAR HISTORIAL DE AUDITORÍA
// ==========================================

router.get(
    "/auditoria",
    autenticar,
    soloAdministrador,
    async (req, res) => {

        try {

            const resultado = await pool.query(`

                SELECT
                    a.id,
                    a.usuario_id,
                    u.nombre AS usuario,
                    a.rol_afectado,
                    a.permiso_id,
                    a.codigo_permiso,
                    p.nombre AS permiso,
                    p.modulo,
                    a.valor_anterior,
                    a.valor_nuevo,
                    a.fecha

                FROM public.auditoria_permisos a

                INNER JOIN public.usuarios u
                    ON u.id = a.usuario_id

                INNER JOIN public.permisos p
                    ON p.id = a.permiso_id

                ORDER BY
                    a.fecha DESC,
                    a.id DESC

                LIMIT 200

            `);

            return res.json({
                estado: "OK",
                total: resultado.rows.length,
                auditoria: resultado.rows
            });

        } catch (error) {

            console.error(
                "Error al consultar auditoría:",
                error.message
            );

            return res.status(500).json({
                error: "No se pudo consultar el historial de auditoría."
            });

        }

    }
);

// ==========================================
// EXPORTAR RUTAS
// ==========================================

module.exports = router;
