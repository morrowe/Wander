CREATE TABLE IF NOT EXISTS places (
    id SERIAL PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    country VARCHAR(100) NOT NULL,
    category VARCHAR(80) NOT NULL,
    description TEXT NOT NULL,
    image TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS saved_places (
    id SERIAL PRIMARY KEY,
    place_id INTEGER NOT NULL REFERENCES places(id) ON DELETE CASCADE,
    visited BOOLEAN DEFAULT FALSE,
    UNIQUE(place_id)
);

CREATE TABLE IF NOT EXISTS routes (
    id SERIAL PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS route_places (
    id SERIAL PRIMARY KEY,
    route_id INTEGER NOT NULL REFERENCES routes(id) ON DELETE CASCADE,
    place_id INTEGER NOT NULL REFERENCES places(id) ON DELETE CASCADE,
    UNIQUE(route_id, place_id)
);

INSERT INTO places (name, country, category, description, image) VALUES
('Доломитовые Альпы', 'Италия', 'Горы', 'Горные вершины, прозрачные озёра и уютные альпийские деревни. Идеальное место для прогулок и красивых видов.', '/images/Dolomites.jpg'),
('Лаутербруннен', 'Швейцария', 'Деревня', 'Долина водопадов, зелёные луга и традиционные швейцарские домики среди высоких скал.', '/images/Lauterbrunnen.jpg'),
('Санторини', 'Греция', 'Остров', 'Белые дома с синими крышами, узкие улочки и виды на Эгейское море.', '/images/Santorini.jpg'),
('Киото', 'Япония', 'Город', 'Старинные храмы, тихие сады и улочки, в которых особенно чувствуется история Японии.', '/images/Kyoto.jpg'),
('Исландия', 'Исландия', 'Природа', 'Вулканические пейзажи, водопады, чёрные пляжи и необычные природные формы.', '/images/Seljalandsfoss.jpg'),
('Каппадокия', 'Турция', 'Долина', 'Скальные города и фантастические ландшафты, особенно красивые на рассвете.', '/images/Cappadocia.jpg'),
('Банф', 'Канада', 'Национальный парк', 'Бирюзовые озёра, хвойные леса и горные маршруты в сердце канадских Скалистых гор.', '/images/Banff.jpg'),
('Амальфитанское побережье', 'Италия', 'Побережье', 'Цветные города на склонах, лимонные сады и живописные дороги вдоль моря.', '/images/Amalfi.jpg')
ON CONFLICT DO NOTHING;



