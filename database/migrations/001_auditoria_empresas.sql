-- =====================================================
-- CRM MUNDIEMPRESARIAL
-- MIGRACION 001: AUDITORIA DE EMPRESAS
-- =====================================================

BEGIN;

CREATE TABLE IF NOT EXISTS public.auditoria_empresas (

    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    empresa_id BIGINT NOT NULL,

    usuario_id BIGINT NOT NULL,

    accion VARCHAR(20) NOT NULL,

    datos_anteriores JSONB,

    datos_nuevos JSONB NOT NULL,

    creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT fk_auditoria_empresas_empresa
        FOREIGN KEY (empresa_id)
        REFERENCES public.empresas(id)
        ON DELETE RESTRICT,

    CONSTRAINT fk_auditoria_empresas_usuario
        FOREIGN KEY (usuario_id)
        REFERENCES public.usuarios(id)
        ON DELETE RESTRICT,

    CONSTRAINT chk_auditoria_empresas_accion
        CHECK (
            accion IN (
                'CREACION',
                'EDICION',
                'ACTIVACION',
                'INACTIVACION'
            )
        )
);

-- INDICES

CREATE INDEX IF NOT EXISTS idx_auditoria_empresas_empresa
ON public.auditoria_empresas(empresa_id);

CREATE INDEX IF NOT EXISTS idx_auditoria_empresas_usuario
ON public.auditoria_empresas(usuario_id);

CREATE INDEX IF NOT EXISTS idx_auditoria_empresas_fecha
ON public.auditoria_empresas(creado_en DESC);

-- PERMISOS DE SEGURIDAD

REVOKE ALL PRIVILEGES
ON TABLE public.auditoria_empresas
FROM PUBLIC, crm_empresarial_user;

GRANT SELECT, INSERT
ON TABLE public.auditoria_empresas
TO crm_empresarial_user;

COMMIT;