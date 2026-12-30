import { kz } from '../api.js';

export default function Resultado({ dados, comparacao, comInflacao }) {
  const maximo = Math.max(...dados.evolucao.map((e) => e.total));
  const cartoes = [
    ['Investe', dados.montante], ['Juros brutos', dados.juroBruto], ['Imposto (IAC)', dados.imposto],
    ['Ganho líquido', dados.juroLiquido], ['Recebe no fim', dados.total],
    ...(comInflacao ? [['Ganho real (após inflação)', dados.ganhoReal]] : []),
  ];
  return (
    <section>
      <h2>Resultado</h2>
      <div className="grelha">
        {cartoes.map(([nome, valor]) => (
          <div className="cartao" key={nome}><small>{nome}</small><strong>{kz(valor)}</strong></div>
        ))}
      </div>

      <h3>Evolução do valor, mês a mês</h3>
      <div className="grafico" role="img" aria-label={`De ${kz(dados.montante)} para ${kz(dados.total)}`}>
        {dados.evolucao.map((e) => (
          <div key={e.mes} style={{ height: `${(e.total / maximo) * 100}%` }} title={`Mês ${e.mes}: ${kz(e.total)}`} />
        ))}
      </div>

      {comparacao.length > 0 && (
        <>
          <h3>Comparação para o mesmo montante e prazo</h3>
          <div className="tabela">
            <table>
              <thead><tr><th>Banco</th><th>Taxa</th><th>Ganho líquido</th><th>Total</th></tr></thead>
              <tbody>
                {comparacao.map((c) => (
                  <tr key={c.banco}>
                    <td>{c.banco}<br /><small>{c.produto}</small></td>
                    <td>{c.taxaAnual}%</td><td>{kz(c.juroLiquido)}</td><td>{kz(c.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}
