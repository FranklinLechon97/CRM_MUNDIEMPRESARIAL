"use strict";

// =====================================================
// CRM MUNDIEMPRESARIAL
// MODULO: SERVICIO DE USUARIOS
// =====================================================

const bcrypt = require("bcrypt");
const pool = require("../db/pool");

const {
    puedeGestionarRol,
    validarRol
} = require("../validators/usuarios.validator");

// =====================================================
// CONSTANTES
// =====================================================

const BCRYPT_ROUNDS = 12;

const CAMPOS_USUARIO = `
    id,
    nombre,
    correo,
    rol,
    activo,
    creado_en,
    actualizado_en
`;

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
// ADMINISTRAR TRANSACCIONES
// =====================================================


async function ejecutarTransaccion(
    responsableId,
    versionSesion,
    operacion
) {

    const cliente = await pool.connect();

    try {

        await cliente.query("BEGIN ISOLATION LEVEL READ COMMITTED");

        await cliente.query(`
            LOCK TABLE
                public.empresas,
                public.usuarios,
                public.usuarios_empresas
            IN SHARE ROW EXCLUSIVE MODE
        `);

        // REVALIDAR SESION DESPUES DEL BLOQUEO

        const consultaSesion = await cliente.query(`
            SELECT
                id,
                activo,
                version_sesion
            FROM public.usuarios
            WHERE id = $1
        `, [responsableId]);

        const usuarioSesion = consultaSesion.rows[0];

        if (
            !usuarioSesion ||
            usuarioSesion.activo !== true ||
            !versionSesion ||
            String(usuarioSesion.version_sesion) !==
                String(versionSesion)
        ) {

            throw new ErrorServicio(
                401,
                "La sesion ya no es valida. Inicie sesion nuevamente."
            );

        }

        // EJECUTAR OPERACION AUTORIZADA

        const resultado = await operacion(cliente);

        await cliente.query("COMMIT");

        return resultado;

    } catch (error) {

        try {

            await cliente.query("ROLLBACK");

        } catch (errorRollback) {

            console.error(
                "[USUARIOS ROLLBACK]",
                errorRollback.code || "ERROR"
            );

        }

        throw error;

    } finally {

        cliente.release();

    }

}


// =====================================================
// VALIDAR RESPONSABLE Y PERMISOS
// =====================================================

async function obtenerResponsable(
    cliente,
    responsableId,
    permisosRequeridos
) {

    const consulta = await cliente.query(
        `
        SELECT id, nombre, correo, rol, activo
        FROM public.usuarios
        WHERE id = $1
        `,
        [responsableId]
    );

    const responsable = consulta.rows[0];

    if (
        !responsable ||
        !responsable.activo ||
        !["administrador", "supervisor"]
            .includes(responsable.rol)
    ) {

        throw new ErrorServicio(
            403,
            "Responsable no autorizado."
        );

    }

    const permisos = await cliente.query(
        `
        SELECT COUNT(DISTINCT p.codigo)::int AS total

        FROM public.roles_permisos rp

        INNER JOIN public.permisos p
            ON p.id = rp.permiso_id

        WHERE rp.rol = $1
        AND p.codigo = ANY($2::text[])
        AND rp.permitido = TRUE
        AND p.activo = TRUE
        `,
        [
            responsable.rol,
            permisosRequeridos
        ]
    );

    if (
        permisos.rows[0].total !==
        permisosRequeridos.length
    ) {

        throw new ErrorServicio(
            403,
            "No dispone de los permisos requeridos."
        );

    }

    return responsable;

}

// =====================================================
// CONSULTAR EMPRESAS AUTORIZADAS
// =====================================================

async function obtenerEmpresasAutorizadas(
    cliente,
    usuarioId
) {

    const resultado = await cliente.query(
        `
        SELECT
            e.id,
            e.nombre,
            e.codigo,
            e.color

        FROM public.usuarios_empresas ue

        INNER JOIN public.empresas e
            ON e.id = ue.empresa_id

        WHERE ue.usuario_id = $1
        AND ue.activo = TRUE
        AND e.activo = TRUE

        ORDER BY e.nombre ASC
        `,
        [usuarioId]
    );

    return resultado.rows;

}

// =====================================================
// CONSULTAR ASIGNACIONES EMPRESARIALES
// =====================================================

