<?php


require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../config/helpers.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    erroJson('Método não permitido.', 405);
}

$corpo = lerCorpoJson();

$nome = trim($corpo['nome'] ?? '');
$cpf = limparCpf($corpo['cpf'] ?? '');
$senha = $corpo['senha'] ?? '';
$tipo = $corpo['tipo'] ?? '';
$cuidadorId = $corpo['cuidadorId'] ?? null;
$modo = strtolower(trim((string)($corpo['modo'] ?? 'criar')));

if (!in_array($tipo, ['idoso', 'cuidador'], true)) {
    erroJson('tipo deve ser "idoso" ou "cuidador".');
}

if (strlen($cpf) !== 11) {
    erroJson('CPF inválido.');
}

try {
    $pdo = conectarBanco();

    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS vinculos_cuidadores (
            cuidador_id CHAR(36) NOT NULL,
            idoso_id CHAR(36) NOT NULL,
            created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
            PRIMARY KEY (cuidador_id, idoso_id),
            CONSTRAINT fk_vinculos_cuidador FOREIGN KEY (cuidador_id) REFERENCES usuarios(id) ON DELETE CASCADE,
            CONSTRAINT fk_vinculos_idoso FOREIGN KEY (idoso_id) REFERENCES usuarios(id) ON DELETE CASCADE
         ) ENGINE=InnoDB'
    );

    if ($tipo === 'idoso' && $modo === 'vincular') {
        if (!$cuidadorId) {
            erroJson('cuidadorId é obrigatório para vincular um idoso existente.');
        }

        $usuarioLogado = exigirAutenticacao();
        if ($usuarioLogado['tipo'] !== 'cuidador' || $usuarioLogado['id'] !== $cuidadorId) {
            erroJson('Você não pode vincular este idoso.', 403);
        }
        if (!$senha) {
            erroJson('A senha do idoso é obrigatória para realizar a vinculação.');
        }

        $stmt = $pdo->prepare('SELECT id, nome, cpf, senha_hash, tipo, cuidador_id FROM usuarios WHERE cpf = :cpf AND tipo = :tipo LIMIT 1');
        $stmt->execute(['cpf' => $cpf, 'tipo' => 'idoso']);
        $idoso = $stmt->fetch();

        if (!$idoso) {
            erroJson('Nenhum idoso encontrado com esse CPF.', 404);
        }

        if (!password_verify($senha, $idoso['senha_hash'])) {
            erroJson('CPF ou senha do idoso inválidos.', 401);
        }

        $stmt = $pdo->prepare(
            'INSERT IGNORE INTO vinculos_cuidadores (cuidador_id, idoso_id)
             VALUES (:cuidador_id, :idoso_id)'
        );
        $stmt->execute([
            'cuidador_id' => $cuidadorId,
            'idoso_id' => $idoso['id'],
        ]);

        $usuario = [
            'id' => $idoso['id'],
            'nome' => $idoso['nome'],
            'cpf' => $idoso['cpf'],
            'tipo' => 'idoso',
            'cuidador_id' => $cuidadorId,
        ];

        $token = gerarToken(['id' => $idoso['id'], 'tipo' => 'idoso', 'nome' => $idoso['nome']]);

        responderJson(['usuario' => $usuario, 'token' => $token], 200);
        exit;
    }

    if (!$nome || !$senha) {
        erroJson('nome e senha são obrigatórios para criar um novo usuário.');
    }

    $stmt = $pdo->prepare('SELECT id FROM usuarios WHERE cpf = :cpf LIMIT 1');
    $stmt->execute(['cpf' => $cpf]);
    if ($stmt->fetch()) {
        erroJson('Já existe um usuário cadastrado com esse CPF.', 409);
    }

    if ($tipo === 'idoso' && $cuidadorId) {
        $stmt = $pdo->prepare('SELECT id, tipo FROM usuarios WHERE id = :id LIMIT 1');
        $stmt->execute(['id' => $cuidadorId]);
        $cuidador = $stmt->fetch();

        if (!$cuidador || $cuidador['tipo'] !== 'cuidador') {
            erroJson('cuidadorId inválido.');
        }
    }

    $id = gerarUuid();
    $senhaHash = password_hash($senha, PASSWORD_BCRYPT);
    $cuidadorIdFinal = ($tipo === 'idoso') ? $cuidadorId : null;

    $stmt = $pdo->prepare(
        'INSERT INTO usuarios (id, nome, cpf, senha_hash, tipo, cuidador_id)
         VALUES (:id, :nome, :cpf, :senha_hash, :tipo, :cuidador_id)'
    );
    $stmt->execute([
        'id'          => $id,
        'nome'        => $nome,
        'cpf'         => $cpf,
        'senha_hash'  => $senhaHash,
        'tipo'        => $tipo,
        'cuidador_id' => $cuidadorIdFinal,
    ]);

    if ($tipo === 'idoso' && $cuidadorIdFinal) {
        $stmt = $pdo->prepare(
            'INSERT IGNORE INTO vinculos_cuidadores (cuidador_id, idoso_id)
             VALUES (:cuidador_id, :idoso_id)'
        );
        $stmt->execute([
            'cuidador_id' => $cuidadorIdFinal,
            'idoso_id' => $id,
        ]);
    }

    $usuario = [
        'id'          => $id,
        'nome'        => $nome,
        'cpf'         => $cpf,
        'tipo'        => $tipo,
        'cuidador_id' => $cuidadorIdFinal,
    ];

    $token = gerarToken(['id' => $id, 'tipo' => $tipo, 'nome' => $nome]);

    responderJson(['usuario' => $usuario, 'token' => $token], 201);
} catch (Throwable $e) {
    error_log('[cadastro.php] ' . $e->getMessage());
    erroJson('Erro ao cadastrar usuário.', 500);
}
