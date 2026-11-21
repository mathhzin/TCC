ALTER TABLE respostas_saude
  ADD COLUMN temperatura VARCHAR(255) NULL,
  ADD COLUMN pressao VARCHAR(255) NULL,
  ADD COLUMN frequencia_cardiaca VARCHAR(255) NULL,
  ADD COLUMN frequencia_respiratoria VARCHAR(255) NULL,
  ADD COLUMN saturacao VARCHAR(255) NULL,
  ADD COLUMN glicemia VARCHAR(255) NULL;