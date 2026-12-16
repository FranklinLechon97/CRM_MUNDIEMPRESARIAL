
"use strict";

const express = require("express");
const bcrypt = require("bcrypt");
const { rateLimit } = require("express-rate-limit");
const pool = require("../db/pool");

const router = express.Router();
// COOKIE SEGÚN EL ENTORNO

const SESSION_COOKIE_NAME =
    process.env.CRM_ENV === "prueba"
        ? "crm.prueba.sid"
        : "crm.sid";

// ==========================================
// PROTECCIÓN CONTRA INTENTOS EXCESIVOS
// ==========================================

const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        error: "Demasiados intentos. Intenta nuevamente en 15 minutos."
    }
});

// ==========================================
// INICIAR SESIÓN
// ==========================================

router.post("/login", loginLimiter, async (req, res) => {

    try {

        const { correo, password } = req.body || {};

        if (
            typeof correo !== "string" ||
            typeof password !== "string" ||
            !correo.trim() ||
            !password ||
            correo.length > 150 ||
            Buffer.byteLength(password, "utf8") > 72
        ) {
            return res.status(400).json({
                error: "Ingresa un correo y contraseña válidos."
            });
        }

        // BUSCAR USUARIO

        const resultado = await pool.query(`
            SELECT
    id,
    nombre,
    correo,
    password_hash,
    rol,
    activo,
    version_sesion
            FROM public.usuarios
            WHERE LOWER(correo) = LOWER($1)
            LIMIT 1
        `, [correo.trim()]);

        const usuario = resultado.rows[0];

        if (!usuario || !usuario.activo) {
            return res.status(401).json({
                error: "Correo o contraseña incorrectos."
            });
        }

        // VALIDAR CONTRASEÑA

        const passwordValido = await bcrypt.compare(
            password,
            usuario.password_hash
        );

        if (!passwordValido) {
            return res.status(401).json({
                error: "Correo o contraseña incorrectos."
            });
        }

        // CONSULTAR EMPRESAS AUTORIZADAS

        const empresas = await pool.query(`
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
                AND ue.activo = TRUE
                AND e.activo = TRUE
            ORDER BY e.id
        `, [usuario.id]);

        if (empresas.rows.length === 0) {
            return res.status(403).json({
                error: "No tienes empresas autorizadas."
            });
        }

        // REGENERAR SESIÓN

        req.session.regenerate(error => {

            if (error) {
                return res.status(500).json({
                    error: "No se pudo iniciar la sesión."
                });
            }

            req.session.usuario = {
                id: usuario.id,
                nombre: usuario.nombre,
                correo: usuario.correo,
                rol: usuario.rol
            };

            req.session.version_sesion = String(usuario.version_sesion);

req.session.empresas = empresas.rows;

            req.session.save(error => {

                if (error) {
                    return res.status(500).json({
                        error: "No se pudo guardar la sesión."
                    });
                }

                return res.json({
                    mensaje: "Inicio de sesión correcto.",
                    usuario: req.session.usuario,
                    empresas: empresas.rows,
                    redirect: "/pages/dashboard.html"
                });

            });

        });

    } catch (error) {

        console.error("Error de autenticación:", error.message);

        return res.status(500).json({
            error: "Error interno del servidor."
        });

    }

});


 // ==========================================
 // CONSULTAR SESIÓN ACTUAL EN TIEMPO REAL
 // ==========================================

router.get("/sesion", async (req, res) => {

    res.set("Cache-Control", "no-store");

    try {

        if (!req.session?.usuario?.id) {

            return res.status(401).json({
                error: "No has iniciado sesión."
            });

        }

        // CONSULTAR USUARIO ACTUAL

        const resultadoUsuario = await pool.query(`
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

        const usuario = resultadoUsuario.rows[0];

        // VALIDAR QUE EL USUARIO SIGA ACTIVO

        if (
    !usuario ||
    usuario.activo !== true ||
    !req.session.version_sesion ||
    String(usuario.version_sesion) !==
        String(req.session.version_sesion)
) {

            return req.session.destroy(error => {

                if (error) {

                    console.error(
                        "Error al invalidar sesión:",
                        error.message
                    );

                    return res.status(500).json({
                        error: "No se pudo invalidar la sesión."
                    });

                }

                res.clearCookie(SESSION_COOKIE_NAME, {
                    path: "/"
                });

                return res.status(401).json({
                    error: "La sesión ya no es válida."
                });

            });

        }

        // CONSULTAR EMPRESAS AUTORIZADAS ACTUALES

        const resultadoEmpresas = await pool.query(`
            SELECT
                e.id,
                e.nombre,
                e.codigo,
                e.descripcion,
                e.color,
                e.logo
            FROM public.empresas e
            INNER JOIN public.usuarios_empresas ue
                ON ue.empresa_id = e.id
            WHERE ue.usuario_id = $1
                AND ue.activo = TRUE
                AND e.activo = TRUE
            ORDER BY e.id
        `, [usuario.id]);

        // DEVOLVER INFORMACIÓN ACTUALIZADA

        return res.json({

            usuario: {
                id: usuario.id,
                nombre: usuario.nombre,
                correo: usuario.correo,
                rol: usuario.rol
            },

            empresas: resultadoEmpresas.rows

        });

    } catch (error) {

        console.error(
            "Error al consultar sesión:",
            error.message
        );

        return res.status(500).json({
            error: "No se pudo consultar la sesión actual."
        });

    }

});


// ==========================================
// CERRAR SESIÓN
// ==========================================

router.post("/logout", (req, res) => {

    req.session.destroy(error => {

        if (error) {
            return res.status(500).json({
                error: "No se pudo cerrar la sesión."
            });
        }

       res.clearCookie(SESSION_COOKIE_NAME, {
            path: "/",
            httpOnly: true,
            sameSite: "lax",
            secure: process.env.NODE_ENV === "production"
        });

        res.json({
            mensaje: "Sesión cerrada correctamente.",
            redirect: "/login.html"
        });

    });

});

module.exports = router;
