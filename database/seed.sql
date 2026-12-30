SET NAMES utf8mb4;
USE simulador;
-- ATENÇÃO: taxas anunciadas ("até"), Plataforma Media, 28/12/2026.
-- Montantes mínimos e prazos são VALORES DE EXEMPLO. Confirmar em cada banco.
INSERT INTO bancos (sigla, nome) VALUES
 ('BNI','Banco de Negócios Internacional'),
 ('BAI','Banco Angolano de Investimentos'),
 ('BCI','Banco de Comércio e Indústria'),
 ('YETU','Banco Yetu');

INSERT INTO produtos (banco_id,nome,tipo,taxa_anual,montante_minimo,prazo_minimo_meses,prazo_maximo_meses,fonte,actualizado_em) VALUES
 (1,'Depósito a prazo MN','deposito_prazo',20.00,100000,3,12,'Taxa: Plataforma Media; prazo e mínimo: exemplo','2026-12-28'),
 (2,'Depósito a prazo MN','deposito_prazo',18.50,100000,3,12,'Taxa: Plataforma Media; prazo e mínimo: exemplo','2026-12-28'),
 (3,'Depósito a prazo MN','deposito_prazo',17.00,100000,3,12,'Taxa: Plataforma Media; prazo e mínimo: exemplo','2026-12-28'),
 (4,'Depósito a prazo MN','deposito_prazo',16.00,100000,3,12,'Taxa: Plataforma Media; prazo e mínimo: exemplo','2026-12-28'),
 (NULL,'Obrigações do Tesouro Não Reajustáveis','obrigacao_tesouro',15.25,100000,24,60,'Taxa: Plataforma Media; prazo e mínimo: exemplo','2026-12-28');
