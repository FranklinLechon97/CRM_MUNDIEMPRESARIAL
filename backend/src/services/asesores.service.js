
"use strict";

// =====================================================
// CRM MUNDIEMPRESARIAL
// MODULO: SERVICIO DE ASESORES
// =====================================================

const pool = require("../db/pool");

// =====================================================
// ERRORES CONTROLADOS
// =====================================================

class ErrorServicio extends Error {

    constructor(status, mensaje) {
        super(mensaje);
        this.name = "ErrorServicio";
        this.status = status;
    }

}

// =====================================================
// TRANSACCIONES Y SEGURIDAD
// =====================================================

async function ejecutarOperacion(
    responsableId,
    versionSesion,
    permiso,
    escritura,
    operacion
) {

    const cliente = await pool.connect();

    try {

        if (escritura) {

            await cliente.query(
                "BEGIN ISOLATION LEVEL READ COMMITTED"
            );

            await cliente.query(`
    LOCK TABLE
        public.empresas,
        public.usuarios,
        public.usuarios_empresas,
        public.asesores
    IN SHARE ROW EXCLUSIVE MODE
`);

// SINCRONIZAR CAMBIOS CONCURRENTES DE PERMISOS

await cliente.query(`
    SELECT pg_advisory_xact_lock_shared(
        hashtext($1::text),
        hashtext($2::text)
    )
`, [
    "crm.roles_permisos",
    permiso
]);

        } else {

            await cliente.query(`
                BEGIN ISOLATION LEVEL REPEATABLE READ
                READ ONLY
            `);

        }

        const consulta = await cliente.query(`
            SELECT
                id,
                nombre,
                rol,
                activo,
                version_sesion
            FROM public.usuarios
            WHERE id = $1
        `, [responsableId]);

        const responsable = consulta.rows[0];

        if (
            !responsable ||
            responsable.activo !== true ||
            !versionSesion ||
            String(responsable.version_sesion) !==
                String(versionSesion)
        ) {

            throw new ErrorServicio(
                401,
                "La sesion ya no es valida. Inicie sesion nuevamente."
            );

        }

        if (
            !["administrador", "supervisor", "asesor"]
                .includes(responsable.rol)
        ) {
            throw new ErrorServicio(
                403,
                "Rol no autorizado."
            );
        }

        if (
            escritura &&
            !["administrador", "supervisor"]
                .includes(responsable.rol)
        ) {

            throw new ErrorServicio(
                403,
                "No tiene autorizacion para modificar asesores."
            );

        }

        const permisos = await cliente.query(`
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
        `, [responsable.rol, permiso]);

        if (!permisos.rows[0].autorizado) {

            throw new ErrorServicio(
                403,
                "No dispone del permiso requerido."
            );

        }

        const resultado = await operacion(
            cliente,
            responsable
        );

        await cliente.query("COMMIT");

        return resultado;

    } catch (error) {

        try {
            await cliente.query("ROLLBACK");
        } catch (errorRollback) {
            console.error(
                "[ASESORES ROLLBACK]",
                errorRollback.code || "ERROR"
            );
        }

        throw error;

    } finally {

        cliente.release();

    }

}

// =====================================================
// EMPRESAS AUTORIZADAS
// =====================================================

async function obtenerEmpresas(cliente, usuarioId) {

    const resultado = await cliente.query(`
        SELECT
            e.id,
            e.nombre,
            e.codigo
        FROM public.usuarios_empresas ue
        INNER JOIN public.empresas e
            ON e.id = ue.empresa_id
        WHERE ue.usuario_id = $1
        AND ue.activo = TRUE
        AND e.activo = TRUE
        ORDER BY e.nombre
    `, [usuarioId]);

    return resultado.rows;

}

// =====================================================
// VALIDAR AMBITO EMPRESARIAL
// =====================================================

async function puedeConsultar(
    cliente,
    responsable,
    usuarioId
) {

    if (responsable.rol === "administrador") {
        return true;
    }

    if (responsable.rol === "asesor") {
        return String(responsable.id) ===
            String(usuarioId);
    }

    const propias = await obtenerEmpresas(
        cliente,
        responsable.id
    );

    const objetivo = await obtenerEmpresas(
        cliente,
        usuarioId
    );

    const autorizadas = new Set(
        propias.map(e => String(e.id))
    );

    return objetivo.length > 0 &&
        objetivo.every(
            e => autorizadas.has(String(e.id))
        );

}

