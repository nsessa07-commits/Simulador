export async function api(caminho, { method = 'GET', body, chave } = {}) {
  const resposta = await fetch('/api' + caminho, {
    method,
    headers: { 'Content-Type': 'application/json', ...(chave && { 'x-admin-key': chave }) },
    body: body && JSON.stringify(body),
  });
  if (resposta.status === 204) return null;
  const dados = await resposta.json().catch(() => ({}));
  if (!resposta.ok) throw new Error(dados.erro || 'Não foi possível contactar o servidor.');
  return dados;
}

export const kz = (v) => new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(v);

export const TIPOS = {
  deposito_prazo: 'Depósito a prazo',
  obrigacao_tesouro: 'Obrigação do Tesouro',
  bilhete_tesouro: 'Bilhete do Tesouro',
  fundo: 'Fundo de investimento',
};
