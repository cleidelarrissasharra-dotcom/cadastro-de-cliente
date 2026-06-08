-- ==========================================
-- Native function to count daily new clients
-- ==========================================
CREATE OR REPLACE FUNCTION obter_total_novos_clientes_diarios(data_consulta DATE DEFAULT CURRENT_DATE)
RETURNS INTEGER AS $$
DECLARE
    total INTEGER;
BEGIN
    SELECT COUNT(*) INTO total
    FROM clientes
    WHERE data_cadastro::DATE = data_consulta;
    
    RETURN total;
END;
$$ LANGUAGE plpgsql;