async function validarAmbito(
    cliente,
    responsable,
    usuarioId
) {

    const autorizado = await puedeConsultar(
        cliente,
        responsable,
        usuarioId
    );

    if (!autorizado) {

        throw new ErrorServicio(
            403,
            "El asesor no pertenece a su ambito autorizado."
        );

    }

}

// =====================================================
// CONSULTA BASE
// =====================================================

const CONSULTA_ASESORES = `
    SELECT
        a.id,
        a.usuario_id,
        a.codigo,
        a.telefono,
        a.observaciones,
        a.activo,
        a.creado_en,
        a.actualizado_en,
        u.nombre,
        u.correo,
        u.rol,
        u.activo AS usuario_activo
    FROM public.asesores a
    INNER JOIN public.usuarios u
        ON u.id = a.usuario_id
`;

// =====================================================
// COMPLETAR INFORMACION
// =====================================================

async function completarAsesor(cliente, asesor) {

    const empresas = await obtenerEmpresas(
        cliente,
        asesor.usuario_id
    );

    return {
        ...asesor,
        empresas,
        disponible_comercialmente:
            asesor.activo === true &&
            asesor.usuario_activo === true &&
            asesor.rol === "asesor" &&
            empresas.length > 0,
        clientes_asignados: null
    };

}

async function obtenerAsesor(cliente, asesorId) {

    const resultado = await cliente.query(`
        ${CONSULTA_ASESORES}
        WHERE a.id = $1
    `, [asesorId]);

    if (!resultado.rows[0]) {

        throw new ErrorServicio(
            404,
            "Asesor no encontrado."
        );

    }

    return resultado.rows[0];

}

// =====================================================
// AUDITORIA
// =====================================================

function datosAuditoria(asesor) {

    if (!asesor) return null;

    return {
        id: asesor.id,
        usuario_id: asesor.usuario_id,
        codigo: asesor.codigo,
        telefono: asesor.telefono,
        observaciones: asesor.observaciones,
        activo: asesor.activo
    };

}

async function registrarAuditoria(
    cliente,
    asesorId,
    responsableId,
    accion,
    anterior,
    nuevo
) {

    await cliente.query(`
        INSERT INTO public.auditoria_asesores (
            asesor_id,
            responsable_id,
            accion,
            datos_anteriores,
            datos_nuevos
        )
        VALUES ($1, $2, $3, $4::jsonb, $5::jsonb)
    `, [
        asesorId,
        responsableId,
        accion,
        anterior
            ? JSON.stringify(datosAuditoria(anterior))
            : null,
        JSON.stringify(datosAuditoria(nuevo))
    ]);

}

// =====================================================
// LISTAR ASESORES
// =====================================================

async function listarAsesores(
    responsableId,
    versionSesion
) {

    return ejecutarOperacion(
        responsableId,
        versionSesion,
        "asesores.ver",
        false,
        async (cliente, responsable) => {

            const resultado = await cliente.query(`
                ${CONSULTA_ASESORES}
                ORDER BY u.nombre, a.id
            `);

            const asesores = [];

            for (const asesor of resultado.rows) {

                if (await puedeConsultar(
                    cliente,
                    responsable,
                    asesor.usuario_id
                )) {

                    asesores.push(
                        await completarAsesor(
                            cliente,
                            asesor
                        )
                    );

                }

            }

            const activos = asesores.filter(
                a => a.disponible_comercialmente
            ).length;

            return {
                total: asesores.length,
                indicadores: {
                    total: asesores.length,
                    activos,
                    inactivos: asesores.length - activos,
                    clientes_asignados: null
                },
                asesores
            };

        }
    );

}

// =====================================================
// CONSULTAR ASESOR INDIVIDUAL
// =====================================================

async function consultarAsesor(
    responsableId,
    versionSesion,
    asesorId
) {

    return ejecutarOperacion(
        responsableId,
        versionSesion,
        "asesores.ver",
        false,
        async (cliente, responsable) => {

            const asesor = await obtenerAsesor(
                cliente,
                asesorId
            );

            await validarAmbito(
                cliente,
                responsable,
                asesor.usuario_id
            );

            return {
                asesor: await completarAsesor(
                    cliente,
                    asesor
                )
            };

        }
    );

}

