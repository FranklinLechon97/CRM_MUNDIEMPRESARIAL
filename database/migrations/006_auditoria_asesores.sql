-- =====================================================
-- CRM MUNDIEMPRESARIAL
-- MIGRACION 006: AUDITORIA DE ASESORES
-- =====================================================

BEGIN;

CREATE TABLE IF NOT EXISTS public.auditoria_asesores (

    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    asesor_id BIGINT NOT NULL,

    responsable_id BIGINT NOT NULL,

    accion VARCHAR(40) NOT NULL,

    datos_anteriores JSONB,

    datos_nuevos JSONB NOT NULL,

    creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT fk_auditoria_asesor
        FOREIGN KEY (asesor_id)
        REFERENCES public.asesores(id)
        ON DELETE RESTRICT,

    CONSTRAINT fk_auditoria_asesor_responsable
        FOREIGN KEY (responsable_id)
        REFERENCES public.usuarios(id)
        ON DELETE RESTRICT,

    CONSTRAINT chk_auditoria_asesores_accion
        CHECK (
            accion IN (
                'CREACION',
                'EDICION',
                'ACTIVACION',
                'INACTIVACION'
            )
        )
);

CREATE INDEX IF NOT EXISTS idx_auditoria_asesores_asesor
    ON public.auditoria_asesores(asesor_id);

CREATE INDEX IF NOT EXISTS idx_auditoria_asesores_responsable
    ON public.auditoria_asesores(responsable_id);

CREATE INDEX IF NOT EXISTS idx_auditoria_asesores_fecha
    ON public.auditoria_asesores(creado_en DESC);

CREATE INDEX IF NOT EXISTS idx_auditoria_asesores_accion
    ON public.auditoria_asesores(accion);

-- PERMISOS DE TABLA

REVOKE ALL ON TABLE public.auditoria_asesores
    FROM PUBLIC, crm_empresarial_user;

GRANT SELECT, INSERT
    ON TABLE public.auditoria_asesores
    TO crm_empresarial_user;

-- PERMISOS DE SECUENCIA

REVOKE ALL ON SEQUENCE
    public.auditoria_asesores_id_seq
    FROM PUBLIC, crm_empresarial_user;

GRANT USAGE ON SEQUENCE
    public.auditoria_asesores_id_seq
    TO crm_empresarial_user;

COMMIT;