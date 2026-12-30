import { Router } from 'express';
import { timingSafeEqual } from 'node:crypto';
import { db } from './db.js';
import { Erro, numero, texto, imagem } from './validacao.js';

export const admin = Router();

admin.use((req, res, next) => {
  const dada = Buffer.from(req.get('x-admin-key') || '');
  const certa = Buffer.from(process.env.ADMIN_KEY || '');
  if (!certa.length || dada.length !== certa.length || !timingSafeEqual(dada, certa))
    throw new Erro('Chave de administrador inválida.', 401);
  next();
});

const TIPOS = ['deposito_prazo', 'obrigacao_tesouro', 'bilhete_tesouro', 'fundo'];

function produto(b = {}) {
  if (!TIPOS.includes(b.tipo)) throw new Erro('Tipo de produto inválido.');
  const min = numero(b.prazo_minimo_meses, 'prazo mínimo', { min: 1, max: 360, inteiro: true });
  return {
    banco_id: b.banco_id ? numero(b.banco_id, 'banco', { min: 1, inteiro: true }) : null,
    nome: texto(b.nome, 'nome'),
    tipo: b.tipo,
    taxa_anual: numero(b.taxa_anual, 'taxa anual', { max: 999 }),
    taxa_imposto: numero(b.taxa_imposto, 'imposto', { max: 100 }),
    montante_minimo: numero(b.montante_minimo, 'montante mínimo'),
    prazo_minimo_meses: min,
    prazo_maximo_meses: numero(b.prazo_maximo_meses, 'prazo máximo', { min, max: 360, inteiro: true }),
    fonte: texto(b.fonte, 'fonte', 255),
    actualizado_em: new Date().toISOString().slice(0, 10),
  };
}

const idDe = (req) => numero(req.params.id, 'id', { min: 1, inteiro: true });

const banco = (b = {}) => ({
  sigla: texto(b.sigla, 'sigla', 20),
  nome: texto(b.nome, 'nome'),
  imagem: imagem(b.imagem),
});

admin.post('/bancos', async (req, res) => {
  const [r] = await db.query('INSERT INTO bancos SET ?', [banco(req.body)]);
  res.status(201).json({ id: r.insertId });
});

admin.put('/bancos/:id', async (req, res) => {
  const [r] = await db.query('UPDATE bancos SET ? WHERE id = ?', [banco(req.body), idDe(req)]);
  if (!r.affectedRows) throw new Erro('Banco não encontrado.', 404);
  res.status(204).end();
});

admin.delete('/bancos/:id', async (req, res) => {
  const [r] = await db.query('DELETE FROM bancos WHERE id = ?', [idDe(req)]);
  if (!r.affectedRows) throw new Erro('Banco não encontrado.', 404);
  res.status(204).end();
});

admin.get('/produtos', async (req, res) => {
  const [rows] = await db.query('SELECT * FROM produtos ORDER BY banco_id, nome');
  res.json(rows);
});

admin.post('/produtos', async (req, res) => {
  const [r] = await db.query('INSERT INTO produtos SET ?', [produto(req.body)]);
  res.status(201).json({ id: r.insertId });
});

admin.put('/produtos/:id', async (req, res) => {
  const [r] = await db.query('UPDATE produtos SET ? WHERE id = ?', [produto(req.body), idDe(req)]);
  if (!r.affectedRows) throw new Erro('Produto não encontrado.', 404);
  res.status(204).end();
});

admin.delete('/produtos/:id', async (req, res) => {
  const [r] = await db.query('DELETE FROM produtos WHERE id = ?', [idDe(req)]);
  if (!r.affectedRows) throw new Erro('Produto não encontrado.', 404);
  res.status(204).end();
});
