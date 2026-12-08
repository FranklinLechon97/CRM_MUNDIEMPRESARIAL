"use strict";

const path = require("path");
const { Pool } = require("pg");

// =====================================================
// CONFIGURACIÓN DEL ENTORNO
// =====================================================

const entornoPrueba = process.env.CRM_ENV === "prueba";

const archivoEntorno = entornoPrueba
    ? ".env.prueba"
    : ".env";

const configuracion = require("dotenv").config({
    path: path.resolve(__dirname, "../../", archivoEntorno),
    override: entornoPrueba
});

if (configuracion.error) {
    throw new Error(
        `No se pudo cargar el archivo ${archivoEntorno}`
    );
}

// PROTEGER LA BASE ORIGINAL DURANTE LAS PRUEBAS

if (
    entornoPrueba &&
    process.env.PGDATABASE !== "crm_empresarial_prueba"
) {
    throw new Error(
        "El entorno de pruebas requiere la base crm_empresarial_prueba."
    );
}

// ==========================================
// CRM EMPRESARIAL
// CONEXIÓN A POSTGRESQL
// ==========================================

const pool = new Pool({
    host: process.env.PGHOST,
    port: Number(process.env.PGPORT),
    database: process.env.PGDATABASE,
    user: process.env.PGUSER,
    password: process.env.PGPASSWORD,

    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000
});

pool.on("error", (error) => {
    console.error("Error de PostgreSQL:", error.message);
});

module.exports = pool;