-- ============================================================
-- Fronda · tienda de plantas (plantas, semillas, macetas, herramientas y sustrato)
-- Esquema y datos de ejemplo (PostgreSQL 16)
-- Se ejecuta automáticamente la primera vez que se crea el volumen de la base de datos.
--
-- Los enums se guardan como VARCHAR + CHECK (no como enums nativos de PostgreSQL) para
-- poder asignarlos directamente en Java con @Enumerated(EnumType.STRING).
-- ============================================================

-- ------------------------------------------------------------
-- USUARIOS
-- password_hash es NULL para usuarios que solo inician sesión con Google.
-- ------------------------------------------------------------
CREATE TABLE users (
    id            BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    email         VARCHAR(255) NOT NULL UNIQUE,
    name          VARCHAR(120) NOT NULL,
    password_hash VARCHAR(255),
    google_id     VARCHAR(64) UNIQUE,
    role          VARCHAR(10) NOT NULL DEFAULT 'USER',
    created_at    TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_users_role CHECK (role IN ('USER','ADMIN')),
    CONSTRAINT chk_users_auth CHECK (password_hash IS NOT NULL OR google_id IS NOT NULL)
);

-- ------------------------------------------------------------
-- CATEGORÍAS
-- ------------------------------------------------------------
CREATE TABLE categories (
    id   BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name VARCHAR(80) NOT NULL UNIQUE,
    slug VARCHAR(80) NOT NULL UNIQUE
);

-- ------------------------------------------------------------
-- PRODUCTOS
-- El precio y el stock NO se guardan aquí: están en product_variants.
-- Los atributos de cuidado son NULL en los productos que no son plantas
-- (macetas, herramientas, sustrato...). Se usan en los filtros del catálogo.
-- ------------------------------------------------------------
CREATE TABLE products (
    id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    category_id     BIGINT NOT NULL REFERENCES categories(id),
    name            VARCHAR(150) NOT NULL,
    slug            VARCHAR(150) NOT NULL UNIQUE,
    scientific_name VARCHAR(150),
    description     TEXT,
    image_url       VARCHAR(255),   -- ruta de subida en /uploads/products/ o una URL absoluta
    light           VARCHAR(6),     -- LOW / MEDIUM / HIGH
    watering        VARCHAR(6),     -- LOW / MEDIUM / HIGH
    difficulty      VARCHAR(6),     -- EASY / MEDIUM / HARD
    pet_safe        BOOLEAN,        -- TRUE = no tóxico para perros y gatos
    placement       VARCHAR(7),     -- INDOOR / OUTDOOR / BOTH
    active          BOOLEAN NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_products_light      CHECK (light      IS NULL OR light      IN ('LOW','MEDIUM','HIGH')),
    CONSTRAINT chk_products_watering   CHECK (watering   IS NULL OR watering   IN ('LOW','MEDIUM','HIGH')),
    CONSTRAINT chk_products_difficulty CHECK (difficulty IS NULL OR difficulty IN ('EASY','MEDIUM','HARD')),
    CONSTRAINT chk_products_placement  CHECK (placement  IS NULL OR placement  IN ('INDOOR','OUTDOOR','BOTH'))
);
CREATE INDEX idx_products_category ON products(category_id);
CREATE INDEX idx_products_light    ON products(light);
CREATE INDEX idx_products_pet_safe ON products(pet_safe);

-- ------------------------------------------------------------
-- VARIANTES DEL PRODUCTO (lo que se compra realmente: tamaño de maceta, tamaño del saco...)
-- ------------------------------------------------------------
CREATE TABLE product_variants (
    id                  BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    product_id          BIGINT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    sku                 VARCHAR(40) NOT NULL UNIQUE,
    label               VARCHAR(80) NOT NULL,     -- p. ej., 'Maceta 12 cm', 'Saco 5 L'
    price               NUMERIC(8,2) NOT NULL,
    stock               INT NOT NULL DEFAULT 0,
    low_stock_threshold INT NOT NULL DEFAULT 5,
    active              BOOLEAN NOT NULL DEFAULT TRUE,
    CONSTRAINT chk_variants_price CHECK (price >= 0),
    CONSTRAINT chk_variants_stock CHECK (stock >= 0)
);
CREATE INDEX idx_variants_product ON product_variants(product_id);

