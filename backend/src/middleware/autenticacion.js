
"use strict";

const pool = require("../db/pool");

// ==========================================
// CRM EMPRESARIAL
// MIDDLEWARE DE AUTENTICACIÓN
// ==========================================

const autenticar = async (req, res, next) => {

    try {

        res.set("Cache-Control", "no-store");

        // VALIDAR SESIÓN

        if (!req.session || !req.session.usuario?.id) {

            return res.status(401).json({
                error: "No has iniciado sesión."
            });

        }

        // CONSULTAR USUARIO ACTUAL

        const resultado = await pool.query(`
            SELECT
                id,
                nombre,
                correo,
                rol,
                activo
            FROM public.usuarios
            WHERE id = $1
            LIMIT 1
        `, [req.session.usuario.id]);

        const usuario = resultado.rows[0];

        // VALIDAR ESTADO DEL USUARIO

        if (!usuario || !usuario.activo) {

            req.session.destroy(error => {

                if (error) {
                    console.error(
                        "Error al destruir sesión:",
                        error.message
                    );
                }

                res.clearCookie("crm.sid", {
                    path: "/",
                    httpOnly: true,
                    sameSite: "lax",
                    secure: process.env.NODE_ENV === "production"
                });

                return res.status(401).json({
                    error: "Usuario inactivo o no autorizado."
                });

            });

            return;

        }

        // VALIDAR ROL

        const rolesPermitidos = [
            "administrador",
            "supervisor",
            "asesor"
        ];

        if (!rolesPermitidos.includes(usuario.rol)) {

            return res.status(403).json({
                error: "Rol de usuario no autorizado."
            });

        }

        // INFORMACIÓN ACTUALIZADA DEL USUARIO

        req.usuario = {
            id: usuario.id,
            nombre: usuario.nombre,
            correo: usuario.correo,
            rol: usuario.rol
        };

        next();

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

module.exports = {
    autenticar
};