async function obtenerAsignaciones(
    cliente,
    usuarioId
) {

    const resultado = await cliente.query(
        `
        SELECT
            e.id,
            e.nombre,
            e.codigo,
            e.color,
            e.activo,
            ue.activo AS asignacion_activa

        FROM public.usuarios_empresas ue

        INNER JOIN public.empresas e
            ON e.id = ue.empresa_id

        WHERE ue.usuario_id = $1

        ORDER BY e.nombre ASC
        `,
        [usuarioId]
    );

    return resultado.rows;

}

// =====================================================
// VALIDAR EMPRESAS PARA ASIGNACION
// =====================================================

async function validarAsignacionEmpresas(
    cliente,
    responsable,
    empresasIds
) {

    const resultado = await cliente.query(
        `
        SELECT id
        FROM public.empresas
        WHERE id = ANY($1::bigint[])
        AND activo = TRUE
        `,
        [empresasIds]
    );

    if (resultado.rows.length !== empresasIds.length) {

        throw new ErrorServicio(
            400,
            "Una o varias empresas no existen o están inactivas."
        );

    }

    if (responsable.rol === "administrador") {
        return;
    }

    if (responsable.rol !== "supervisor") {

        throw new ErrorServicio(
            403,
            "No tiene autorización para asignar empresas."
        );

    }

    const empresasAutorizadas =
        await obtenerEmpresasAutorizadas(
            cliente,
            responsable.id
        );

    const idsAutorizados = new Set(
        empresasAutorizadas.map(
            empresa => String(empresa.id)
        )
    );

    const autorizado = empresasIds.every(
        id => idsAutorizados.has(String(id))
    );

    if (!autorizado) {

        throw new ErrorServicio(
            403,
            "No tiene autorización sobre todas las empresas seleccionadas."
        );

    }

}

// =====================================================
// VALIDAR JERARQUIA Y SEGURIDAD MULTIEMPRESA
// =====================================================

async function validarGestionUsuario(
    cliente,
    responsable,
    usuario
) {

    if (
        !puedeGestionarRol(
            responsable.rol,
            usuario.rol
        )
    ) {

        throw new ErrorServicio(
            403,
            "No tiene autorización para gestionar este usuario."
        );

    }

    if (responsable.rol === "administrador") {
        return;
    }

    const empresasResponsable =
        await obtenerEmpresasAutorizadas(
            cliente,
            responsable.id
        );

    const asignaciones =
        await obtenerAsignaciones(
            cliente,
            usuario.id
        );

    const asignacionesActivas = asignaciones.filter(
        empresa => empresa.asignacion_activa
    );

    const idsAutorizados = new Set(
        empresasResponsable.map(
            empresa => String(empresa.id)
        )
    );

    if (
        asignacionesActivas.length === 0 ||
        !asignacionesActivas.every(
            empresa => idsAutorizados.has(
                String(empresa.id)
            )
        )
    ) {

        throw new ErrorServicio(
            403,
            "El usuario se encuentra fuera de su alcance empresarial."
        );

    }

}

// =====================================================
// CONSULTAR USUARIO OBJETIVO
// =====================================================

async function obtenerUsuario(
    cliente,
    usuarioId,
    bloquear = false
) {

    const resultado = await cliente.query(
        `
        SELECT ${CAMPOS_USUARIO}
        FROM public.usuarios
        WHERE id = $1
        ${bloquear ? "FOR UPDATE" : ""}
        `,
        [usuarioId]
    );

    const usuario = resultado.rows[0];

    if (!usuario) {

        throw new ErrorServicio(
            404,
            "El usuario no existe."
        );

    }

    return usuario;

}

// =====================================================
// VALIDAR CORREO DUPLICADO
// =====================================================

async function verificarCorreoDisponible(
    cliente,
    correo,
    usuarioId = null
) {

    const resultado = await cliente.query(
        `
        SELECT id

        FROM public.usuarios

        WHERE LOWER(TRIM(correo)) = $1

        AND (
            $2::bigint IS NULL
            OR id <> $2::bigint
        )

        LIMIT 1
        `,
        [correo, usuarioId]
    );

    if (resultado.rowCount > 0) {

        throw new ErrorServicio(
            409,
            "El correo electrónico ya se encuentra registrado."
        );

    }

}

