SET NAMES utf8mb4;
CREATE DATABASE IF NOT EXISTS simulador CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE simulador;

CREATE TABLE IF NOT EXISTS bancos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  sigla VARCHAR(20) NOT NULL UNIQUE,
  nome VARCHAR(120) NOT NULL,
  imagem MEDIUMTEXT NULL
);

-- banco_id NULL = título público, disponível através de qualquer banco
CREATE TABLE IF NOT EXISTS produtos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  banco_id INT NULL,
  nome VARCHAR(120) NOT NULL,
  tipo ENUM('deposito_prazo','obrigacao_tesouro','bilhete_tesouro','fundo') NOT NULL,
  taxa_anual DECIMAL(5,2) NOT NULL,
  taxa_imposto DECIMAL(5,2) NOT NULL DEFAULT 10.00,
  montante_minimo DECIMAL(18,2) NOT NULL,
  prazo_minimo_meses INT NOT NULL,
  prazo_maximo_meses INT NOT NULL,
  fonte VARCHAR(255) NOT NULL,
  actualizado_em DATE NOT NULL,
  FOREIGN KEY (banco_id) REFERENCES bancos(id) ON DELETE CASCADE
);
