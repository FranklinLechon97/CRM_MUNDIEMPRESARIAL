
"use strict";

// =====================================================
// CRM MUNDIEMPRESARIAL
// MÓDULO DE GESTIÓN DE EMPRESAS
// =====================================================

const express = require("express");

const pool = require("../db/pool");

const {
    autenticar
} = require("../middleware/autenticacion");

const {
    verificarPermiso
} = require("../middleware/permisos");

const router = express.Router();

// =====================================================
// 1. CAMPOS AUTORIZADOS
// =====================================================

const CAMPOS = `
    id,
    nombre,
    codigo,
    descripcion,
    logo,
    color,
    activo,
    creado_en,
    actualizado_en
`;

// =====================================================
// 2. VALIDAR ACCESO ADMINISTRATIVO
// =====================================================

async function accesoEmpresas(req, res, next) {

    try {

        const resultado = await pool.query(`
            SELECT EXISTS (
                SELECT 1
                FROM public.roles_permisos rp
                INNER JOIN public.permisos p
                    ON p.id = rp.permiso_id
                WHERE rp.rol = $1
                  AND rp.permitido = TRUE
                  AND p.activo = TRUE
                  AND p.codigo IN (
                      'empresas.crear',
                      'empresas.editar',
                      'empresas.estado'
                  )
            ) AS autorizado
        `, [req.usuario.rol]);

        if (!resultado.rows[0].autorizado) {

            return res.status(403).json({
                error: "No tienes acceso a la gestión de empresas."
            });

        }

        next();

    } catch (error) {

        console.error(
            "Error al verificar acceso a empresas:",
            error.message
        );

        return res.status(500).json({
            error: "Error interno del servidor."
        });

    }

}

// =====================================================
// 3. VALIDAR IDENTIFICADOR
// =====================================================

function validarId(id) {

    return typeof id === "string" &&
        /^[1-9]\d{0,18}$/.test(id) &&
        BigInt(id) <= 9223372036854775807n;

}

// =====================================================
// 4. VALIDAR INFORMACIÓN DE EMPRESA
// =====================================================

function validarEmpresa(body) {

    const {
        nombre,
        codigo,
        descripcion,
        logo,
        color
    } = body || {};

    if (
        typeof nombre !== "string" ||
        nombre.trim().length < 2 ||
        nombre.trim().length > 150
    ) {

        return {
            error: "El nombre debe contener entre 2 y 150 caracteres."
        };

    }

    if (
        typeof codigo !== "string" ||
        !/^[a-z0-9_-]{2,50}$/.test(
            codigo.trim().toLowerCase()
        )
    ) {

        return {
            error: "El código debe contener entre 2 y 50 caracteres alfanuméricos, guiones o guiones bajos."
        };

    }

    if (
        descripcion != null &&
        (
            typeof descripcion !== "string" ||
            descripcion.length > 2000
        )
    ) {

        return {
            error: "La descripción no puede superar los 2000 caracteres."
        };

    }

    if (
        logo != null &&
        (
            typeof logo !== "string" ||
            logo.length > 255
        )
    ) {

        return {
            error: "El logo no es válido."
        };

    }

    if (
        color != null &&
        color !== "" &&
        (
            typeof color !== "string" ||
            !/^#[0-9a-fA-F]{6}$/.test(color)
        )
    ) {

        return {
            error: "El color debe tener formato hexadecimal. Ejemplo: #2563eb."
        };

    }

    return {

        datos: {

            nombre: nombre.trim(),

            codigo: codigo.trim().toLowerCase(),

            descripcion: descripcion?.trim() || null,

            logo: logo?.trim() || null,

            color: color || "#2563eb"

        }

    };

}

// =====================================================
// 5. MANEJO GENERAL DE ERRORES
// =====================================================

function manejarError(res, error) {

    console.error(
        "Error en módulo de empresas:",
        error.message
    );

    if (error.code === "23505") {

        return res.status(409).json({
            error: "Ya existe una empresa con información duplicada."
        });

    }

    return res.status(500).json({
        error: "Error interno del servidor."
    });

}

// =====================================================
// 6. LISTAR EMPRESAS
// GET /api/empresas
// =====================================================

router.get(
    "/",
    autenticar,
    accesoEmpresas,
    async (req, res) => {

        try {

            const resultado = await pool.query(`
                SELECT ${CAMPOS}
                FROM public.empresas
                ORDER BY nombre ASC
            `);

            const empresas = resultado.rows;

            const activas = empresas.filter(
                empresa => empresa.activo === true
            ).length;

            return res.json({

                estado: "OK",

                total: empresas.length,

                activas,

                inactivas: empresas.length - activas,

                empresas

            });

        } catch (error) {

            return manejarError(res, error);

        }

    }
);