// =====================================================
// PROTEGER AL ULTIMO ADMINISTRADOR
// =====================================================

async function protegerUltimoAdministrador(
    cliente,
    usuarioId
) {

    const resultado = await cliente.query(
        `
        SELECT COUNT(*)::int AS total

        FROM public.usuarios u

        WHERE u.rol = 'administrador'
        AND u.activo = TRUE
        AND u.id <> $1

        AND EXISTS (

            SELECT 1

            FROM public.usuarios_empresas ue

            INNER JOIN public.empresas e
                ON e.id = ue.empresa_id

            WHERE ue.usuario_id = u.id
            AND ue.activo = TRUE
            AND e.activo = TRUE

        )
        `,
        [usuarioId]
    );

    if (resultado.rows[0].total === 0) {

        throw new ErrorServicio(
            409,
            "Debe existir al menos un administrador activo con acceso empresarial."
        );

    }

}

// =====================================================
// VALIDAR ACCESO EMPRESARIAL ACTIVO
// =====================================================

async function verificarAccesoEmpresarial(
    cliente,
    usuarioId
) {

    const empresas =
        await obtenerEmpresasAutorizadas(
            cliente,
            usuarioId
        );

    if (empresas.length === 0) {

        throw new ErrorServicio(
            409,
            "El usuario debe tener al menos una empresa activa asignada."
        );

    }

}

// =====================================================
// GENERAR DATOS SEGUROS DE AUDITORIA
// =====================================================

function generarDatosAuditoria(usuario) {

    if (!usuario) {
        return null;
    }

    return {
        id: usuario.id,
        nombre: usuario.nombre,
        correo: usuario.correo,
        rol: usuario.rol,
        activo: usuario.activo,
        creado_en: usuario.creado_en,
        actualizado_en: usuario.actualizado_en
    };

}

// =====================================================
// REGISTRAR AUDITORIA
// =====================================================

async function registrarAuditoria(
    cliente,
    usuarioId,
    responsableId,
    accion,
    datosAnteriores,
    datosNuevos
) {

    const accionesValidas = [
        "CREACION",
        "EDICION",
        "ACTIVACION",
        "INACTIVACION",
        "CAMBIO_ROL",
        "RESTABLECIMIENTO_PASSWORD",
        "ASIGNACION_EMPRESAS"
    ];

    if (!accionesValidas.includes(accion)) {

        throw new Error(
            "Acción de auditoría no válida."
        );

    }

    if (!datosNuevos) {

        throw new Error(
            "Los datos nuevos de auditoría son obligatorios."
        );

    }

    await cliente.query(
        `
        INSERT INTO public.auditoria_usuarios (
            usuario_id,
            responsable_id,
            accion,
            datos_anteriores,
            datos_nuevos
        )

        VALUES (
            $1,
            $2,
            $3,
            $4::jsonb,
            $5::jsonb
        )
        `,
        [
            usuarioId,
            responsableId,
            accion,

            datosAnteriores === null
                ? null
                : JSON.stringify(datosAnteriores),

            JSON.stringify(datosNuevos)
        ]
    );

}

// =====================================================
// CONSULTAR USUARIOS
// =====================================================

