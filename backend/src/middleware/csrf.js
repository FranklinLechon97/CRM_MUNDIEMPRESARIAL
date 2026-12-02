"use strict";

// ==========================================
// CRM MUNDIEMPRESARIAL
// PROTECCIÓN CSRF MEDIANTE VALIDACIÓN DE ORIGEN
// ==========================================

function crearProteccionCSRF(origenPermitido) {

    const metodosProtegidos = new Set([
        "POST",
        "PUT",
        "PATCH",
        "DELETE"
    ]);

    return function protegerCSRF(req, res, next) {

        if (!metodosProtegidos.has(req.method)) {
            return next();
        }

        const origen = req.get("Origin");

        // VALIDAR ORIGEN DE LA SOLICITUD

        if (!origen || origen !== origenPermitido) {

            return res.status(403).json({
                error: "Solicitud bloqueada por seguridad CSRF."
            });

        }

        // VALIDAR CONTEXTO DEL NAVEGADOR

        const contexto = req.get("Sec-Fetch-Site");

        if (contexto && contexto !== "same-origin") {

            return res.status(403).json({
                error: "Origen de solicitud no autorizado."
            });

        }

        next();

    };

}

module.exports = crearProteccionCSRF;