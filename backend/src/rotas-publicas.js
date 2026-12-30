import { Router } from 'express';
import { db } from './db.js';
import { simular } from './calculo.js';
import { Erro, numero } from './validacao.js';

export const publicas = Router();

publicas.get('/bancos', async (req, res) => {
  const [rows] = await db.query('SELECT * FROM bancos ORDER BY nome');
  res.json(rows);
});

publicas.get('/bancos/:id/produtos', async (req, res) => {
  const id = numero(req.params.id, 'banco', { min: 1, inteiro: true });
  const [rows] = await db.query(
    'SELECT * FROM produtos WHERE banco_id = ? OR banco_id IS NULL ORDER BY taxa_anual DESC', [id]);
  res.json(rows);
});

function entrada(body = {}) {
  return {
    montante: numero(body.montante, 'montante', { min: 1, max: 1e12 }),
    meses: numero(body.meses, 'prazo', { min: 1, max: 360, inteiro: true }),
    inflacao: numero(body.inflacao || 0, 'inflação', { max: 1000 }),
    composto: body.composto === true,
  };
}

const calcular = (p, e) => simular({ ...e, taxaAnual: p.taxa_anual, taxaImposto: p.taxa_imposto });

publicas.post('/simular', async (req, res) => {
  const e = entrada(req.body);
  const id = numero(req.body.produtoId, 'produto', { min: 1, inteiro: true });
  const [[p]] = await db.query('SELECT * FROM produtos WHERE id = ?', [id]);
  if (!p) throw new Erro('Produto não encontrado.', 404);
  if (e.montante < p.montante_minimo) throw new Erro(`O montante mínimo é ${p.montante_minimo} Kz.`);
  if (e.meses < p.prazo_minimo_meses || e.meses > p.prazo_maximo_meses)
    throw new Erro(`Este produto aceita prazos de ${p.prazo_minimo_meses} a ${p.prazo_maximo_meses} meses.`);
  res.json(calcular(p, e));
});

// Melhor produto elegível de cada origem para o mesmo montante e prazo
publicas.post('/comparar', async (req, res) => {
  const e = entrada(req.body);
  const [rows] = await db.query(
    `SELECT p.*, COALESCE(b.sigla, 'Tesouro') AS banco FROM produtos p
     LEFT JOIN bancos b ON b.id = p.banco_id
     WHERE p.montante_minimo <= ? AND ? BETWEEN p.prazo_minimo_meses AND p.prazo_maximo_meses`,
    [e.montante, e.meses]);
  const melhores = new Map();
  for (const p of rows) {
    const r = calcular(p, e);
    if (!melhores.has(p.banco) || r.juroLiquido > melhores.get(p.banco).juroLiquido)
      melhores.set(p.banco, { banco: p.banco, produto: p.nome, taxaAnual: p.taxa_anual, juroLiquido: r.juroLiquido, total: r.total });
  }
  res.json([...melhores.values()].sort((a, b) => b.juroLiquido - a.juroLiquido));
});
