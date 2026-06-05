-- ============================================================
--  Carrito de Compras con Wompi - Esquema PostgreSQL
-- ============================================================

-- Tabla de productos
CREATE TABLE IF NOT EXISTS productos (
  id          SERIAL PRIMARY KEY,
  nombre      VARCHAR(255)   NOT NULL,
  descripcion TEXT,
  precio      NUMERIC(12, 2) NOT NULL,
  imagen      VARCHAR(500),
  stock       INT            NOT NULL DEFAULT 0,
  created_at  TIMESTAMP      DEFAULT NOW()
);

-- Tabla de pedidos
CREATE TABLE IF NOT EXISTS pedidos (
  id                    SERIAL PRIMARY KEY,
  referencia            VARCHAR(120)   UNIQUE NOT NULL,
  nombre_cliente        VARCHAR(255)   NOT NULL,
  email                 VARCHAR(255)   NOT NULL,
  total                 NUMERIC(12, 2) NOT NULL,
  estado                VARCHAR(50)    NOT NULL DEFAULT 'PENDIENTE',
  wompi_transaction_id  VARCHAR(255),
  created_at            TIMESTAMP      DEFAULT NOW()
);

-- Detalle del pedido
CREATE TABLE IF NOT EXISTS detalle_pedido (
  id               SERIAL PRIMARY KEY,
  pedido_id        INT            NOT NULL,
  producto_id      INT            NOT NULL,
  cantidad         INT            NOT NULL,
  precio_unitario  NUMERIC(12, 2) NOT NULL,
  FOREIGN KEY (pedido_id)   REFERENCES pedidos(id)   ON DELETE CASCADE,
  FOREIGN KEY (producto_id) REFERENCES productos(id) ON DELETE RESTRICT
);

-- Datos de prueba
INSERT INTO productos (nombre, descripcion, precio, imagen, stock) VALUES
('Camiseta Básica',        'Camiseta de algodón 100%, disponible en varios colores.', 45000,  'https://picsum.photos/seed/shirt/400/300',    50),
('Pantalón Jeans',         'Jean clásico azul corte recto, tallas 28-40.',           89000,  'https://picsum.photos/seed/jeans/400/300',    30),
('Zapatillas Running',     'Zapatillas ligeras con suela antideslizante.',            155000, 'https://picsum.photos/seed/shoes/400/300',    20),
('Mochila Urbana 20L',     'Mochila resistente con compartimento para laptop 15".',  75000,  'https://picsum.photos/seed/bag/400/300',      15),
('Gorra Deportiva',        'Gorra ajustable con visera curva.',                       35000,  'https://picsum.photos/seed/cap/400/300',      40),
('Chaqueta Impermeable',   'Chaqueta cortavientos, perfecta para la lluvia.',         185000, 'https://picsum.photos/seed/jacket/400/300',   10),
('Audífonos Bluetooth',    'Sonido HD, batería 20h, conexión multipunto.',            220000, 'https://picsum.photos/seed/headph/400/300',   25),
('Taza Térmica 500ml',     'Acero inoxidable, mantiene temperatura 12 horas.',        48000,  'https://picsum.photos/seed/mug/400/300',      60);
