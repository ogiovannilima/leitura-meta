-- Verificação pública de username disponível (cadastro)

CREATE OR REPLACE FUNCTION is_username_available(p_username text)
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT NOT EXISTS (
    SELECT 1 FROM profiles WHERE username = lower(trim(p_username))
  );
$$;

GRANT EXECUTE ON FUNCTION is_username_available(text) TO anon, authenticated;
