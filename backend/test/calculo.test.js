import test from 'node:test';
import assert from 'node:assert/strict';
import { simular } from '../src/calculo.js';

const base = { montante: 1_000_000, meses: 12, taxaAnual: 20, taxaImposto: 10 };

test('juro simples a 12 meses com IAC', () => {
  const r = simular(base);
  assert.equal(r.juroBruto, 200000);
  assert.equal(r.imposto, 20000);
  assert.equal(r.total, 1180000);
  assert.equal(r.evolucao.at(-1).total, r.total);
});

test('6 meses rende metade', () => assert.equal(simular({ ...base, meses: 6 }).juroBruto, 100000));

test('composto rende mais do que simples', () =>
  assert.ok(simular({ ...base, composto: true }).juroBruto > 200000));

test('inflação igual ao rendimento líquido anula o ganho real', () =>
  assert.equal(simular({ ...base, inflacao: 18 }).ganhoReal, 0));
