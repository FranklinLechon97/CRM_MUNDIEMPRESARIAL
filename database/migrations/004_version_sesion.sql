-- =============================================
-- CRM MUNDIEMPRESARIAL
-- MIGRACION 004
-- CONTROL Y REVOCACION DE SESIONES
-- =============================================

BEGIN;

ALTER TABLE public.usuarios
ADD COLUMN IF NOT EXISTS version_sesion
BIGINT NOT NULL DEFAULT 1;

COMMIT;