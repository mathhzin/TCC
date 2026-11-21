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

    if ($usuarioLogado['tipo'] === 'cuidador') {
        $stmt = $pdo->prepare('SELECT cuidador_id FROM usuarios WHERE id = :id LIMIT 1');
        $stmt->execute(['id' => $idosoId]);
        $idoso = $stmt->fetch();

        if (!$idoso || $idoso['cuidador_id'] !== $usuarioLogado['id']) {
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
