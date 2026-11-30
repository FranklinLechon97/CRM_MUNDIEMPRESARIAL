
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

async function crearAdministrador() {

    let client;

    try {

        console.log("======================================");
        console.log(" CRM EMPRESARIAL - CREAR ADMINISTRADOR");
        console.log("======================================");

        const nombre = (await preguntar("Nombre completo: ")).trim();

        const correo = (await preguntar("Correo electronico: "))
            .trim()
            .toLowerCase();

        const password = await preguntar("Contrasena: ");

        if (!nombre || nombre.length > 150) {
            throw new Error("Nombre no valido.");
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)
            || correo.length > 150) {
            throw new Error("Correo electronico no valido.");
        }

        if (password.length < 12 ||
            Buffer.byteLength(password, "utf8") > 72) {
            throw new Error(
                "La contrasena debe tener al menos 12 caracteres y maximo 72 bytes."
            );
        }

        const passwordHash = await bcrypt.hash(password, 12);

        client = await pool.connect();

        await client.query("BEGIN");

        // CREAR ADMINISTRADOR

        const resultado = await client.query(`
            INSERT INTO public.usuarios (
                nombre,
                correo,
                password_hash,
                rol,
                activo
            )
            VALUES ($1, $2, $3, 'administrador', TRUE)
            RETURNING id, nombre, correo, rol
        `, [nombre, correo, passwordHash]);

        const usuario = resultado.rows[0];

        // ASIGNAR TODAS LAS EMPRESAS ACTIVAS

        const empresas = await client.query(`
            INSERT INTO public.usuarios_empresas (
                usuario_id,
                empresa_id,
                activo
            )
            SELECT $1, id, TRUE
            FROM public.empresas
            WHERE activo = TRUE
            ON CONFLICT (usuario_id, empresa_id)
            DO NOTHING
        `, [usuario.id]);

        await client.query("COMMIT");

        console.log("");
        console.log("Administrador creado correctamente.");
        console.table([usuario]);
        console.log("Empresas asignadas:", empresas.rowCount);

    } catch (error) {

        if (client) {
            await client.query("ROLLBACK");
        }

        if (error.code === "23505") {
            console.error("El correo ya se encuentra registrado.");
        } else {
            console.error("Error:", error.message);
        }

        process.exitCode = 1;

    } finally {

        if (client) {
            client.release();
        }

        rl.close();
        await pool.end();

    }

}

crearAdministrador();
