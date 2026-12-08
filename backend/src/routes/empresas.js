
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
    // PROTEGER CÓDIGOS RESERVADOS DEL SISTEMA

if (codigo.trim().toLowerCase() === "general") {

    return {
        error: "El código general está reservado para la vista corporativa del sistema."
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
// REGISTRAR AUDITORÍA DE EMPRESAS
// =====================================================

async function registrarAuditoriaEmpresa(
    cliente,
    empresaId,
    usuarioId,
    accion,
    datosAnteriores,
    datosNuevos
) {

    await cliente.query(`
        INSERT INTO public.auditoria_empresas (
            empresa_id,
            usuario_id,
            accion,
            datos_anteriores,
            datos_nuevos
        )
        VALUES ($1, $2, $3, $4::jsonb, $5::jsonb)
    `, [
        empresaId,
        usuarioId,
        accion,
        datosAnteriores === null
            ? null
            : JSON.stringify(datosAnteriores),
        JSON.stringify(datosNuevos)
    ]);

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
// CONSULTAR HISTORIAL DE AUDITORÍA EMPRESARIAL
// =====================================================

router.get(
    "/auditoria",
    autenticar,
    async (req, res) => {

        // ACCESO EXCLUSIVO DEL ADMINISTRADOR

        if (req.usuario.rol !== "administrador") {

            return res.status(403).json({
                error: "No tienes permisos para consultar la auditoría empresarial."
            });

        }

        try {

            const resultado = await pool.query(`
                SELECT
                    a.id,
                    a.empresa_id,
                    e.nombre AS empresa,
                    e.codigo AS codigo_empresa,
                    a.usuario_id,
                    u.nombre AS usuario,
                    a.accion,
                    a.datos_anteriores,
                    a.datos_nuevos,
                    a.creado_en
                FROM public.auditoria_empresas a
                INNER JOIN public.empresas e
                    ON e.id = a.empresa_id
                INNER JOIN public.usuarios u
                    ON u.id = a.usuario_id
                ORDER BY
                    a.creado_en DESC,
                    a.id DESC
                LIMIT 100
            `);

            return res.json({
                estado: "OK",
                total: resultado.rowCount,
                auditoria: resultado.rows
            });

        } catch (error) {

            console.error(
                "Error al consultar auditoría empresarial:",
                error.message
            );

            return res.status(500).json({
                error: "No se pudo consultar la auditoría empresarial."
            });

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
// REGISTRAR EMPRESA Y ASIGNAR ACCESOS AUTOMÁTICOS
// =====================================================

router.post(
    "/",
    autenticar,
    verificarPermiso("empresas.crear"),
    async (req, res) => {

        const validacion = validarEmpresa(req.body || {});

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

        let cliente;

        try {

            cliente = await pool.connect();

            // INICIAR TRANSACCIÓN

            await cliente.query("BEGIN");

            // REGISTRAR NUEVA EMPRESA

            const resultado = await cliente.query(`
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

            const empresa = resultado.rows[0];

            // ASIGNAR ADMINISTRADORES ACTIVOS
            // Y AL SUPERVISOR QUE REGISTRA LA EMPRESA

            const asignaciones = await cliente.query(`
                INSERT INTO public.usuarios_empresas (
                    usuario_id,
                    empresa_id,
                    activo
                )
                SELECT
                    u.id,
                    $1,
                    TRUE
                FROM public.usuarios u
                WHERE u.activo = TRUE
                    AND (
                        u.rol = 'administrador'
                        OR (
                            u.id = $2
                            AND u.rol = 'supervisor'
                        )
                    )
                ON CONFLICT (usuario_id, empresa_id)
                DO NOTHING
                RETURNING usuario_id
            `, [
                empresa.id,
                req.usuario.id
            ]);

            // CONFIRMAR QUE EL CREADOR TENGA ACCESO

            const creadorAsignado = asignaciones.rows.some(
                fila =>
                    String(fila.usuario_id) ===
                    String(req.usuario.id)
            );

            if (!creadorAsignado) {
                throw new Error(
                    "No se pudo asignar acceso al creador."
                );
            }

            // REGISTRAR AUDITORÍA DE CREACIÓN

await registrarAuditoriaEmpresa(
    cliente,
    empresa.id,
    req.usuario.id,
    "CREACION",
    null,
    empresa
);

// CONFIRMAR TRANSACCIÓN

await cliente.query("COMMIT");

            return res.status(201).json({
                estado: "OK",
                mensaje: "Empresa registrada correctamente.",
                empresa,
                usuarios_asignados: asignaciones.rowCount
            });

        } catch (error) {

            // REVERTIR OPERACIÓN SI OCURRE UN ERROR

            if (cliente) {

                try {

                    await cliente.query("ROLLBACK");

                } catch (errorRollback) {

                    console.error(
                        "Error al revertir transacción:",
                        errorRollback.message
                    );

                }

            }

            console.error(
                "Error al registrar empresa:",
                error.message
            );

            if (error.code === "23505") {

                return res.status(409).json({
                    error: "Ya existe una empresa con ese código."
                });

            }

            return res.status(500).json({
                error: "No se pudo registrar la empresa."
            });

        } finally {

            if (cliente) {
                cliente.release();
            }

        }

    }
);



// =====================================================
// EDITAR EMPRESA CON AUDITORÍA
// =====================================================

router.put(
    "/:id",
    autenticar,
    verificarPermiso("empresas.editar"),
    async (req, res) => {

        const { id } = req.params;

        if (!validarId(id)) {
            return res.status(400).json({
                error: "Identificador de empresa inválido."
            });
        }

        const validacion = validarEmpresa(req.body || {});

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

        let cliente;

        try {

            cliente = await pool.connect();

            await cliente.query("BEGIN");

            // CONSULTAR INFORMACIÓN ANTERIOR

            const consulta = await cliente.query(`
                SELECT ${CAMPOS}
                FROM public.empresas
                WHERE id = $1
                FOR UPDATE
            `, [id]);

            const empresaAnterior = consulta.rows[0];

            if (!empresaAnterior) {

                await cliente.query("ROLLBACK");

                return res.status(404).json({
                    error: "La empresa no existe."
                });

            }

            // PROTEGER CÓDIGO EMPRESARIAL

            if (empresaAnterior.codigo !== codigo) {

                await cliente.query("ROLLBACK");

                return res.status(409).json({
                    error: "No se permite modificar el código empresarial."
                });

            }

            // EVITAR ACTUALIZACIONES SIN CAMBIOS

            const sinCambios =
                empresaAnterior.nombre === nombre &&
                empresaAnterior.descripcion === descripcion &&
                empresaAnterior.logo === logo &&
                empresaAnterior.color === color;

            if (sinCambios) {

                await cliente.query("COMMIT");

                return res.json({
                    estado: "OK",
                    mensaje: "No se encontraron cambios.",
                    empresa: empresaAnterior
                });

            }

            // ACTUALIZAR INFORMACIÓN EMPRESARIAL

            const resultado = await cliente.query(`
                UPDATE public.empresas
                SET
                    nombre = $1,
                    descripcion = $2,
                    logo = $3,
                    color = $4,
                    actualizado_en = NOW()
                WHERE id = $5
                RETURNING ${CAMPOS}
            `, [
                nombre,
                descripcion,
                logo,
                color,
                id
            ]);

            const empresaNueva = resultado.rows[0];

            // REGISTRAR AUDITORÍA DE EDICIÓN

            await registrarAuditoriaEmpresa(
                cliente,
                id,
                req.usuario.id,
                "EDICION",
                empresaAnterior,
                empresaNueva
            );

            // CONFIRMAR TRANSACCIÓN

            await cliente.query("COMMIT");

            return res.json({
                estado: "OK",
                mensaje: "Empresa actualizada correctamente.",
                empresa: empresaNueva
            });

        } catch (error) {

            if (cliente) {

                try {

                    await cliente.query("ROLLBACK");

                } catch (errorRollback) {

                    console.error(
                        "Error al revertir edición:",
                        errorRollback.message
                    );

                }

            }

            console.error(
                "Error al editar empresa:",
                error.message
            );

            return res.status(500).json({
                error: "No se pudo actualizar la empresa."
            });

        } finally {

            if (cliente) {
                cliente.release();
            }

        }

    }
);



// =====================================================
// ACTIVAR / INACTIVAR EMPRESA CON PROTECCIÓN DE ACCESOS
// =====================================================

router.patch(
    "/:id/estado",
    autenticar,
    verificarPermiso("empresas.estado"),
    async (req, res) => {

        const { id } = req.params;
        const { activo } = req.body || {};

        // VALIDAR IDENTIFICADOR

        if (!validarId(id)) {
            return res.status(400).json({
                error: "Identificador de empresa inválido."
            });
        }

        // VALIDAR ESTADO

        if (typeof activo !== "boolean") {
            return res.status(400).json({
                error: "El estado debe ser verdadero o falso."
            });
        }

        let cliente;

        try {

            cliente = await pool.connect();

            await cliente.query("BEGIN");

            // PROTEGER OPERACIONES SIMULTÁNEAS

            await cliente.query(`
                LOCK TABLE
                    public.empresas,
                    public.usuarios,
                    public.usuarios_empresas
                IN SHARE ROW EXCLUSIVE MODE
            `);

            // CONSULTAR EMPRESA ACTUAL

            const consulta = await cliente.query(`
                SELECT ${CAMPOS}
                FROM public.empresas
                WHERE id = $1
                FOR UPDATE
            `, [id]);

            const empresa = consulta.rows[0];

            if (!empresa) {

                await cliente.query("ROLLBACK");

                return res.status(404).json({
                    error: "La empresa no existe."
                });

            }

            // EVITAR ACTUALIZACIONES INNECESARIAS

            if (empresa.activo === activo) {

                await cliente.query("COMMIT");

                return res.json({
                    estado: "OK",
                    mensaje: "La empresa ya tiene el estado solicitado.",
                    empresa
                });

            }

            // VALIDACIONES PARA INACTIVACIÓN

            if (activo === false) {

                // PROTEGER LA ÚLTIMA EMPRESA ACTIVA

                const restantes = await cliente.query(`
                    SELECT COUNT(*)::integer AS total
                    FROM public.empresas
                    WHERE activo = TRUE
                        AND id <> $1
                `, [id]);

                if (restantes.rows[0].total === 0) {

                    await cliente.query("ROLLBACK");

                    return res.status(409).json({
                        error: "No puedes inactivar la última empresa activa del sistema."
                    });

                }

                // VERIFICAR USUARIOS QUE PERDERÍAN
                // TODOS SUS ACCESOS EMPRESARIALES

                const afectados = await cliente.query(`
                    SELECT COUNT(*)::integer AS total
                    FROM public.usuarios u
                    INNER JOIN public.usuarios_empresas ue
                        ON ue.usuario_id = u.id
                    WHERE u.activo = TRUE
                        AND ue.activo = TRUE
                        AND ue.empresa_id = $1
                        AND NOT EXISTS (
                            SELECT 1
                            FROM public.usuarios_empresas ue2
                            INNER JOIN public.empresas e2
                                ON e2.id = ue2.empresa_id
                            WHERE ue2.usuario_id = u.id
                                AND ue2.activo = TRUE
                                AND e2.activo = TRUE
                                AND e2.id <> $1
                        )
                `, [id]);

                const totalAfectados =
                    afectados.rows[0].total;

                if (totalAfectados > 0) {

                    await cliente.query("ROLLBACK");

                    return res.status(409).json({
                        error: `No se puede inactivar la empresa. ${totalAfectados} usuario(s) activo(s) quedarían sin acceso empresarial.`,
                        usuarios_afectados: totalAfectados
                    });

                }

            }


// ACTUALIZAR ESTADO DE LA EMPRESA

const resultado = await cliente.query(`
    UPDATE public.empresas
    SET
        activo = $1,
        actualizado_en = NOW()
    WHERE id = $2
    RETURNING ${CAMPOS}
`, [
    activo,
    id
]);

// REGISTRAR AUDITORÍA DEL CAMBIO DE ESTADO

await registrarAuditoriaEmpresa(
    cliente,
    id,
    req.usuario.id,
    activo ? "ACTIVACION" : "INACTIVACION",
    empresa,
    resultado.rows[0]
);

// CONFIRMAR TRANSACCIÓN

await cliente.query("COMMIT");


            return res.json({
                estado: "OK",
                mensaje: activo
                    ? "Empresa activada correctamente."
                    : "Empresa inactivada correctamente.",
                empresa: resultado.rows[0]
            });

        } catch (error) {
            if (cliente) {
                try {
                    await cliente.query("ROLLBACK");
                } catch (errorRollback) {
                    console.error("Error al revertir cambio de estado:", errorRollback.message);
                }
            }
            return manejarError(res, error);
        } finally {
            if (cliente) cliente.release();
        }
    }
);

// =====================================================
// 11. EXPORTAR RUTAS
// =====================================================

module.exports = router;
