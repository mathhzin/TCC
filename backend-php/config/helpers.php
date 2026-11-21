<?php


require_once __DIR__ . '/config.php';

function gerarUuid(): string
{
    $dados = random_bytes(16);
    $dados[6] = chr((ord($dados[6]) & 0x0f) | 0x40); // versão 4
    $dados[8] = chr((ord($dados[8]) & 0x3f) | 0x80); // variante

    return vsprintf('%s%s-%s-%s-%s-%s%s%s', str_split(bin2hex($dados), 4));
}

function limparCpf(?string $cpf): string
{
    return preg_replace('/\D/', '', (string) $cpf);
}

function lerCorpoJson(): array
{
    $conteudo = file_get_contents('php://input');
    $dados = json_decode($conteudo, true);
    return is_array($dados) ? $dados : [];
}

function responderJson(array $dados, int $status = 200): void
{
    http_response_code($status);
    echo json_encode($dados, JSON_UNESCAPED_UNICODE);
    exit;
}

function erroJson(string $mensagem, int $status = 400): void
{
    responderJson(['erro' => $mensagem], $status);
}

// ------------------------------------------------------------------
// JWT (HS256) minimalista — suficiente para o escopo deste projeto.
// ------------------------------------------------------------------

function base64UrlEncode(string $dados): string
{
    return rtrim(strtr(base64_encode($dados), '+/', '-_'), '=');
}

function base64UrlDecode(string $dados): string
{
    $pad = strlen($dados) % 4;
    if ($pad > 0) {
        $dados .= str_repeat('=', 4 - $pad);
    }
    return base64_decode(strtr($dados, '-_', '+/'));
}

function gerarToken(array $payload): string
{
    $header = ['typ' => 'JWT', 'alg' => 'HS256'];
    $payload['exp'] = time() + JWT_EXPIRACAO;

    $segmentos = [
        base64UrlEncode(json_encode($header)),
        base64UrlEncode(json_encode($payload)),
    ];

    $assinaturaBase = implode('.', $segmentos);
    $assinatura = hash_hmac('sha256', $assinaturaBase, JWT_SECRET, true);
    $segmentos[] = base64UrlEncode($assinatura);

    return implode('.', $segmentos);
}

/**
 * Retorna o payload decodificado se o token for válido, ou null caso
 * contrário (assinatura inválida, malformado ou expirado).
 */
function validarToken(?string $token): ?array
{
    if (!$token) {
        return null;
    }

    $partes = explode('.', $token);
    if (count($partes) !== 3) {
        return null;
    }

    [$header64, $payload64, $assinatura64] = $partes;

    $assinaturaEsperada = base64UrlEncode(
        hash_hmac('sha256', "$header64.$payload64", JWT_SECRET, true)
    );

    if (!hash_equals($assinaturaEsperada, $assinatura64)) {
        return null;
    }

    $payload = json_decode(base64UrlDecode($payload64), true);
    if (!is_array($payload)) {
        return null;
    }

    if (isset($payload['exp']) && $payload['exp'] < time()) {
        return null; // token expirado
    }

    return $payload;
}

/**
 * Extrai o token do cabeçalho "Authorization: Bearer ..." e retorna o
 * payload do usuário autenticado. Encerra a requisição com 401 se
 * o token não existir ou for inválido.
 */
function exigirAutenticacao(): array
{
    $headers = function_exists('getallheaders') ? getallheaders() : [];
    $authHeader = $headers['Authorization'] ?? $headers['authorization'] ?? '';

    if (!$authHeader && isset($_SERVER['HTTP_AUTHORIZATION'])) {
        $authHeader = $_SERVER['HTTP_AUTHORIZATION'];
    }

    if (!str_starts_with($authHeader, 'Bearer ')) {
        erroJson('Token não informado.', 401);
    }

    $token = substr($authHeader, 7);
    $payload = validarToken($token);

    if (!$payload) {
        erroJson('Token inválido ou expirado.', 401);
    }

    return $payload; // ['id' => ..., 'tipo' => ..., 'nome' => ..., 'exp' => ...]
}
