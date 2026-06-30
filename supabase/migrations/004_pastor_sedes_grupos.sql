-- Pastor: criar, alterar e excluir sedes e grupos

CREATE OR REPLACE FUNCTION pastor_create_sede(p_nome text, p_slug text)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_id uuid;
BEGIN
  IF NOT is_pastor() THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;

  IF trim(p_nome) = '' OR trim(p_slug) = '' THEN
    RAISE EXCEPTION 'Nome e slug são obrigatórios';
  END IF;

  INSERT INTO sedes (nome, slug)
  VALUES (trim(p_nome), lower(trim(p_slug)))
  RETURNING id INTO v_id;

  RETURN v_id;
END;
$$;

CREATE OR REPLACE FUNCTION pastor_update_sede(p_id uuid, p_nome text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT is_pastor() THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;

  IF trim(p_nome) = '' THEN
    RAISE EXCEPTION 'Nome é obrigatório';
  END IF;

  UPDATE sedes SET nome = trim(p_nome) WHERE id = p_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Sede não encontrada';
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION pastor_delete_sede(p_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_membros integer;
BEGIN
  IF NOT is_pastor() THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;

  SELECT count(*)::integer INTO v_membros
  FROM profiles
  WHERE sede_id = p_id AND role = 'membro';

  IF v_membros > 0 THEN
    RAISE EXCEPTION 'Não é possível excluir sede com membros cadastrados';
  END IF;

  DELETE FROM sedes WHERE id = p_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Sede não encontrada';
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION pastor_create_grupo(
  p_sede_id uuid,
  p_nome text,
  p_slug text
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_id uuid;
BEGIN
  IF NOT is_pastor() THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;

  IF trim(p_nome) = '' OR trim(p_slug) = '' THEN
    RAISE EXCEPTION 'Nome e slug são obrigatórios';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM sedes WHERE id = p_sede_id) THEN
    RAISE EXCEPTION 'Sede não encontrada';
  END IF;

  INSERT INTO grupos (sede_id, nome, slug)
  VALUES (p_sede_id, trim(p_nome), lower(trim(p_slug)))
  RETURNING id INTO v_id;

  RETURN v_id;
END;
$$;

CREATE OR REPLACE FUNCTION pastor_update_grupo(p_id uuid, p_nome text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT is_pastor() THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;

  IF trim(p_nome) = '' THEN
    RAISE EXCEPTION 'Nome é obrigatório';
  END IF;

  UPDATE grupos SET nome = trim(p_nome) WHERE id = p_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Grupo não encontrado';
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION pastor_delete_grupo(p_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_membros integer;
BEGIN
  IF NOT is_pastor() THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;

  SELECT count(*)::integer INTO v_membros
  FROM profiles
  WHERE grupo_id = p_id AND role = 'membro';

  IF v_membros > 0 THEN
    RAISE EXCEPTION 'Não é possível excluir grupo com membros cadastrados';
  END IF;

  DELETE FROM grupos WHERE id = p_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Grupo não encontrado';
  END IF;
END;
$$;

GRANT EXECUTE ON FUNCTION pastor_create_sede(text, text) TO authenticated;
GRANT EXECUTE ON FUNCTION pastor_update_sede(uuid, text) TO authenticated;
GRANT EXECUTE ON FUNCTION pastor_delete_sede(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION pastor_create_grupo(uuid, text, text) TO authenticated;
GRANT EXECUTE ON FUNCTION pastor_update_grupo(uuid, text) TO authenticated;
GRANT EXECUTE ON FUNCTION pastor_delete_grupo(uuid) TO authenticated;
