export function validarUrlBancoDescartavel(url: string): string {
  const nomeBanco = decodeURIComponent(new URL(url).pathname.slice(1));
  if (!nomeBanco.endsWith('_test')) {
    throw new Error(
      'A integração só pode limpar um banco descartável cujo nome termine em _test.',
    );
  }
  return url;
}
