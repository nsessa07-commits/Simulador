import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { publicas } from './rotas-publicas.js';
import { admin } from './rotas-admin.js';

const app = express();
app.use(cors({ origin: process.env.CORS_ORIGIN }));
app.use('/api/admin', express.json({ limit: '1mb' })); // imagens dos bancos
app.use(express.json({ limit: '10kb' }));
app.use('/api', publicas);
app.use('/api/admin', admin);

// O Express 5 encaminha para aqui os erros das rotas assíncronas
app.use((erro, req, res, next) => {
  if (erro.code === 'ER_DUP_ENTRY') return res.status(409).json({ erro: 'Já existe um registo com essa sigla.' });
  if (erro.code === 'ER_NO_REFERENCED_ROW_2') return res.status(400).json({ erro: 'Banco inexistente.' });
  const status = erro.status || 500;
  if (status === 500) console.error(erro);
  res.status(status).json({ erro: status === 500 ? 'Erro interno do servidor.' : erro.message });
});

const porta = process.env.PORT || 3001;
app.listen(porta, () => console.log(`API em http://localhost:${porta}`));
