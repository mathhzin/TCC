<?php


require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../config/helpers.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    erroJson('Método não permitido.', 405);
}

$usuarioLogado = exigirAutenticacao();
$corpo = lerCorpoJson();

$idosoId = $corpo['idosoId'] ?? null;
$respostas = $corpo['respostas'] ?? null;

if (!$idosoId || !is_array($respostas)) {
    erroJson('idosoId e respostas são obrigatórios.');
}

try {
    $pdo = conectarBanco();

    if ($usuarioLogado['tipo'] === 'cuidador') {
        $stmt = $pdo->prepare('SELECT id, cuidador_id FROM usuarios WHERE id = :id LIMIT 1');
        $stmt->execute(['id' => $idosoId]);
        $idoso = $stmt->fetch();

        if (!$idoso || $idoso['cuidador_id'] !== $usuarioLogado['id']) {
            erroJson('Você não tem permissão para preencher dados desse idoso.', 403);
        }
    } elseif ($usuarioLogado['tipo'] === 'idoso' && $usuarioLogado['id'] !== $idosoId) {
        erroJson('Você só pode preencher seus próprios dados.', 403);
    }

    $resultado = $respostas['resultado'] ?? null;
    $resultadoJson = null;
    if (is_array($resultado)) {
        $resultadoJson = json_encode($resultado, JSON_UNESCAPED_UNICODE);
    }

    $campos = [
        'temperatura',
        'pressao',
        'frequencia_cardiaca',
        'frequencia_respiratoria',
        'saturacao',
        'glicemia',
    ];

    $colunas = ['id', 'idoso_id', 'preenchido_por', 'resultado_probabilidade'];
    $binds = [
        'id' => gerarUuid(),
        'idoso_id' => $idosoId,
        'preenchido_por' => $usuarioLogado['id'],
        'resultado_probabilidade' => $resultadoJson,
    ];

    foreach ($campos as $campo) {
        $colunas[] = $campo;
        $binds[$campo] = $respostas[$campo] ?? null;
    }

    $colunasSql = implode(', ', $colunas);
    $placeholders = ':' . implode(', :', array_keys($binds));

    $stmt = $pdo->prepare(
        'INSERT INTO respostas_saude (' . $colunasSql . ') VALUES (' . $placeholders . ')'
    );
    $stmt->execute($binds);

    $stmt = $pdo->prepare('SELECT * FROM respostas_saude WHERE id = :id');
    $stmt->execute(['id' => $binds['id']]);
    $registro = $stmt->fetch();

    responderJson(['registro' => $registro], 201);
} catch (Throwable $e) {
    error_log('[salvar_respostas.php] ' . $e->getMessage());
    erroJson('Erro ao salvar respostas.', 500);
}
