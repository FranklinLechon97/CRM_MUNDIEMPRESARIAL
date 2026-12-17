-- =====================================================
-- CRM MUNDIEMPRESARIAL
-- MIGRACION 005: PERFILES COMERCIALES DE ASESORES
-- =====================================================

BEGIN;

CREATE SEQUENCE IF NOT EXISTS
    public.asesores_codigo_seq;

CREATE TABLE IF NOT EXISTS public.asesores (

    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    usuario_id BIGINT NOT NULL UNIQUE,

    codigo VARCHAR(30) NOT NULL UNIQUE
        DEFAULT (
            'ASE-' ||
            nextval('public.asesores_codigo_seq')::text
        ),

    telefono VARCHAR(20),

    observaciones VARCHAR(1000),

    activo BOOLEAN NOT NULL DEFAULT TRUE,

    creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    actualizado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT fk_asesores_usuario
        FOREIGN KEY (usuario_id)
        REFERENCES public.usuarios(id)
        ON DELETE RESTRICT
);

CREATE INDEX IF NOT EXISTS idx_asesores_activo
    ON public.asesores(activo);

-- PERMISOS DE TABLA

REVOKE ALL ON TABLE public.asesores
    FROM PUBLIC, crm_empresarial_user;

GRANT SELECT, INSERT, UPDATE
    ON TABLE public.asesores
    TO crm_empresarial_user;

-- PERMISOS DE SECUENCIAS

REVOKE ALL ON SEQUENCE
    public.asesores_codigo_seq,
    public.asesores_id_seq
    FROM PUBLIC, crm_empresarial_user;

GRANT USAGE ON SEQUENCE
    public.asesores_codigo_seq,
    public.asesores_id_seq
    TO crm_empresarial_user;

COMMIT;