async function listarUsuarios(responsableId) {

    const responsable = await obtenerResponsable(
        pool,
        responsableId,
        ["usuarios.ver"]
    );

    const resultado = await pool.query(
        `
        SELECT
            u.id,
            u.nombre,
            u.correo,
            u.rol,
            u.activo,
            u.creado_en,
            u.actualizado_en,

            COALESCE(

                (
                    SELECT jsonb_agg(

                        jsonb_build_object(
                            'id', e.id::text,
                            'nombre', e.nombre,
                            'codigo', e.codigo,
                            'color', e.color,
                            'activo', e.activo
                        )

                        ORDER BY e.nombre

                    )

                    FROM public.usuarios_empresas ue

                    INNER JOIN public.empresas e
                        ON e.id = ue.empresa_id

                    WHERE ue.usuario_id = u.id
                    AND ue.activo = TRUE

                ),

                '[]'::jsonb

            ) AS empresas

        FROM public.usuarios u

        WHERE (

            $1::text = 'administrador'

            OR (

                $1::text = 'supervisor'

                AND u.rol = 'asesor'

                AND EXISTS (

                    SELECT 1
                    FROM public.usuarios_empresas ue
                    WHERE ue.usuario_id = u.id
                    AND ue.activo = TRUE

                )

                AND NOT EXISTS (

                    SELECT 1

                    FROM public.usuarios_empresas ue

                    WHERE ue.usuario_id = u.id
                    AND ue.activo = TRUE

                    AND NOT EXISTS (

                        SELECT 1

                        FROM public.usuarios_empresas ur

                        INNER JOIN public.empresas er
                            ON er.id = ur.empresa_id

                        WHERE ur.usuario_id = $2
                        AND ur.empresa_id = ue.empresa_id
                        AND ur.activo = TRUE
                        AND er.activo = TRUE

                    )

                )

            )

        )

        ORDER BY
            u.activo DESC,
            u.nombre ASC,
            u.id ASC
        `,
        [
            responsable.rol,
            responsable.id
        ]
    );

    const usuarios = resultado.rows;

    return {

        total: usuarios.length,

        indicadores: {

            total: usuarios.length,

            activos: usuarios.filter(
                u => u.activo
            ).length,

            inactivos: usuarios.filter(
                u => !u.activo
            ).length,

            administradores: usuarios.filter(
                u => u.rol === "administrador"
            ).length,

            supervisores: usuarios.filter(
                u => u.rol === "supervisor"
            ).length,

            asesores: usuarios.filter(
                u => u.rol === "asesor"
            ).length,

            asesores_activos: usuarios.filter(
                u => u.rol === "asesor" && u.activo
            ).length

        },

        usuarios

    };

}

// =====================================================
// REGISTRAR USUARIO
// =====================================================

async function crearUsuario(
    responsableId,
    versionSesion,
    datos
) {

    const passwordHash = await bcrypt.hash(
        datos.password,
        BCRYPT_ROUNDS
    );

    return ejecutarTransaccion(responsableId, versionSesion, async cliente => {

        const responsable = await obtenerResponsable(
            cliente,
            responsableId,
            [
                "usuarios.crear",
                "usuarios.asignar_roles",
                "usuarios.asignar_empresas"
            ]
        );

        if (
            !puedeGestionarRol(
                responsable.rol,
                datos.rol
            )
        ) {

            throw new ErrorServicio(
                403,
                "No tiene autorización para crear usuarios con este rol."
            );

        }

        await validarAsignacionEmpresas(
            cliente,
            responsable,
            datos.empresas
        );

        await verificarCorreoDisponible(
            cliente,
            datos.correo
        );

        const resultado = await cliente.query(
            `
            INSERT INTO public.usuarios (
                nombre,
                correo,
                password_hash,
                rol,
                activo
            )

            VALUES ($1, $2, $3, $4, TRUE)

            RETURNING ${CAMPOS_USUARIO}
            `,
            [
                datos.nombre,
                datos.correo,
                passwordHash,
                datos.rol
            ]
        );

        const usuario = resultado.rows[0];

        await cliente.query(
            `
            INSERT INTO public.usuarios_empresas (
                usuario_id,
                empresa_id,
                activo
            )

            SELECT
                $1::bigint,
                empresa_id,
                TRUE

            FROM unnest($2::bigint[])
                AS empresas(empresa_id)
            `,
            [
                usuario.id,
                datos.empresas
            ]
        );

        const empresas =
            await obtenerEmpresasAutorizadas(
                cliente,
                usuario.id
            );

        await registrarAuditoria(
            cliente,
            usuario.id,
            responsable.id,
            "CREACION",
            null,
            {
                ...generarDatosAuditoria(usuario),
                empresas: datos.empresas
            }
        );

        return {

            mensaje: "Usuario registrado correctamente.",

            usuario: {
                ...usuario,
                empresas
            }

        };

    });

}

// =====================================================
// EDITAR USUARIO
// =====================================================