// =====================================================
// USUARIOS DISPONIBLES PARA REGISTRO
// =====================================================

async function listarDisponibles(
    responsableId,
    versionSesion
) {

    return ejecutarOperacion(
        responsableId,
        versionSesion,
        "asesores.crear",
        false,
        async (cliente, responsable) => {

            if (
                !["administrador", "supervisor"]
                    .includes(responsable.rol)
            ) {
                throw new ErrorServicio(
                    403,
                    "Operacion no autorizada."
                );
            }

            const resultado = await cliente.query(`
                SELECT
                    u.id,
                    u.nombre,
                    u.correo
                FROM public.usuarios u
                WHERE u.rol = 'asesor'
                AND u.activo = TRUE
                AND NOT EXISTS (
                    SELECT 1
                    FROM public.asesores a
                    WHERE a.usuario_id = u.id
                )
                ORDER BY u.nombre
            `);

            const usuarios = [];

            for (const usuario of resultado.rows) {

                if (!await puedeConsultar(
                    cliente,
                    responsable,
                    usuario.id
                )) {
                    continue;
                }

                const empresas = await obtenerEmpresas(
                    cliente,
                    usuario.id
                );

                if (empresas.length > 0) {

                    usuarios.push({
                        ...usuario,
                        empresas
                    });

                }

            }

            return {
                total: usuarios.length,
                usuarios
            };

        }
    );

}

// =====================================================
// CREAR ASESOR
// =====================================================

async function crearAsesor(
    responsableId,
    versionSesion,
    datos
) {

    return ejecutarOperacion(
        responsableId,
        versionSesion,
        "asesores.crear",
        true,
        async (cliente, responsable) => {

            const consulta = await cliente.query(`
                SELECT id, rol, activo
                FROM public.usuarios
                WHERE id = $1
            `, [datos.usuario_id]);

            const usuario = consulta.rows[0];

            if (
                !usuario ||
                usuario.rol !== "asesor" ||
                usuario.activo !== true
            ) {

                throw new ErrorServicio(
                    400,
                    "Seleccione un usuario activo con rol asesor."
                );

            }

            await validarAmbito(
                cliente,
                responsable,
                usuario.id
            );

            const empresas = await obtenerEmpresas(
                cliente,
                usuario.id
            );

            if (!empresas.length) {

                throw new ErrorServicio(
                    409,
                    "El usuario no tiene empresas activas autorizadas."
                );

            }

            const duplicado = await cliente.query(`
                SELECT id
                FROM public.asesores
                WHERE usuario_id = $1
            `, [usuario.id]);

            if (duplicado.rowCount > 0) {

                throw new ErrorServicio(
                    409,
                    "El usuario ya tiene un perfil comercial."
                );

            }

            const resultado = await cliente.query(`
                INSERT INTO public.asesores (
                    usuario_id,
                    telefono,
                    observaciones
                )
                VALUES ($1, $2, $3)
                RETURNING id
            `, [
                usuario.id,
                datos.telefono,
                datos.observaciones
            ]);

            const asesor = await obtenerAsesor(
                cliente,
                resultado.rows[0].id
            );

            await registrarAuditoria(
                cliente,
                asesor.id,
                responsable.id,
                "CREACION",
                null,
                asesor
            );

            return {
                mensaje: "Asesor registrado correctamente.",
                asesor: await completarAsesor(
                    cliente,
                    asesor
                )
            };

        }
    );

}

// =====================================================
// EDITAR ASESOR
// =====================================================