-- ------------------------------------------------------------
-- ARTÍCULOS DEL CARRITO (carrito guardado en la base de datos, una fila por usuario y variante)
-- ------------------------------------------------------------
CREATE TABLE cart_items (
    id         BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id    BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    variant_id BIGINT NOT NULL REFERENCES product_variants(id) ON DELETE CASCADE,
    quantity   INT NOT NULL DEFAULT 1,
    added_at   TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_cart_qty CHECK (quantity > 0),
    CONSTRAINT uq_cart_user_variant UNIQUE (user_id, variant_id)
);

-- ------------------------------------------------------------
-- PEDIDOS
-- ------------------------------------------------------------
CREATE TABLE orders (
    id               BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id          BIGINT NOT NULL REFERENCES users(id),
    status           VARCHAR(12) NOT NULL DEFAULT 'PENDING',
    total            NUMERIC(10,2) NOT NULL,
    shipping_name    VARCHAR(120) NOT NULL,
    shipping_address VARCHAR(255) NOT NULL,
    shipping_city    VARCHAR(100) NOT NULL,
    shipping_zip     VARCHAR(20)  NOT NULL,
    shipping_country VARCHAR(80)  NOT NULL DEFAULT 'España',
    created_at       TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_orders_status CHECK (status IN ('PENDING','PREPARED','SHIPPED','DELIVERED','CANCELLED'))
);
CREATE INDEX idx_orders_user   ON orders(user_id);
CREATE INDEX idx_orders_status ON orders(status);

-- ------------------------------------------------------------
-- LÍNEAS DE PEDIDO
-- unit_price, product_name y variant_label son INSTANTÁNEAS:
-- los pedidos anteriores no cambian aunque después cambien los precios o nombres.
-- ------------------------------------------------------------
CREATE TABLE order_items (
    id         BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    order_id   BIGINT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    variant_id BIGINT NOT NULL REFERENCES product_variants(id),
    product_name  VARCHAR(150) NOT NULL,   -- instantánea, igual que unit_price
    variant_label VARCHAR(80)  NOT NULL,   -- instantánea
    quantity   INT NOT NULL,
    unit_price NUMERIC(8,2) NOT NULL,
    CONSTRAINT chk_items_qty CHECK (quantity > 0)
);
CREATE INDEX idx_items_order ON order_items(order_id);

-- ============================================================
-- DATOS DE EJEMPLO
-- Son datos de ejemplo: comprueba la información de cuidados y seguridad para mascotas
-- antes de usarlos en una tienda real.
-- (El usuario administrador se crea más adelante al iniciar el backend,
--  así que la contraseña nunca se guarda aquí en texto plano.)
--
-- Escala usada para "light":
--   LOW    = poca luz (habitaciones orientadas al norte)
--   MEDIUM = luz brillante e indirecta
--   HIGH   = sol directo / mucha luz
-- Los productos de ejemplo no incluyen fotos; las imágenes se suben desde administración.
-- ============================================================

INSERT INTO categories (name, slug) VALUES
    ('Plantas de interior',      'plantas-de-interior'),
    ('Plantas de exterior',      'plantas-de-exterior'),
    ('Semillas',                 'semillas'),
    ('Macetas',                  'macetas'),
    ('Herramientas y accesorios','herramientas-y-accesorios'),
    ('Sustratos y abonos',       'sustratos-y-abonos');

-- Productos. La categoría se busca por slug para no usar identificadores fijos.
INSERT INTO products (category_id, name, slug, scientific_name, description, image_url, light, watering, difficulty, pet_safe, placement)
SELECT c.id, v.name, v.slug, v.sci, v.descr, NULL,
       v.light, v.watering, v.difficulty, v.pet_safe, v.placement