async function editarUsuario(
    responsableId,
    versionSesion,
    usuarioId,
    datos
) {

    return ejecutarTransaccion(responsableId, versionSesion, async cliente => {

        const responsable = await obtenerResponsable(
            cliente,
            responsableId,
            ["usuarios.editar"]
        );

        const anterior = await obtenerUsuario(
            cliente,
            usuarioId,
            true
        );

        await validarGestionUsuario(
            cliente,
            responsable,
            anterior
        );

        await verificarCorreoDisponible(
            cliente,
            datos.correo,
            usuarioId
        );

        if (
            anterior.nombre === datos.nombre &&
            anterior.correo === datos.correo
        ) {

            return {

                mensaje: "No se encontraron cambios.",

                usuario: {
                    ...anterior,
                    empresas: await obtenerEmpresasAutorizadas(
                        cliente,
                        usuarioId
                    )
                }

            };

        }

        const resultado = await cliente.query(
            `
            UPDATE public.usuarios
            SET
                nombre = $1,
                correo = $2,
                version_sesion = version_sesion + $4::bigint,
                actualizado_en = NOW()
            WHERE id = $3

            RETURNING ${CAMPOS_USUARIO}
            `,
            [
                datos.nombre,
                datos.correo,
                usuarioId,
                anterior.correo !== datos.correo ? 1 : 0
            ]
        );

        const usuario = resultado.rows[0];

        await registrarAuditoria(
            cliente,
            usuarioId,
            responsable.id,
            "EDICION",
            generarDatosAuditoria(anterior),
            generarDatosAuditoria(usuario)
        );

        return {

            mensaje: "Usuario actualizado correctamente.",

            usuario: {
                ...usuario,
                empresas: await obtenerEmpresasAutorizadas(
                    cliente,
                    usuarioId
                )
            }

        };

    });

}

// =====================================================
// ACTIVAR E INACTIVAR USUARIO
// =====================================================

async function cambiarEstado(
    responsableId,
    versionSesion,
    usuarioId,
    activo
) {

    return ejecutarTransaccion(responsableId, versionSesion, async cliente => {

        const responsable = await obtenerResponsable(
            cliente,
            responsableId,
            ["usuarios.estado"]
        );

        const anterior = await obtenerUsuario(
            cliente,
            usuarioId,
            true
        );

        await validarGestionUsuario(
            cliente,
            responsable,
            anterior
        );

        if (
            !activo &&
            String(responsable.id) === String(usuarioId)
        ) {

            throw new ErrorServicio(
                409,
                "No puede inactivar su propia cuenta."
            );

        }

        if (anterior.activo === activo) {

            return {
                mensaje: "El usuario ya tiene el estado seleccionado.",
                usuario: anterior
            };

        }

        if (
            !activo &&
            anterior.rol === "administrador"
        ) {

            await protegerUltimoAdministrador(
                cliente,
                usuarioId
            );

        }

        if (activo) {

            await verificarAccesoEmpresarial(
                cliente,
                usuarioId
            );

        }

        const resultado = await cliente.query(
            `
            UPDATE public.usuarios

            SET
                activo = $1,
                version_sesion = version_sesion + 1,
                actualizado_en = NOW()

            WHERE id = $2

            RETURNING ${CAMPOS_USUARIO}
            `,
            [activo, usuarioId]
        );

        const usuario = resultado.rows[0];

        await registrarAuditoria(
            cliente,
            usuarioId,
            responsable.id,
            activo ? "ACTIVACION" : "INACTIVACION",
            generarDatosAuditoria(anterior),
            generarDatosAuditoria(usuario)
        );

        return {

            mensaje: activo
                ? "Usuario activado correctamente."
                : "Usuario inactivado correctamente.",

            usuario

        };

    });

}

// =====================================================
// RESTABLECER CONTRASENA
// =====================================================

async function restablecerPassword(
    responsableId,
    versionSesion,
    usuarioId,
    password
) {

    const passwordHash = await bcrypt.hash(
        password,
        BCRYPT_ROUNDS
    );

    return ejecutarTransaccion(responsableId, versionSesion, async cliente => {

        const responsable = await obtenerResponsable(
            cliente,
            responsableId,
            ["usuarios.restablecer_password"]
        );

        const anterior = await obtenerUsuario(
            cliente,
            usuarioId,
            true
        );

        await validarGestionUsuario(
            cliente,
            responsable,
            anterior
        );

        const resultado = await cliente.query(
            `
            UPDATE public.usuarios

            SET
                password_hash = $1,
                version_sesion = version_sesion + 1,
                actualizado_en = NOW()

            WHERE id = $2

            RETURNING ${CAMPOS_USUARIO}
            `,
            [passwordHash, usuarioId]
        );

        const usuario = resultado.rows[0];

        await registrarAuditoria(
            cliente,
            usuarioId,
            responsable.id,
            "RESTABLECIMIENTO_PASSWORD",
            null,
            {
                usuario_id: usuario.id,
                password_restablecido: true,
                actualizado_en: usuario.actualizado_en
            }
        );

        return {

            mensaje: "Contraseña restablecida correctamente.",

            usuario

        };

    });

}