async function editarAsesor(
    responsableId,
    versionSesion,
    asesorId,
    datos
) {

    return ejecutarOperacion(
        responsableId,
        versionSesion,
        "asesores.editar",
        true,
        async (cliente, responsable) => {

            const anterior = await obtenerAsesor(
                cliente,
                asesorId
            );

            await validarAmbito(
                cliente,
                responsable,
                anterior.usuario_id
            );

            if (anterior.rol !== "asesor") {

                throw new ErrorServicio(
                    409,
                    "El usuario asociado ya no tiene rol asesor."
                );

            }

            if (
                anterior.telefono === datos.telefono &&
                anterior.observaciones === datos.observaciones
            ) {

                return {
                    mensaje: "No se encontraron cambios.",
                    asesor: await completarAsesor(
                        cliente,
                        anterior
                    )
                };

            }

            await cliente.query(`
                UPDATE public.asesores
                SET
                    telefono = $1,
                    observaciones = $2,
                    actualizado_en = NOW()
                WHERE id = $3
            `, [
                datos.telefono,
                datos.observaciones,
                asesorId
            ]);

            const nuevo = await obtenerAsesor(
                cliente,
                asesorId
            );

            await registrarAuditoria(
                cliente,
                asesorId,
                responsable.id,
                "EDICION",
                anterior,
                nuevo
            );

            return {
                mensaje: "Asesor actualizado correctamente.",
                asesor: await completarAsesor(
                    cliente,
                    nuevo
                )
            };

        }
    );

}

// =====================================================
// ACTIVAR E INACTIVAR ASESOR
// =====================================================

async function cambiarEstado(
    responsableId,
    versionSesion,
    asesorId,
    activo
) {

    return ejecutarOperacion(
        responsableId,
        versionSesion,
        "asesores.estado",
        true,
        async (cliente, responsable) => {

            const anterior = await obtenerAsesor(
                cliente,
                asesorId
            );

            await validarAmbito(
                cliente,
                responsable,
                anterior.usuario_id
            );

            if (activo) {

                const empresas = await obtenerEmpresas(
                    cliente,
                    anterior.usuario_id
                );

                if (
                    anterior.rol !== "asesor" ||
                    !anterior.usuario_activo ||
                    empresas.length === 0
                ) {

                    throw new ErrorServicio(
                        409,
                        "El usuario debe estar activo, tener rol asesor y empresas autorizadas."
                    );

                }

            }

            if (anterior.activo === activo) {

                return {
                    mensaje: "No se encontraron cambios.",
                    asesor: await completarAsesor(
                        cliente,
                        anterior
                    )
                };

            }

            await cliente.query(`
                UPDATE public.asesores
                SET
                    activo = $1,
                    actualizado_en = NOW()
                WHERE id = $2
            `, [activo, asesorId]);

            const nuevo = await obtenerAsesor(
                cliente,
                asesorId
            );

            await registrarAuditoria(
                cliente,
                asesorId,
                responsable.id,
                activo ? "ACTIVACION" : "INACTIVACION",
                anterior,
                nuevo
            );

            return {
                mensaje: activo
                    ? "Asesor activado correctamente."
                    : "Asesor inactivado correctamente.",
                asesor: await completarAsesor(
                    cliente,
                    nuevo
                )
            };

        }
    );

}

// =====================================================
// CONSULTAR AUDITORIA
// =====================================================

async function consultarAuditoria(
    responsableId,
    versionSesion
) {

    return ejecutarOperacion(
        responsableId,
        versionSesion,
        "asesores.ver",
        false,
        async (cliente, responsable) => {

            if (responsable.rol !== "administrador") {

                throw new ErrorServicio(
                    403,
                    "La auditoria es exclusiva del administrador."
                );

            }

            const resultado = await cliente.query(`
                SELECT
                    au.id,
                    au.asesor_id,
                    au.responsable_id,
                    au.accion,
                    au.datos_anteriores,
                    au.datos_nuevos,
                    au.creado_en,
                    a.codigo AS codigo_asesor,
                    u.nombre AS asesor_nombre,
                    r.nombre AS responsable_nombre
                FROM public.auditoria_asesores au
                INNER JOIN public.asesores a
                    ON a.id = au.asesor_id
                INNER JOIN public.usuarios u
                    ON u.id = a.usuario_id
                INNER JOIN public.usuarios r
                    ON r.id = au.responsable_id
                ORDER BY au.creado_en DESC, au.id DESC
                LIMIT 100
            `);

            return {
                total: resultado.rows.length,
                auditoria: resultado.rows
            };

        }
    );

}

// =====================================================
// EXPORTACIONES
// =====================================================

module.exports = {
    ErrorServicio,
    listarAsesores,
    consultarAsesor,
    listarDisponibles,
    crearAsesor,
    editarAsesor,
    cambiarEstado,
    consultarAuditoria
};
