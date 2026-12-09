
-- ==========================================
-- YOKOVERSE - SCRIPT DE POBLACION SQL
-- Base de datos: yokoverse_db
-- ==========================================

-- 1. CATEGORIAS

INSERT INTO videojuegos_categoria (nombre, descripcion)
VALUES
('Acción', 'Videojuegos de combate y acción.'),
('Aventura', 'Videojuegos de exploración y aventura.'),
('RPG', 'Videojuegos de rol y progresión.'),
('Terror', 'Videojuegos de miedo y supervivencia.'),
('Deportes', 'Videojuegos deportivos.'),
('Carreras', 'Videojuegos de conducción y velocidad.');

-- 2. PLATAFORMAS

INSERT INTO videojuegos_plataforma (nombre, tipo, fabricante)
VALUES
('PC', 'PC', 'Varios'),
('PlayStation 5', 'CONSOLA', 'Sony'),
('Xbox Series X', 'CONSOLA', 'Microsoft'),
('Nintendo Switch', 'PORTATIL', 'Nintendo'),
('Android', 'MOVIL', 'Google');

-- 3. VIDEOJUEGOS

INSERT INTO videojuegos_videojuego
(nombre, descripcion, precio, fecha_lanzamiento,
 imagen, categoria_id, disponibilidad, activo, fecha_creacion)
VALUES
('Grand Theft Auto V',
 'Juego de mundo abierto ambientado en Los Santos.',
 19990, '2013-09-17', '',
 (SELECT id FROM videojuegos_categoria WHERE nombre = 'Acción'),
 'MULTIPLATAFORMA', 1, NOW()),

('God of War Ragnarök',
 'Aventura de Kratos y Atreus por los nueve reinos.',
 39990, '2022-11-09', '',
 (SELECT id FROM videojuegos_categoria WHERE nombre = 'Aventura'),
 'EXCLUSIVO_CONSOLA', 1, NOW()),

('Minecraft',
 'Juego de construcción, exploración y supervivencia.',
 24990, '2011-11-18', '',
 (SELECT id FROM videojuegos_categoria WHERE nombre = 'Aventura'),
 'MULTIPLATAFORMA', 1, NOW()),

('Resident Evil 4',
 'Juego de terror y supervivencia.',
 29990, '2023-03-24', '',
 (SELECT id FROM videojuegos_categoria WHERE nombre = 'Terror'),
 'MULTIPLATAFORMA', 1, NOW()),

('EA Sports FC 25',
 'Simulador de fútbol con equipos y jugadores.',
 34990, '2024-09-27', '',
 (SELECT id FROM videojuegos_categoria WHERE nombre = 'Deportes'),
 'MULTIPLATAFORMA', 1, NOW()),

('Forza Horizon 5',
 'Videojuego de carreras ambientado en México.',
 29990, '2021-11-09', '',
 (SELECT id FROM videojuegos_categoria WHERE nombre = 'Carreras'),
 'MULTIPLATAFORMA', 1, NOW()),

('Cyberpunk 2077',
 'RPG de mundo abierto ambientado en Night City.',
 24990, '2020-12-10', '',
 (SELECT id FROM videojuegos_categoria WHERE nombre = 'RPG'),
 'MULTIPLATAFORMA', 1, NOW()),

('The Legend of Zelda Tears of the Kingdom',
 'Aventura de exploración en el reino de Hyrule.',
 49990, '2023-05-12', '',
 (SELECT id FROM videojuegos_categoria WHERE nombre = 'Aventura'),
 'EXCLUSIVO_CONSOLA', 1, NOW());

-- 4. RELACION VIDEOJUEGOS Y PLATAFORMAS

-- GTA V
INSERT INTO videojuegos_videojuego_plataformas
(videojuego_id, plataforma_id)
SELECT v.id, p.id
FROM videojuegos_videojuego v
CROSS JOIN videojuegos_plataforma p
WHERE v.nombre = 'Grand Theft Auto V'
AND p.nombre IN ('PC', 'PlayStation 5', 'Xbox Series X');

-- God of War Ragnarök
INSERT INTO videojuegos_videojuego_plataformas
(videojuego_id, plataforma_id)
SELECT v.id, p.id
FROM videojuegos_videojuego v
CROSS JOIN videojuegos_plataforma p
WHERE v.nombre = 'God of War Ragnarök'
AND p.nombre IN ('PC', 'PlayStation 5');

-- Minecraft
INSERT INTO videojuegos_videojuego_plataformas
(videojuego_id, plataforma_id)
SELECT v.id, p.id
FROM videojuegos_videojuego v
CROSS JOIN videojuegos_plataforma p
WHERE v.nombre = 'Minecraft'
AND p.nombre IN ('PC', 'PlayStation 5', 'Xbox Series X', 'Nintendo Switch', 'Android');

-- Resident Evil 4
INSERT INTO videojuegos_videojuego_plataformas
(videojuego_id, plataforma_id)
SELECT v.id, p.id
FROM videojuegos_videojuego v
CROSS JOIN videojuegos_plataforma p
WHERE v.nombre = 'Resident Evil 4'
AND p.nombre IN ('PC', 'PlayStation 5', 'Xbox Series X');

-- EA Sports FC 25
INSERT INTO videojuegos_videojuego_plataformas
(videojuego_id, plataforma_id)
SELECT v.id, p.id
FROM videojuegos_videojuego v
CROSS JOIN videojuegos_plataforma p
WHERE v.nombre = 'EA Sports FC 25'
AND p.nombre IN ('PC', 'PlayStation 5', 'Xbox Series X', 'Nintendo Switch');

-- Forza Horizon 5
INSERT INTO videojuegos_videojuego_plataformas
(videojuego_id, plataforma_id)
SELECT v.id, p.id
FROM videojuegos_videojuego v
CROSS JOIN videojuegos_plataforma p
WHERE v.nombre = 'Forza Horizon 5'
AND p.nombre IN ('PC', 'Xbox Series X');

-- Cyberpunk 2077
INSERT INTO videojuegos_videojuego_plataformas
(videojuego_id, plataforma_id)
SELECT v.id, p.id
FROM videojuegos_videojuego v
CROSS JOIN videojuegos_plataforma p
WHERE v.nombre = 'Cyberpunk 2077'
AND p.nombre IN ('PC', 'PlayStation 5', 'Xbox Series X');

-- Zelda Tears of the Kingdom
INSERT INTO videojuegos_videojuego_plataformas
(videojuego_id, plataforma_id)
SELECT v.id, p.id
FROM videojuegos_videojuego v
CROSS JOIN videojuegos_plataforma p
WHERE v.nombre = 'The Legend of Zelda Tears of the Kingdom'
AND p.nombre = 'Nintendo Switch';

-- 5. COMPROBAR RESULTADOS

SELECT * FROM videojuegos_categoria;
SELECT * FROM videojuegos_plataforma;
SELECT * FROM videojuegos_videojuego;