// =====================================================
// CAMBIAR ROL
// =====================================================

async function cambiarRol(
    responsableId,
    versionSesion,
    usuarioId,
    nuevoRol
) {

    if (!validarRol(nuevoRol)) {

        throw new ErrorServicio(
            400,
            "El rol seleccionado no es válido."
        );

    }

    return ejecutarTransaccion(responsableId, versionSesion, async cliente => {

        const responsable = await obtenerResponsable(
            cliente,
            responsableId,
            ["usuarios.asignar_roles"]
        );

        const anterior = await obtenerUsuario(
            cliente,
            usuarioId,
            true
        );

        await validarGestionUsuario(
            cliente,
            responsable,
            anterior
        );

        if (
            !puedeGestionarRol(
                responsable.rol,
                nuevoRol
            )
        ) {

            throw new ErrorServicio(
                403,
                "No tiene autorización para asignar este rol."
            );

        }

        if (anterior.rol === nuevoRol) {

            return {
                mensaje: "El usuario ya tiene el rol seleccionado.",
                usuario: anterior
            };

        }

        if (
            String(responsable.id) === String(usuarioId)
        ) {

            throw new ErrorServicio(
                409,
                "No puede modificar su propio rol."
            );

        }

        if (
            anterior.rol === "administrador" &&
            nuevoRol !== "administrador"
        ) {

            await protegerUltimoAdministrador(
                cliente,
                usuarioId
            );

        }

        if (anterior.activo) {

            await verificarAccesoEmpresarial(
                cliente,
                usuarioId
            );

        }

        const resultado = await cliente.query(
            `
            UPDATE public.usuarios

            SET
                rol = $1,
                version_sesion = version_sesion + 1,
                actualizado_en = NOW()

            WHERE id = $2

            RETURNING ${CAMPOS_USUARIO}
            `,
            [nuevoRol, usuarioId]
        );

        const usuario = resultado.rows[0];

        await registrarAuditoria(
            cliente,
            usuarioId,
            responsable.id,
            "CAMBIO_ROL",
            generarDatosAuditoria(anterior),
            generarDatosAuditoria(usuario)
        );

        return {

            mensaje: "Rol actualizado correctamente.",

            usuario

        };

    });

}

// =====================================================
// ACTUALIZAR EMPRESAS ASIGNADAS
// =====================================================