FROM (VALUES
 -- ===== Plantas de interior (17) =====
 ('plantas-de-interior','Monstera','monstera','Monstera deliciosa','Hojas grandes y perforadas. Luz brillante sin sol directo; riega cuando el sustrato esté seco en superficie.','MEDIUM','MEDIUM','EASY',FALSE,'INDOOR'),
 ('plantas-de-interior','Pothos','pothos','Epipremnum aureum','Colgante e indestructible. Tolera poca luz y algún olvido de riego.','LOW','MEDIUM','EASY',FALSE,'INDOOR'),
 ('plantas-de-interior','Sansevieria','sansevieria','Dracaena trifasciata','Hojas rígidas y verticales. Aguanta casi todo: poca luz y riego escaso.','LOW','LOW','EASY',FALSE,'INDOOR'),
 ('plantas-de-interior','Zamioculca','zamioculca','Zamioculcas zamiifolia','Hojas brillantes y muy resistente. Riega poco, sobre todo en invierno.','LOW','LOW','EASY',FALSE,'INDOOR'),
 ('plantas-de-interior','Calathea Orbifolia','calathea-orbifolia','Goeppertia orbifolia','Hojas redondas rayadas en plata. Le gusta la humedad y el agua sin cal.','MEDIUM','HIGH','HARD',TRUE,'INDOOR'),
 ('plantas-de-interior','Helecho de Boston','helecho-de-boston','Nephrolepis exaltata','Frondas arqueadas y frondosas. Necesita humedad y sustrato siempre ligeramente húmedo.','MEDIUM','HIGH','MEDIUM',TRUE,'INDOOR'),
 ('plantas-de-interior','Planta araña','planta-arana','Chlorophytum comosum','Crece rápido y da hijuelos para multiplicarla. Segura si tienes mascotas.','MEDIUM','MEDIUM','EASY',TRUE,'INDOOR'),
 ('plantas-de-interior','Ficus lyrata','ficus-lyrata','Ficus lyrata','Hojas grandes en forma de violín. Luz brillante indirecta y mucha estabilidad: no le gustan los cambios de sitio.','MEDIUM','MEDIUM','HARD',FALSE,'INDOOR'),
 ('plantas-de-interior','Gomero','gomero','Ficus elastica','Hojas grandes, gruesas y brillantes. Muy resistente; límpiale el polvo con un paño húmedo.','MEDIUM','MEDIUM','EASY',FALSE,'INDOOR'),
 ('plantas-de-interior','Aloe vera','aloe-vera','Aloe vera','Suculenta de hojas carnosas. Mucha luz y riego solo cuando la tierra esté completamente seca.','HIGH','LOW','EASY',FALSE,'INDOOR'),
 ('plantas-de-interior','Echeveria','echeveria','Echeveria elegans','Roseta compacta de tono azulado. Necesita mucha luz y casi nada de agua.','HIGH','LOW','EASY',TRUE,'INDOOR'),
 ('plantas-de-interior','Haworthia','haworthia','Haworthiopsis attenuata','Suculenta pequeña con rayas blancas. Ideal para escritorios y estanterías con luz suave.','MEDIUM','LOW','EASY',TRUE,'INDOOR'),
 ('plantas-de-interior','Peperomia','peperomia','Peperomia obtusifolia','Hojas carnosas y brillantes, de porte compacto. Riego moderado y luz indirecta.','MEDIUM','MEDIUM','EASY',TRUE,'INDOOR'),
 ('plantas-de-interior','Fitonia','fitonia','Fittonia albivenis','Hojas con nervios de colores. Pide humedad constante y un ambiente resguardado.','MEDIUM','HIGH','MEDIUM',TRUE,'INDOOR'),
 ('plantas-de-interior','Palmera areca','palmera-areca','Dypsis lutescens','Palmera de hojas finas y arqueadas, para dar volumen a una esquina luminosa.','MEDIUM','MEDIUM','MEDIUM',TRUE,'INDOOR'),
 ('plantas-de-interior','Orquídea Phalaenopsis','orquidea-phalaenopsis','Phalaenopsis spp.','Floración duradera. Se riega por inmersión cada pocos días y no tolera el agua estancada.','MEDIUM','MEDIUM','MEDIUM',TRUE,'INDOOR'),
 ('plantas-de-interior','Spatiphyllum','spatiphyllum','Spathiphyllum wallisii','Flor blanca elegante y tolerante a la poca luz. Te avisa cuando tiene sed: las hojas se caen.','LOW','HIGH','EASY',FALSE,'INDOOR'),

 -- ===== Plantas de exterior (8) =====
 ('plantas-de-exterior','Lavanda','lavanda','Lavandula angustifolia','Aromática y muy atractiva para polinizadores. Pleno sol y poco riego.','HIGH','LOW','EASY',FALSE,'OUTDOOR'),
 ('plantas-de-exterior','Romero','romero','Salvia rosmarinus','Aromática perenne para cocinar. Sol directo y riego espaciado.','HIGH','LOW','EASY',TRUE,'OUTDOOR'),
 ('plantas-de-exterior','Geranio','geranio','Pelargonium x hortorum','Floración abundante casi todo el año. Sol y riego moderado.','HIGH','MEDIUM','EASY',FALSE,'OUTDOOR'),
 ('plantas-de-exterior','Hortensia','hortensia','Hydrangea macrophylla','Grandes flores en bola. Semisombra y riego abundante, sobre todo en verano.','MEDIUM','HIGH','MEDIUM',FALSE,'OUTDOOR'),
 ('plantas-de-exterior','Jazmín','jazmin','Jasminum officinale','Trepadora muy perfumada, perfecta para pérgolas y vallas. Sol y riego moderado.','HIGH','MEDIUM','EASY',TRUE,'OUTDOOR'),
 ('plantas-de-exterior','Petunia','petunia','Petunia x hybrida','Flor de balcón de colores intensos y floración continua en la temporada cálida.','HIGH','MEDIUM','EASY',TRUE,'OUTDOOR'),
 ('plantas-de-exterior','Hiedra','hiedra','Hedera helix','Trepadora o colgante de hoja perenne. Crece incluso en zonas de sombra.','MEDIUM','MEDIUM','EASY',FALSE,'BOTH'),
 ('plantas-de-exterior','Tomillo','tomillo','Thymus vulgaris','Aromática de cocina y de porte bajo. Pleno sol y poco riego.','HIGH','LOW','EASY',TRUE,'OUTDOOR'),

 -- ===== Semillas (8) =====
 ('semillas','Semillas de albahaca genovesa','semillas-albahaca','Ocimum basilicum','Sobre de semillas para huerto urbano. Siembra en primavera con mucha luz.','HIGH','MEDIUM','EASY',TRUE,'BOTH'),
 ('semillas','Semillas de girasol enano','semillas-girasol','Helianthus annuus','Girasol de porte bajo, ideal para macetas grandes en terrazas soleadas.','HIGH','MEDIUM','EASY',TRUE,'OUTDOOR'),
 ('semillas','Semillas de caléndula','semillas-calendula','Calendula officinalis','Flor naranja comestible, muy fácil de sembrar directamente en tierra.','HIGH','MEDIUM','EASY',TRUE,'OUTDOOR'),
 ('semillas','Semillas de perejil','semillas-perejil','Petroselinum crispum','Germina despacio: ten paciencia, puede tardar hasta 4 semanas. Para huerto en maceta con luz abundante.','MEDIUM','MEDIUM','EASY',FALSE,'BOTH'),
 ('semillas','Semillas de tomate cherry','semillas-tomate-cherry','Solanum lycopersicum','Variedad pequeña y dulce para cultivar en maceta grande. Pleno sol y riego regular.','HIGH','HIGH','MEDIUM',FALSE,'OUTDOOR'),
 ('semillas','Semillas de capuchina','semillas-capuchina','Tropaeolum majus','Flores y hojas comestibles con sabor picante. Se siembra directamente en tierra.','HIGH','MEDIUM','EASY',TRUE,'OUTDOOR'),
 ('semillas','Semillas de zinnia','semillas-zinnia','Zinnia elegans','Flores de colores vivos que duran todo el verano y atraen mariposas.','HIGH','MEDIUM','EASY',TRUE,'OUTDOOR'),
 ('semillas','Semillas de lavanda','semillas-lavanda','Lavandula angustifolia','Para sembrar a principios de primavera. Tardan en germinar, pero la planta es muy longeva.','HIGH','LOW','MEDIUM',FALSE,'OUTDOOR')
) AS v(cat, name, slug, sci, descr, light, watering, difficulty, pet_safe, placement)
JOIN categories c ON c.slug = v.cat;

