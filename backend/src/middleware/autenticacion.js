
"use strict";

const pool = require("../db/pool");

// ==========================================
// CRM MUNDIEMPRESARIAL
// MIDDLEWARE DE AUTENTICACIÓN Y SESIONES
// ==========================================

const SESSION_COOKIE_NAME =
    process.env.CRM_ENV === "prueba"
        ? "crm.prueba.sid"
        : "crm.sid";

const ROLES_PERMITIDOS = new Set([
    "administrador",
    "supervisor",
    "asesor"
]);

// ==========================================
// CONSULTAR Y VALIDAR SESIÓN
// ==========================================

async function validarSesion(req) {

    if (
        !req.session?.usuario?.id ||
        !req.session.version_sesion
    ) {
        return null;
    }

    const resultado = await pool.query(`
        SELECT
            id,
            nombre,
            correo,
            rol,
            activo,
            version_sesion
        FROM public.usuarios
        WHERE id = $1
        LIMIT 1
    `, [req.session.usuario.id]);

    const usuario = resultado.rows[0];

    if (
        !usuario ||
        usuario.activo !== true ||
        !ROLES_PERMITIDOS.has(usuario.rol) ||
        String(usuario.version_sesion) !==
            String(req.session.version_sesion)
    ) {
        return null;
    }

    return usuario;

}

// ==========================================
// INVALIDAR SESIÓN
// ==========================================

async function invalidarSesion(req, res) {

    if (req.session) {

        await new Promise(resolve => {

            req.session.destroy(error => {

                if (error) {
                    console.error(
                        "Error al destruir sesión:",
                        error.message
                    );
                }

                resolve();

            });

        });

    }

    res.clearCookie(SESSION_COOKIE_NAME, {
        path: "/",
        httpOnly: true,
        sameSite: "lax",
        secure: req.secure
    });

}

// ==========================================
// PROTEGER API
// ==========================================

const autenticar = async (req, res, next) => {

    try {

        res.set("Cache-Control", "no-store");

        const usuario = await validarSesion(req);

        if (!usuario) {

            await invalidarSesion(req, res);

            return res.status(401).json({
                error: "La sesión ya no es válida. Inicia sesión nuevamente."
            });

        }

        req.usuario = {
            id: usuario.id,
            nombre: usuario.nombre,
            correo: usuario.correo,
            rol: usuario.rol
        };

        req.versionSesion = String(
            usuario.version_sesion
        );

        return next();

    } catch (error) {

        console.error(
            "Error de autenticación:",
            error.message
        );

        return res.status(500).json({
            error: "Error al validar la autenticación."
        });

    }

};

// ==========================================
// PROTEGER PÁGINAS PRIVADAS
// ==========================================

const autenticarPagina = async (req, res, next) => {

    try {

        res.set("Cache-Control", "no-store");

        const usuario = await validarSesion(req);

        if (!usuario) {

            await invalidarSesion(req, res);

            return res.redirect("/login.html");

        }

        req.usuario = {
            id: usuario.id,
            nombre: usuario.nombre,
            correo: usuario.correo,
            rol: usuario.rol
        };

        req.versionSesion = String(
            usuario.version_sesion
        );

        return next();

    } catch (error) {

        console.error(
            "Error al validar página privada:",
            error.message
        );

        return res.status(500).send(
            "No se pudo validar la sesión."
        );

    }

};

// ==========================================
// EXPORTAR MIDDLEWARE
// ==========================================

module.exports = {
    autenticar,
    autenticarPagina
};
