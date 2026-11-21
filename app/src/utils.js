
export function formatarCpf(valor) {
  const digitos = String(valor || '').replace(/\D/g, '').slice(0, 11);

  if (digitos.length > 9) {
    return digitos.replace(/(\d{3})(\d{3})(\d{3})(\d{1,2})/, '$1.$2.$3-$4');
  }
  if (digitos.length > 6) {
    return digitos.replace(/(\d{3})(\d{3})(\d{1,3})/, '$1.$2.$3');
  }
  if (digitos.length > 3) {
    return digitos.replace(/(\d{3})(\d{1,3})/, '$1.$2');
  }
  return digitos;
}

export function limparCpf(valor) {
  return String(valor || '').replace(/\D/g, '');
}