-- Productos que no son plantas: los atributos de cuidado quedan en NULL.
INSERT INTO products (category_id, name, slug, description, image_url)
SELECT c.id, v.name, v.slug, v.descr, NULL
FROM (VALUES
 -- ===== Macetas (5) =====
 ('macetas','Maceta de cerámica blanca','maceta-ceramica-blanca','Cerámica esmaltada con plato incluido y agujero de drenaje.'),
 ('macetas','Maceta de terracota','maceta-terracota','Barro clásico y poroso, perfecto para plantas que odian el exceso de agua.'),
 ('macetas','Maceta de plástico con plato','maceta-plastico','Ligera y económica, con plato de recogida de agua y drenaje.'),
 ('macetas','Maceta autorriego','maceta-autorriego','Con depósito de agua interior: perfecta si te olvidas de regar o te vas de vacaciones.'),
 ('macetas','Cubremacetas de mimbre','cubremacetas-mimbre','Cesto trenzado para disimular la maceta de vivero. No lleva drenaje: se usa por fuera.'),
 -- ===== Herramientas y accesorios (6) =====
 ('herramientas-y-accesorios','Tijeras de podar','tijeras-de-podar','Hoja de acero inoxidable con muelle y bloqueo de seguridad.'),
 ('herramientas-y-accesorios','Regadera de acero','regadera-de-acero','Pico largo para regar sin mojar las hojas.'),
 ('herramientas-y-accesorios','Pulverizador de cristal','pulverizador-cristal','Para dar humedad a helechos y calatheas.'),
 ('herramientas-y-accesorios','Guantes de jardinería','guantes-jardineria','Palma recubierta de látex, transpirables y con buen agarre.'),
 ('herramientas-y-accesorios','Pala de mano','pala-de-mano','Acero inoxidable con mango ergonómico, para trasplantar y airear.'),
 ('herramientas-y-accesorios','Medidor de humedad','medidor-humedad','Sonda para saber cuándo regar de verdad, sin adivinar.'),
 -- ===== Sustratos y abonos (5) =====
 ('sustratos-y-abonos','Sustrato universal','sustrato-universal','Mezcla aireada con turba y perlita para casi cualquier planta.'),
 ('sustratos-y-abonos','Sustrato para cactus y suculentas','sustrato-cactus','Muy drenante, con arena y perlita.'),
 ('sustratos-y-abonos','Abono líquido universal','abono-liquido','Fertilizante líquido concentrado para todo el año.'),
 ('sustratos-y-abonos','Perlita','perlita','Aligera el sustrato y mejora el drenaje. Se mezcla con tierra universal.'),
 ('sustratos-y-abonos','Sustrato para orquídeas','sustrato-orquideas','Corteza de pino calibrada para raíces aéreas que necesitan ventilación.')
) AS v(cat, name, slug, descr)
JOIN categories c ON c.slug = v.cat;

