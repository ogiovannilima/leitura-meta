-- Status ativo/inativo do membro + gestão restrita pelo pastor

ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS ativo BOOLEAN NOT NULL DEFAULT true;

CREATE INDEX IF NOT EXISTS idx_profiles_membro_ativo ON profiles(ativo)
  WHERE role = 'membro';

-- Membros não editam o próprio perfil (sede, grupo, ativo etc.)
DROP POLICY IF EXISTS "profiles_update_own" ON profiles;

CREATE OR REPLACE FUNCTION pastor_gerenciar_membro(
  p_user_id UUID,
  p_sede_id UUID DEFAULT NULL,
  p_grupo_id UUID DEFAULT NULL,
  p_ativo BOOLEAN DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_role TEXT;
  v_grupo_sede UUID;
BEGIN
  IF NOT is_pastor() THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;

  SELECT role INTO v_role FROM profiles WHERE id = p_user_id;
  IF v_role IS NULL OR v_role != 'membro' THEN
    RAISE EXCEPTION 'Usuário inválido';
  END IF;

  IF p_sede_id IS NOT NULL OR p_grupo_id IS NOT NULL THEN
    IF p_sede_id IS NULL OR p_grupo_id IS NULL THEN
      RAISE EXCEPTION 'Informe sede e grupo juntos';
    END IF;

    SELECT sede_id INTO v_grupo_sede FROM grupos WHERE id = p_grupo_id;
    IF v_grupo_sede IS NULL OR v_grupo_sede != p_sede_id THEN
      RAISE EXCEPTION 'Grupo não pertence à sede';
    END IF;

    UPDATE profiles
    SET sede_id = p_sede_id, grupo_id = p_grupo_id
    WHERE id = p_user_id AND role = 'membro';
  END IF;

  IF p_ativo IS NOT NULL THEN
    UPDATE profiles
    SET ativo = p_ativo
    WHERE id = p_user_id AND role = 'membro';
  END IF;
END;
$$;

GRANT EXECUTE ON FUNCTION pastor_gerenciar_membro(UUID, UUID, UUID, BOOLEAN) TO authenticated;
