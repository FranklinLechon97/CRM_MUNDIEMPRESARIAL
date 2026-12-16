-- =====================================================
-- CRM MUNDIEMPRESARIAL
-- MIGRACION 002: PERMISOS DEL MODULO USUARIOS
-- =====================================================

BEGIN;

INSERT INTO public.permisos
(
    codigo,
    nombre,
    modulo,
    descripcion,
    activo
)
VALUES
(
    'usuarios.restablecer_password',
    'Restablecer contraseñas',
    'Usuarios',
    'Permite restablecer contraseñas de usuarios autorizados',
    TRUE
),
(
    'usuarios.asignar_roles',
    'Asignar roles',
    'Usuarios',
    'Permite asignar roles según la jerarquía autorizada',
    TRUE
),
(
    'usuarios.asignar_empresas',
    'Asignar usuarios a empresas',
    'Usuarios',
    'Permite gestionar los accesos empresariales',
    TRUE
),
(
    'usuarios.auditoria',
    'Consultar auditoría de usuarios',
    'Usuarios',
    'Permite consultar el historial de operaciones',
    TRUE
)
ON CONFLICT (codigo) DO NOTHING;

-- ASIGNACION DE PERMISOS A LOS ROLES

INSERT INTO public.roles_permisos
(
    rol,
    permiso_id,
    permitido
)
SELECT
    r.rol,
    p.id,
    CASE
        WHEN r.rol = 'administrador' THEN TRUE
        WHEN r.rol = 'supervisor'
             AND p.codigo <> 'usuarios.auditoria'
        THEN TRUE
        ELSE FALSE
    END
FROM public.permisos p
CROSS JOIN (
    VALUES
        ('administrador'),
        ('supervisor'),
        ('asesor')
) AS r(rol)
WHERE p.codigo IN (
    'usuarios.restablecer_password',
    'usuarios.asignar_roles',
    'usuarios.asignar_empresas',
    'usuarios.auditoria'
)
ON CONFLICT (rol, permiso_id) DO NOTHING;

COMMIT;