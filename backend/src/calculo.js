const arred = (v) => Math.round((v + Number.EPSILON) * 100) / 100;

// Juro simples: os juros são pagos no fim e não são reinvestidos.
// Juro composto: reinvestimento mensal (hipótese de comparação).
export function simular({ montante, meses, taxaAnual, taxaImposto, inflacao = 0, composto = false }) {
  const i = taxaAnual / 100;
  const juroAte = (m) => (composto ? montante * ((1 + i / 12) ** m - 1) : montante * i * (m / 12));
  const bruto = juroAte(meses);
  const imposto = bruto * (taxaImposto / 100);
  const liquido = bruto - imposto;
  const total = montante + liquido;
  const ganhoReal = total / (1 + inflacao / 100) ** (meses / 12) - montante;
  const evolucao = Array.from({ length: meses }, (_, k) => ({
    mes: k + 1,
    total: arred(montante + juroAte(k + 1) * (1 - taxaImposto / 100)),
  }));
  return {
    montante: arred(montante), meses,
    juroBruto: arred(bruto), imposto: arred(imposto), juroLiquido: arred(liquido),
    total: arred(total), ganhoReal: arred(ganhoReal), evolucao,
  };
}
