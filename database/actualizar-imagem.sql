-- Só para bases de dados criadas antes das imagens. Executar uma única vez.
USE simulador;
ALTER TABLE bancos ADD COLUMN imagem MEDIUMTEXT NULL;
