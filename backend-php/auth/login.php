<?php


require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../config/helpers.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    erroJson('Método não permitido.', 405);
}

$corpo = lerCorpoJson();
$cpf = limparCpf($corpo['cpf'] ?? '');
$senha = $corpo['senha'] ?? '';

if (!$cpf || !$senha) {
    erroJson('cpf e senha são obrigatórios.');
}

try {
    $pdo = conectarBanco();

    $stmt = $pdo->prepare(
        'SELECT id, nome, cpf, senha_hash, tipo, cuidador_id
         FROM usuarios WHERE cpf = :cpf LIMIT 1'
    );
    $stmt->execute(['cpf' => $cpf]);
    $usuario = $stmt->fetch();

    if (!$usuario || !password_verify($senha, $usuario['senha_hash'])) {
        erroJson('CPF ou senha inválidos.', 401);
    }

    unset($usuario['senha_hash']);

    $token = gerarToken([
        'id'   => $usuario['id'],
        'tipo' => $usuario['tipo'],
        'nome' => $usuario['nome'],
    ]);

    responderJson(['usuario' => $usuario, 'token' => $token]);
} catch (Throwable $e) {
    error_log('[login.php] ' . $e->getMessage());
    erroJson('Erro ao efetuar login.', 500);
}
