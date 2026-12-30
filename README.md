# Simulador de Investimentos Bancários

React (Vite) + Node.js (Express) + MySQL. Requer Node 20+ e MySQL 8 (ou MariaDB).

## Instalar

    mysql -u root -p -e "source database/schema.sql"
    mysql -u root -p -e "source database/seed.sql"

    cd backend
    cp .env.example .env    # preencha DB_PASSWORD e ADMIN_KEY
    npm install
    npm start

    # noutro terminal
    cd frontend
    npm install
    npm run dev             # abrir http://localhost:5173

No Windows, use `copy` em vez de `cp`.

## Já tinha a base de dados criada?

Importe `database/actualizar-imagem.sql` uma única vez.

## Testes

    cd backend && npm test

## Dados

As taxas de exemplo são as anunciadas em 28/12/2026 (Plataforma Media).
Prazos e montantes mínimos são valores de exemplo. Confirme tudo em cada banco
e actualize em "Administração".
