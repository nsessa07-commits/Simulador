export class Erro extends Error {
  constructor(mensagem, status = 400) { super(mensagem); this.status = status; }
}

export function numero(valor, campo, { min = 0, max = 1e15, inteiro = false } = {}) {
  const n = Number(valor);
  if (valor === '' || valor == null || !Number.isFinite(n) || n < min || n > max || (inteiro && !Number.isInteger(n)))
    throw new Erro(`Valor inválido em "${campo}".`);
  return n;
}

export function texto(valor, campo, max = 120) {
  if (typeof valor !== 'string' || !valor.trim() || valor.length > max) throw new Erro(`Preencha o campo "${campo}".`);
  return valor.trim();
}

export function imagem(valor) {
  if (!valor) return null;
  if (typeof valor !== 'string' || valor.length > 500_000 || !/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+=*$/.test(valor))
    throw new Erro('Imagem inválida. Use PNG, JPG ou WEBP.');
  return valor;
}
