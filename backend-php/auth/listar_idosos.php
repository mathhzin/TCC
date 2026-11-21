<?php


require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../config/helpers.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    erroJson('Método não permitido.', 405);
}

$usuarioLogado = exigirAutenticacao();

$cuidadorId = $_GET['cuidadorId'] ?? '';
if (!$cuidadorId) {
    erroJson('Parâmetro cuidadorId é obrigatório.');
}

// Um usuário só pode listar os próprios idosos
if ($usuarioLogado['id'] !== $cuidadorId) {
    erroJson('Você não tem permissão para acessar esses dados.', 403);
}

try {
    $pdo = conectarBanco();

    $stmt = $pdo->prepare(
        "SELECT id, nome, cpf, created_at
         FROM usuarios
         WHERE cuidador_id = :cuidador_id AND tipo = 'idoso'
         ORDER BY nome"
    );
    $stmt->execute(['cuidador_id' => $cuidadorId]);
    $idosos = $stmt->fetchAll();

    responderJson(['idosos' => $idosos]);
} catch (Throwable $e) {
    error_log('[listar_idosos.php] ' . $e->getMessage());
    erroJson('Erro ao buscar idosos.', 500);
}
