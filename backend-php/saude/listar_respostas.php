<?php


require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../config/helpers.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    erroJson('Método não permitido.', 405);
}

$usuarioLogado = exigirAutenticacao();

$idosoId = $_GET['idosoId'] ?? '';
if (!$idosoId) {
    erroJson('Parâmetro idosoId é obrigatório.');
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

    if ($usuarioLogado['tipo'] === 'cuidador') {
        $stmt = $pdo->prepare(
            'SELECT u.id
             FROM usuarios u
             LEFT JOIN vinculos_cuidadores v
               ON v.idoso_id = u.id AND v.cuidador_id = :cuidador_id
             WHERE u.id = :idoso_id
               AND u.tipo = :tipo
               AND (u.cuidador_id = :cuidador_id_antigo OR v.cuidador_id IS NOT NULL)
             LIMIT 1'
        );
        $stmt->execute([
            'cuidador_id' => $usuarioLogado['id'],
            'cuidador_id_antigo' => $usuarioLogado['id'],
            'idoso_id' => $idosoId,
            'tipo' => 'idoso',
        ]);
        if (!$stmt->fetch()) {
            erroJson('Você não tem permissão para acessar esses dados.', 403);
        }
    } elseif ($usuarioLogado['tipo'] === 'idoso' && $usuarioLogado['id'] !== $idosoId) {
        erroJson('Você só pode acessar seus próprios dados.', 403);
    }

    $stmt = $pdo->prepare(
        'SELECT * FROM respostas_saude
         WHERE idoso_id = :idoso_id
         ORDER BY data_preenchimento DESC'
    );
    $stmt->execute(['idoso_id' => $idosoId]);
    $respostas = $stmt->fetchAll();

    responderJson(['respostas' => $respostas]);
} catch (Throwable $e) {
    error_log('[listar_respostas.php] ' . $e->getMessage());
    erroJson('Erro ao buscar respostas.', 500);
}
