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

// ==========================================
// CRM MUNDIEMPRESARIAL
// CREACIÓN DE USUARIOS DE PRUEBA
// ==========================================

async function crearUsuariosPrueba() {

    let client;

    try {

        console.log("======================================");
        console.log(" CRM - CREAR USUARIOS DE PRUEBA");
        console.log("======================================");

        const usuarios = [
            {
                nombre: "Supervisor de prueba",
                correo: "supervisor@crm.test",
                rol: "supervisor"
            },
            {
                nombre: "Asesor de prueba",
                correo: "asesor@crm.test",
                rol: "asesor"
            }
        ];

        for (const usuario of usuarios) {

            const password = await preguntar(
                `Contrasena para ${usuario.rol}: `
            );

            if (
                password.length < 12 ||
                Buffer.byteLength(password, "utf8") > 72
            ) {
                throw new Error(
                    "La contrasena debe tener al menos 12 caracteres y maximo 72 bytes."
                );
            }

            usuario.passwordHash = await bcrypt.hash(
                password,
                12
            );

        }

        client = await pool.connect();

        await client.query("BEGIN");

        for (const usuario of usuarios) {

            // CREAR USUARIO

            const resultado = await client.query(`

                INSERT INTO public.usuarios (
                    nombre,
                    correo,
                    password_hash,
                    rol,
                    activo
                )

                VALUES ($1, $2, $3, $4, TRUE)

                RETURNING id, nombre, correo, rol

            `, [
                usuario.nombre,
                usuario.correo,
                usuario.passwordHash,
                usuario.rol
            ]);

            const nuevoUsuario = resultado.rows[0];

            // ASIGNAR EMPRESAS ACTIVAS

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

            `, [nuevoUsuario.id]);

            console.table([nuevoUsuario]);

            console.log(
                "Empresas asignadas:",
                empresas.rowCount
            );

        }

        await client.query("COMMIT");

        console.log("");
        console.log("Usuarios creados correctamente.");

    } catch (error) {

        if (client) {
            await client.query("ROLLBACK");
        }

        if (error.code === "23505") {

            console.error(
                "Uno de los correos ya se encuentra registrado."
            );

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

crearUsuariosPrueba();