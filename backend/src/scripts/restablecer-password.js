"use strict";

const bcrypt = require("bcrypt");
const readline = require("readline");
const pool = require("../db/pool");

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

function preguntar(texto) {
    return new Promise(resolve => {
        rl.question(texto, resolve);
    });
}

async function restablecerPassword() {

    try {

        console.log("======================================");
        console.log(" CRM - RESTABLECER CONTRASENA");
        console.log("======================================");

        const correo = (
            await preguntar("Correo electronico: ")
        ).trim().toLowerCase();

        const usuario = await pool.query(`
            SELECT id, nombre, correo, rol, activo
            FROM public.usuarios
            WHERE correo = $1
        `, [correo]);

        if (usuario.rowCount !== 1) {
            throw new Error("Usuario no encontrado o ambiguo.");
        }

        const datos = usuario.rows[0];

        if (!datos.activo) {
            throw new Error("El usuario esta inactivo.");
        }

        if (datos.rol === "administrador") {
            throw new Error(
                "Este script no permite modificar administradores."
            );
        }

        console.table([datos]);

        const password = await preguntar(
            "Nueva contrasena: "
        );

        const confirmar = await preguntar(
            "Confirmar nueva contrasena: "
        );

        if (password !== confirmar) {
            throw new Error(
                "Las contrasenas no coinciden."
            );
        }

        if (
            password.length < 12 ||
            Buffer.byteLength(password, "utf8") > 72
        ) {
            throw new Error(
                "La contrasena debe tener al menos 12 caracteres y maximo 72 bytes."
            );
        }

        const passwordHash = await bcrypt.hash(
            password,
            12
        );

        const resultado = await pool.query(`
            UPDATE public.usuarios
            SET password_hash = $1
            WHERE id = $2
              AND rol = $3
              AND rol <> 'administrador'
              AND activo = TRUE
            RETURNING id, nombre, correo, rol
        `, [
            passwordHash,
            datos.id,
            datos.rol
        ]);

        if (resultado.rowCount !== 1) {
            throw new Error(
                "No se pudo actualizar la contrasena."
            );
        }

        console.log("");
        console.log(
            "Contrasena actualizada correctamente."
        );

        console.table(resultado.rows);

    } catch (error) {

        console.error("Error:", error.message);
        process.exitCode = 1;

    } finally {

        rl.close();
        await pool.end();

    }

}

restablecerPassword();