async function actualizarEmpresas(
    responsableId,
    versionSesion,
    usuarioId,
    empresasIds
) {
    return ejecutarTransaccion(responsableId, versionSesion, async cliente => {

        const responsable = await obtenerResponsable(
            cliente,
            responsableId,
            ["usuarios.asignar_empresas"]
        );

        const usuario = await obtenerUsuario(
            cliente,
            usuarioId,
            true
        );

        await validarGestionUsuario(
            cliente,
            responsable,
            usuario
        );

        await validarAsignacionEmpresas(
            cliente,
            responsable,
            empresasIds
        );

        const asignaciones = await obtenerAsignaciones(
            cliente,
            usuarioId
        );

        const anteriores = asignaciones
            .filter(e => e.asignacion_activa)
            .map(e => String(e.id))
            .sort();

        const nuevas = empresasIds
            .map(String)
            .sort();

        if (
            JSON.stringify(anteriores) ===
            JSON.stringify(nuevas)
        ) {

            return {

                mensaje: "No se encontraron cambios.",

                usuario: {
                    ...usuario,
                    empresas: await obtenerEmpresasAutorizadas(
                        cliente,
                        usuarioId
                    )
                }

            };

        }

        // INACTIVAR ASIGNACIONES RETIRADAS

        await cliente.query(
            `
            UPDATE public.usuarios_empresas

            SET activo = FALSE

            WHERE usuario_id = $1
            AND activo = TRUE
            AND NOT (
                empresa_id = ANY($2::bigint[])
            )
            `,
            [usuarioId, nuevas]
        );

        // CREAR O REACTIVAR ASIGNACIONES

        await cliente.query(
            `
            INSERT INTO public.usuarios_empresas (
                usuario_id,
                empresa_id,
                activo
            )

            SELECT
                $1::bigint,
                empresa_id,
                TRUE

            FROM unnest($2::bigint[])
                AS empresas(empresa_id)

            ON CONFLICT (usuario_id, empresa_id)

            DO UPDATE SET activo = TRUE

            WHERE public.usuarios_empresas.activo = FALSE
            `,
            [usuarioId, nuevas]
        );

        if (usuario.activo) {

            await verificarAccesoEmpresarial(
                cliente,
                usuarioId
            );

        }

        const resultado = await cliente.query(
            `
            UPDATE public.usuarios

            SET
                version_sesion = version_sesion + 1,
                actualizado_en = NOW()

            WHERE id = $1

            RETURNING ${CAMPOS_USUARIO}
            `,
            [usuarioId]
        );

        const actualizado = resultado.rows[0];

        await registrarAuditoria(
            cliente,
            usuarioId,
            responsable.id,
            "ASIGNACION_EMPRESAS",
            {
                ...generarDatosAuditoria(usuario),
                empresas: anteriores
            },
            {
                ...generarDatosAuditoria(actualizado),
                empresas: nuevas
            }
        );

        return {

            mensaje: "Empresas asignadas correctamente.",

            usuario: {
                ...actualizado,
                empresas: await obtenerEmpresasAutorizadas(
                    cliente,
                    usuarioId
                )
            }

        };

    });

}

// =====================================================
// CONSULTAR USUARIO INDIVIDUAL
// =====================================================

async function consultarUsuario(
    responsableId,
    usuarioId
) {

    const responsable = await obtenerResponsable(
        pool,
        responsableId,
        ["usuarios.ver"]
    );

    const usuario = await obtenerUsuario(
        pool,
        usuarioId
    );

    await validarGestionUsuario(
        pool,
        responsable,
        usuario
    );

    const empresas = await obtenerAsignaciones(
        pool,
        usuarioId
    );

    return {

        usuario: {
            ...usuario,
            empresas: empresas.filter(
                empresa => empresa.asignacion_activa
            )
        }

    };

}

// =====================================================
// CONSULTAR EMPRESAS DISPONIBLES
// =====================================================

async function listarEmpresasDisponibles(
    responsableId
) {

    const responsable = await obtenerResponsable(
        pool,
        responsableId,
        ["usuarios.asignar_empresas"]
    );

    if (responsable.rol === "administrador") {

        const resultado = await pool.query(`
            SELECT id, nombre, codigo, color
            FROM public.empresas
            WHERE activo = TRUE
            ORDER BY nombre ASC
        `);

        return {
            empresas: resultado.rows
        };

    }

    return {

        empresas: await obtenerEmpresasAutorizadas(
            pool,
            responsable.id
        )

    };

}

// =====================================================
// CONSULTAR AUDITORIA
// =====================================================

async function consultarAuditoria(responsableId) {

    const responsable = await obtenerResponsable(
        pool,
        responsableId,
        ["usuarios.auditoria"]
    );

    if (responsable.rol !== "administrador") {

        throw new ErrorServicio(
            403,
            "Solo el administrador puede consultar la auditoría."
        );

    }

    const resultado = await pool.query(`
        SELECT
            a.id,
            a.usuario_id,
            u.nombre AS usuario,
            a.responsable_id,
            r.nombre AS responsable,
            a.accion,
            a.datos_anteriores,
            a.datos_nuevos,
            a.creado_en

        FROM public.auditoria_usuarios a

        INNER JOIN public.usuarios u
            ON u.id = a.usuario_id

        INNER JOIN public.usuarios r
            ON r.id = a.responsable_id

        ORDER BY
            a.creado_en DESC,
            a.id DESC

        LIMIT 100
    `);

    return {

        total: resultado.rows.length,

        auditoria: resultado.rows

    };

}

// =====================================================
// EXPORTAR SERVICIOS
// =====================================================

module.exports = {

    ErrorServicio,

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