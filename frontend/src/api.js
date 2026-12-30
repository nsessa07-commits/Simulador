const BASE_URL = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');

export async function api(caminho, { method = 'GET', body, chave } = {}) {
  const sufixo = caminho.startsWith('/') ? caminho : `/${caminho}`;
  const url = BASE_URL ? `${BASE_URL}/api${sufixo}` : `/api${sufixo}`;

  const resposta = await fetch(url, {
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
