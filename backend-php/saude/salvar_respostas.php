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