// =====================================================
// 7. CONSULTAR EMPRESA POR ID
// GET /api/empresas/:id
// =====================================================

router.get(
    "/:id",
    autenticar,
    accesoEmpresas,
    async (req, res) => {

        try {

            const { id } = req.params;

            if (!validarId(id)) {

                return res.status(400).json({
                    error: "Identificador de empresa no válido."
                });

            }

            const resultado = await pool.query(`
                SELECT ${CAMPOS}
                FROM public.empresas
                WHERE id = $1
            `, [id]);

            if (resultado.rowCount === 0) {

                return res.status(404).json({
                    error: "Empresa no encontrada."
                });

            }

            return res.json({

                estado: "OK",

                empresa: resultado.rows[0]

            });

        } catch (error) {

            return manejarError(res, error);

        }

    }
);

// =====================================================
// 8. REGISTRAR EMPRESA
// POST /api/empresas
// =====================================================

router.post(
    "/",
    autenticar,
    verificarPermiso("empresas.crear"),
    async (req, res) => {

        try {

            const validacion = validarEmpresa(req.body);

            if (validacion.error) {

                return res.status(400).json({
                    error: validacion.error
                });

            }

            const {
                nombre,
                codigo,
                descripcion,
                logo,
                color
            } = validacion.datos;

            const resultado = await pool.query(`
                INSERT INTO public.empresas (
                    nombre,
                    codigo,
                    descripcion,
                    logo,
                    color,
                    activo
                )
                VALUES ($1, $2, $3, $4, $5, TRUE)
                RETURNING ${CAMPOS}
            `, [
                nombre,
                codigo,
                descripcion,
                logo,
                color
            ]);

            return res.status(201).json({

                estado: "OK",

                mensaje: "Empresa registrada correctamente.",

                empresa: resultado.rows[0]

            });

        } catch (error) {

            return manejarError(res, error);

        }

    }
);

// =====================================================
// 9. EDITAR EMPRESA
// PUT /api/empresas/:id
// =====================================================

router.put(
    "/:id",
    autenticar,
    verificarPermiso("empresas.editar"),
    async (req, res) => {

        try {

            const { id } = req.params;

            if (!validarId(id)) {

                return res.status(400).json({
                    error: "Identificador de empresa no válido."
                });

            }

            const validacion = validarEmpresa(req.body);

            if (validacion.error) {

                return res.status(400).json({
                    error: validacion.error
                });

            }

            const {
                nombre,
                codigo,
                descripcion,
                logo,
                color
            } = validacion.datos;

            const resultado = await pool.query(`
                UPDATE public.empresas
                SET
                    nombre = $1,
                    descripcion = $2,
                    logo = $3,
                    color = $4,
                    actualizado_en = NOW()
                WHERE id = $5
                  AND codigo = $6
                RETURNING ${CAMPOS}
            `, [
                nombre,
                descripcion,
                logo,
                color,
                id,
                codigo
            ]);

            if (resultado.rowCount === 0) {

                return res.status(409).json({
                    error: "La empresa no existe o se intentó modificar su código."
                });

            }

            return res.json({

                estado: "OK",

                mensaje: "Empresa actualizada correctamente.",

                empresa: resultado.rows[0]

            });

        } catch (error) {

            return manejarError(res, error);

        }

    }
);

// =====================================================
// 10. ACTIVAR O INACTIVAR EMPRESA
// PATCH /api/empresas/:id/estado
// =====================================================

router.patch(
    "/:id/estado",
    autenticar,
    verificarPermiso("empresas.estado"),
    async (req, res) => {

        try {

            const { id } = req.params;

            const { activo } = req.body || {};

            if (!validarId(id)) {

                return res.status(400).json({
                    error: "Identificador de empresa no válido."
                });

            }

            if (typeof activo !== "boolean") {

                return res.status(400).json({
                    error: "El estado debe ser verdadero o falso."
                });

            }

            const resultado = await pool.query(`
                UPDATE public.empresas
                SET
                    activo = $1,
                    actualizado_en = NOW()
                WHERE id = $2
                RETURNING ${CAMPOS}
            `, [activo, id]);

            if (resultado.rowCount === 0) {

                return res.status(404).json({
                    error: "Empresa no encontrada."
                });

            }

            return res.json({

                estado: "OK",

                mensaje: activo
                    ? "Empresa activada correctamente."
                    : "Empresa inactivada correctamente.",

                empresa: resultado.rows[0]

            });

        } catch (error) {

            return manejarError(res, error);

        }

    }
);

// =====================================================
// 11. EXPORTAR RUTAS
// =====================================================

module.exports = router;
