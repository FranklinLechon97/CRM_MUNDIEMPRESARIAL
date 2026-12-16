-- =====================================================
-- CRM MUNDIEMPRESARIAL
-- MIGRACION 003: AUDITORIA DE USUARIOS
-- =====================================================

BEGIN;

CREATE TABLE IF NOT EXISTS public.auditoria_usuarios (

    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    usuario_id BIGINT NOT NULL,

    responsable_id BIGINT NOT NULL,

    accion VARCHAR(40) NOT NULL,

    datos_anteriores JSONB,

    datos_nuevos JSONB NOT NULL,

    creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT fk_auditoria_usuarios_usuario
        FOREIGN KEY (usuario_id)
        REFERENCES public.usuarios(id)
        ON DELETE RESTRICT,

    CONSTRAINT fk_auditoria_usuarios_responsable
        FOREIGN KEY (responsable_id)
        REFERENCES public.usuarios(id)
        ON DELETE RESTRICT,

    CONSTRAINT chk_auditoria_usuarios_accion
        CHECK (
            accion IN (
                'CREACION',
                'EDICION',
                'ACTIVACION',
                'INACTIVACION',
                'CAMBIO_ROL',
                'RESTABLECIMIENTO_PASSWORD',
                'ASIGNACION_EMPRESAS'
            )
        )
);

-- =====================================================
-- INDICES
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_auditoria_usuarios_usuario
ON public.auditoria_usuarios(usuario_id);

CREATE INDEX IF NOT EXISTS idx_auditoria_usuarios_responsable
ON public.auditoria_usuarios(responsable_id);

CREATE INDEX IF NOT EXISTS idx_auditoria_usuarios_fecha
ON public.auditoria_usuarios(creado_en DESC);

CREATE INDEX IF NOT EXISTS idx_auditoria_usuarios_accion
ON public.auditoria_usuarios(accion);

-- =====================================================
-- PERMISOS DE SEGURIDAD
-- =====================================================

REVOKE ALL PRIVILEGES
ON TABLE public.auditoria_usuarios
FROM PUBLIC, crm_empresarial_user;

GRANT SELECT, INSERT
ON TABLE public.auditoria_usuarios
TO crm_empresarial_user;

COMMIT;