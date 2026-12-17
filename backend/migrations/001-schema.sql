CREATE TABLE usuarios (
  id UUID PRIMARY KEY,
  nome VARCHAR(100) NOT NULL
);

CREATE TABLE categorias (
  id UUID PRIMARY KEY,
  usuario_id UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  nome VARCHAR(60) NOT NULL,
  nome_normalizado VARCHAR(60) NOT NULL,
  origem VARCHAR(20) NOT NULL CHECK (origem IN ('PADRAO', 'PERSONALIZADA')),
  UNIQUE (id, usuario_id),
  UNIQUE (usuario_id, nome_normalizado)
);

CREATE TABLE despesas (
  id UUID PRIMARY KEY,
  usuario_id UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  categoria_id UUID NOT NULL,
  valor_centavos BIGINT NOT NULL CHECK (valor_centavos > 0),
  data DATE NOT NULL,
  descricao VARCHAR(255),
  CONSTRAINT despesas_categoria_proprietario_fk
    FOREIGN KEY (categoria_id, usuario_id)
    REFERENCES categorias(id, usuario_id)
);

CREATE INDEX despesas_usuario_data_id_idx
  ON despesas (usuario_id, data DESC, id DESC);
