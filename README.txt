WANDER — каталог мест для путешествий

ТЕХНОЛОГИИ
- HTML
- CSS (один общий файл style.css)
- JavaScript
- Node.js + Express
- PostgreSQL
- Docker

ЗАПУСК
1. Открыть терминал в папке проекта.
2. Выполнить: docker compose up --build
3. Открыть: http://localhost:3000

POSTGRESQL В DBEAVER
Host: localhost
Port: 5435
Database: wander
Username: postgres
Password: postgres

СТРАНИЦЫ
- Главная: /
- Каталог: /catalog.html
- Страница места: /place.html?id=1
- Маршруты: /routes.html
- Избранное: /saved.html

СТИЛИ
- style.css — все стили сайта в одном файле.
БАЗА ДАННЫХ
- places — места каталога.
- saved_places — сохранённые места и отметка посещения.
- routes — маршруты.
- route_places — места внутри маршрутов.

Для полного сброса базы:
docker compose down -v

Затем:
docker compose up --build

Фотографии хранятся локально в public/images. Имена файлов должны совпадать с путями в поле image таблицы places.