-- Variantes. El producto se busca por slug.
INSERT INTO product_variants (product_id, sku, label, price, stock)
SELECT p.id, v.sku, v.label, v.price, v.stock
FROM (VALUES
 -- Plantas de interior
 ('monstera','MON-12','Maceta 12 cm',14.90,25),
 ('monstera','MON-19','Maceta 19 cm',29.90,12),
 ('pothos','POT-12','Maceta 12 cm',8.90,40),
 ('pothos','POT-17','Maceta 17 cm, colgante',15.90,18),
 ('sansevieria','SAN-12','Maceta 12 cm',11.90,30),
 ('sansevieria','SAN-17','Maceta 17 cm',22.90,10),
 ('zamioculca','ZAM-17','Maceta 17 cm',24.90,14),
 ('calathea-orbifolia','CAL-14','Maceta 14 cm',19.90,3),     -- stock bajo a propósito
 ('helecho-de-boston','HEL-14','Maceta 14 cm',12.90,22),
 ('planta-arana','ARA-12','Maceta 12 cm',7.90,35),
 ('planta-arana','ARA-17','Maceta 17 cm',13.90,15),
 ('ficus-lyrata','FIL-17','Maceta 17 cm',34.90,9),
 ('ficus-lyrata','FIL-24','Maceta 24 cm',59.90,4),
 ('gomero','GOM-14','Maceta 14 cm',14.90,20),
 ('gomero','GOM-21','Maceta 21 cm',29.90,10),
 ('aloe-vera','ALO-10','Maceta 10 cm',6.90,45),
 ('aloe-vera','ALO-14','Maceta 14 cm',12.90,20),
 ('echeveria','ECH-8','Maceta 8 cm',4.90,60),
 ('haworthia','HAW-8','Maceta 8 cm',5.90,50),
 ('peperomia','PEP-12','Maceta 12 cm',9.90,30),
 ('fitonia','FIT-9','Maceta 9 cm',5.90,28),
 ('palmera-areca','ARE-17','Maceta 17 cm',21.90,12),
 ('palmera-areca','ARE-24','Maceta 24 cm',44.90,6),
 ('orquidea-phalaenopsis','ORQ-12-1V','Maceta 12 cm, 1 vara',17.90,16),
 ('orquidea-phalaenopsis','ORQ-12-2V','Maceta 12 cm, 2 varas',26.90,8),
 ('spatiphyllum','SPA-14','Maceta 14 cm',13.90,24),
 ('spatiphyllum','SPA-19','Maceta 19 cm',24.90,11),
 -- Plantas de exterior
 ('lavanda','LAV-14','Maceta 14 cm',6.90,50),
 ('lavanda','LAV-19','Maceta 19 cm',12.90,20),
 ('romero','ROM-14','Maceta 14 cm',5.90,45),
 ('geranio','GER-14','Maceta 14 cm',4.90,0),                 -- agotado a propósito
 ('hortensia','HOR-19','Maceta 19 cm',16.90,14),
 ('hortensia','HOR-24','Maceta 24 cm',27.90,7),
 ('jazmin','JAZ-19','Maceta 19 cm, con tutor',14.90,18),
 ('petunia','PET-12','Maceta 12 cm',3.90,70),
 ('hiedra','HIE-14','Maceta 14 cm',6.90,35),
 ('tomillo','TOM-12','Maceta 12 cm',4.50,40),
 -- Semillas
 ('semillas-albahaca','SEM-ALB','Sobre de 200 semillas',2.50,100),
 ('semillas-girasol','SEM-GIR','Sobre de 20 semillas',2.90,80),
 ('semillas-calendula','SEM-CAL','Sobre de 50 semillas',2.70,90),
 ('semillas-perejil','SEM-PER','Sobre de 300 semillas',2.30,75),
 ('semillas-tomate-cherry','SEM-TOM','Sobre de 30 semillas',3.20,60),
 ('semillas-capuchina','SEM-CAP','Sobre de 25 semillas',2.60,85),
 ('semillas-zinnia','SEM-ZIN','Sobre de 50 semillas',2.80,70),
 ('semillas-lavanda','SEM-LAV','Sobre de 100 semillas',3.10,4),   -- stock bajo a propósito
 -- Macetas
 ('maceta-ceramica-blanca','MCE-12','12 cm de diámetro',6.50,40),
 ('maceta-ceramica-blanca','MCE-15','15 cm de diámetro',9.50,30),
 ('maceta-ceramica-blanca','MCE-19','19 cm de diámetro',14.90,20),
 ('maceta-terracota','MTE-10','10 cm de diámetro',2.90,80),
 ('maceta-terracota','MTE-14','14 cm de diámetro',4.50,60),
 ('maceta-terracota','MTE-20','20 cm de diámetro',9.90,25),
 ('maceta-plastico','MPL-12','12 cm de diámetro',1.90,120),
 ('maceta-plastico','MPL-20','20 cm de diámetro',3.90,80),
 ('maceta-autorriego','MAU-14','14 cm de diámetro',8.90,30),
 ('maceta-autorriego','MAU-20','20 cm de diámetro',14.50,18),
 ('cubremacetas-mimbre','CUB-15','Para maceta de 15 cm',7.90,26),
 ('cubremacetas-mimbre','CUB-20','Para maceta de 20 cm',11.90,15),
 -- Herramientas y accesorios
 ('tijeras-de-podar','TIJ-STD','Talla única',18.90,16),
 ('regadera-de-acero','REG-15','1,5 L',16.50,12),
 ('pulverizador-cristal','PUL-500','500 ml',9.90,28),
 ('guantes-jardineria','GUA-S','Talla S',7.90,20),
 ('guantes-jardineria','GUA-M','Talla M',7.90,30),
 ('guantes-jardineria','GUA-L','Talla L',7.90,22),
 ('pala-de-mano','PAL-STD','Talla única',9.90,25),
 ('medidor-humedad','MED-STD','Unidad',8.90,18),
 -- Sustratos y abonos
 ('sustrato-universal','SUS-5','Saco 5 L',6.90,60),
 ('sustrato-universal','SUS-20','Saco 20 L',16.90,25),
 ('sustrato-cactus','SUC-5','Saco 5 L',7.50,35),
 ('abono-liquido','ABO-250','Botella 250 ml',6.50,40),
 ('abono-liquido','ABO-1000','Botella 1 L',14.90,2),            -- stock bajo a propósito
 ('perlita','PER-2','Saco 2 L',4.90,40),
 ('perlita','PER-5','Saco 5 L',9.50,20),
 ('sustrato-orquideas','SOR-5','Saco 5 L',8.90,22)
) AS v(slug, sku, label, price, stock)
JOIN products p ON p.slug = v.slug;
