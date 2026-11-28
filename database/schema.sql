CREATE DATABASE IF NOT EXISTS tcc_idosos
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE tcc_idosos;

-- ----------------------------------------------------------
-- Tabela de usuários (idosos e cuidadores)
-- ----------------------------------------------------------
CREATE TABLE IF NOT EXISTS usuarios (
  id           CHAR(36)     NOT NULL PRIMARY KEY,
  nome         VARCHAR(255) NOT NULL,
  cpf          VARCHAR(11)  NOT NULL UNIQUE,
  senha_hash   VARCHAR(255) NOT NULL,
  tipo         ENUM('idoso', 'cuidador') NOT NULL,
  -- Se o usuário for do tipo 'idoso' e tiver sido cadastrado por um
  -- cuidador, este campo aponta para o id do cuidador responsável.
  cuidador_id  CHAR(36) NULL,
  created_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT fk_usuarios_cuidador
    FOREIGN KEY (cuidador_id) REFERENCES usuarios(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE INDEX idx_usuarios_cuidador_id ON usuarios(cuidador_id);
CREATE INDEX idx_usuarios_cpf ON usuarios(cpf);

-- Relação de vários cuidadores com cada idoso
CREATE TABLE IF NOT EXISTS vinculos_cuidadores (
  cuidador_id CHAR(36) NOT NULL,
  idoso_id    CHAR(36) NOT NULL,
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (cuidador_id, idoso_id),
  CONSTRAINT fk_vinculos_cuidador
    FOREIGN KEY (cuidador_id) REFERENCES usuarios(id) ON DELETE CASCADE,
  CONSTRAINT fk_vinculos_idoso
    FOREIGN KEY (idoso_id) REFERENCES usuarios(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------------------------
-- Tabela de respostas do questionário de saúde
-- ----------------------------------------------------------
CREATE TABLE IF NOT EXISTS respostas_saude (
  id                        CHAR(36) NOT NULL PRIMARY KEY,
  idoso_id                  CHAR(36) NOT NULL,
  preenchido_por            CHAR(36) NOT NULL,
  data_preenchimento        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

  temperatura               VARCHAR(255) NULL,
  pressao                   VARCHAR(255) NULL,
  frequencia_cardiaca       VARCHAR(255) NULL,
  frequencia_respiratoria   VARCHAR(255) NULL,
  saturacao                 VARCHAR(255) NULL,
  glicemia                  VARCHAR(255) NULL,

  resultado_probabilidade   JSON NULL,
  created_at                DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT fk_respostas_idoso
    FOREIGN KEY (idoso_id) REFERENCES usuarios(id) ON DELETE CASCADE,
  CONSTRAINT fk_respostas_preenchido_por
    FOREIGN KEY (preenchido_por) REFERENCES usuarios(id)
) ENGINE=InnoDB;

CREATE INDEX idx_respostas_idoso_id ON respostas_saude(idoso_id);
