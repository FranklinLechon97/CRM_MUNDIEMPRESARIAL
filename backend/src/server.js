
"use strict";

const express = require("express");
const path = require("path");
const helmet = require("helmet");
const session = require("express-session");
const PgSession = require("connect-pg-simple")(session);

const pool = require("./db/pool");
const authRoutes = require("./routes/auth");
const seguridadRoutes = require("./routes/seguridad");
const rolesRoutes = require("./routes/roles");
const empresasRoutes = require("./routes/empresas");
const usuariosRoutes = require("./routes/usuarios");
const asesoresRoutes = require("./routes/asesores");
const { autenticarPagina } = require("./middleware/autenticacion");
const crearProteccionCSRF = require("./middleware/csrf");

const app = express();

const PORT = process.env.PORT || 3002;
const HOST = process.env.HOST || "127.0.0.1";
const APP_ORIGIN = process.env.APP_ORIGIN;
const APP_PUBLIC_ORIGIN = process.env.APP_PUBLIC_ORIGIN;

const ORIGENES_PERMITIDOS = [
    APP_ORIGIN,
    APP_PUBLIC_ORIGIN
].filter(Boolean);

const SESSION_SECRET = process.env.SESSION_SECRET;
const SESSION_COOKIE_NAME =
    process.env.CRM_ENV === "prueba"
        ? "crm.prueba.sid"
        : "crm.sid";
const SESSION_MAX_AGE = Number(
    process.env.SESSION_MAX_AGE || 28800000
);

// ==========================================
// VALIDAR CONFIGURACIÓN
// ==========================================

if (!SESSION_SECRET || SESSION_SECRET.length < 32) {
    console.error("SESSION_SECRET no configurado.");
    process.exit(1);
}

if (!Number.isSafeInteger(SESSION_MAX_AGE) ||
    SESSION_MAX_AGE <= 0) {
    console.error("SESSION_MAX_AGE no valido.");
    process.exit(1);
}
// VALIDAR ORIGEN AUTORIZADO

// ==========================================
// VALIDAR ORIGENES AUTORIZADOS
// ==========================================

try {

    if (!APP_ORIGIN) {
        throw new Error("APP_ORIGIN obligatorio.");
    }

    for (const valor of ORIGENES_PERMITIDOS) {

        const origen = new URL(valor);

        if (
            !["http:", "https:"].includes(origen.protocol) ||
            origen.origin !== valor
        ) {
            throw new Error("Origen no valido.");
        }

        if (
            (valor === APP_PUBLIC_ORIGIN ||
             process.env.NODE_ENV === "production") &&
            origen.protocol !== "https:"
        ) {
            throw new Error("HTTPS obligatorio.");
        }

    }

} catch (error) {

    console.error("Origenes autorizados no validos.");
    process.exit(1);

}
// ==========================================
// SEGURIDAD
// ==========================================

app.disable("x-powered-by");

// CONFIAR EN EL PROXY LOCAL DE NGROK

if (APP_PUBLIC_ORIGIN) {
    app.set("trust proxy", "loopback");
}

app.use(helmet());

app.use(
    "/api",
    crearProteccionCSRF(ORIGENES_PERMITIDOS)
);

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));

// ==========================================
// SESIONES POSTGRESQL
// ==========================================

app.use(session({

    store: new PgSession({
        pool: pool,
        schemaName: "public",
        tableName: "session",
        createTableIfMissing: false
    }),

    name: SESSION_COOKIE_NAME,
    secret: SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    rolling: false,

    cookie: {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production"
    ? true
    : "auto",
        sameSite: "lax",
        maxAge: SESSION_MAX_AGE,
        path: "/"
    }

}));

// ==========================================
// API DE AUTENTICACIÓN
// ==========================================

app.use("/api/auth", (req, res, next) => {
    res.set("Cache-Control", "no-store");
    next();
}, authRoutes);
// ==========================================
// API DE SEGURIDAD Y PERMISOS
// ==========================================

app.use("/api/seguridad", seguridadRoutes);
app.use("/api/roles", rolesRoutes);
app.use("/api/empresas", empresasRoutes);
app.use("/api/usuarios", usuariosRoutes);
app.use("/api/asesores", asesoresRoutes);
// ==========================================
// PROTEGER PÁGINAS PRIVADAS
// ==========================================

app.use("/pages", autenticarPagina);

// ==========================================
// RUTA PRINCIPAL
// ==========================================

app.get("/", (req, res) => {

    if (req.session.usuario) {
        return res.redirect("/pages/dashboard.html");
    }

    res.redirect("/login.html");

});

// ==========================================
// FRONTEND
// ==========================================

app.use(express.static(
    path.join(__dirname, "../../frontend")
));

// ==========================================
// ESTADO DEL SERVIDOR
// ==========================================

app.get("/api/health", async (req, res) => {

    try {

        await pool.query("SELECT 1");

        res.json({
            sistema: "CRM EMPRESARIAL",
            servidor: "Activo",
            base_datos: "Conectada",
            estado: "OK"
        });

    } catch (error) {

        console.error(error.message);

        res.status(503).json({
            estado: "ERROR",
            mensaje: "Error de conexión a PostgreSQL"
        });

    }

});

// ==========================================
// CONTROL DE ERRORES
// ==========================================

app.use((error, req, res, next) => {

    console.error(error.message);

    res.status(500).json({
        error: "Error interno del servidor."
    });

});

// ==========================================
// INICIAR SERVIDOR
// ==========================================

const servidor = app.listen(PORT, HOST, (error) => {

    if (error) {

        console.error("======================================");
        console.error("ERROR AL INICIAR EL SERVIDOR");
        console.error("Codigo:", error.code);
        console.error("Mensaje:", error.message);
        console.error("======================================");

        process.exit(1);

    }

    console.log("======================================");
    console.log("       CRM EMPRESARIAL");
    console.log("======================================");
    console.log("Servidor iniciado correctamente");
    console.log("PostgreSQL configurado");
    console.log("Autenticacion habilitada");
    console.log(`URL: http://${HOST}:${PORT}`);
    console.log(`Proceso PID: ${process.pid}`);
    console.log(`Entorno: ${process.env.CRM_ENV || "original"}`);
    console.log("======================================");

});

servidor.on("close", () => {
    console.log("[SERVIDOR] Conexion HTTP cerrada.");
});
