"use strict";

const path = require("path");
const { Pool } = require("pg");

require("dotenv").config({
    path: path.resolve(__dirname, "../../.env")
});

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