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

if ($usuarioLogado['tipo'] !== 'cuidador' || $usuarioLogado['id'] !== $cuidadorId) {
    erroJson('Você não tem permissão para acessar esses dados.', 403);
}

try {
    $pdo = conectarBanco();

    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS vinculos_cuidadores (
            cuidador_id CHAR(36) NOT NULL,
            idoso_id CHAR(36) NOT NULL,
            created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
            PRIMARY KEY (cuidador_id, idoso_id)
         ) ENGINE=InnoDB'
    );

    $stmt = $pdo->prepare(
        "SELECT DISTINCT u.id, u.nome, u.cpf, u.created_at
         FROM usuarios u
         LEFT JOIN vinculos_cuidadores v
           ON v.idoso_id = u.id AND v.cuidador_id = :cuidador_id
         WHERE u.tipo = 'idoso'
           AND (u.cuidador_id = :cuidador_id_antigo OR v.cuidador_id IS NOT NULL)
         ORDER BY u.nome"
    );
    $stmt->execute([
        'cuidador_id' => $cuidadorId,
        'cuidador_id_antigo' => $cuidadorId,
    ]);
    $idosos = $stmt->fetchAll();

    responderJson(['idosos' => $idosos]);
} catch (Throwable $e) {
    error_log('[listar_idosos.php] ' . $e->getMessage());
    erroJson('Erro ao buscar idosos.', 500);
}
