Grand Palace PMS — отель 5★
============================

Папка: Desktop\GrandPalace-PMS\

БЫСТРЫЙ СТАРТ (с базой данных и входом)
---------------------------------------
1. Установите Node.js: https://nodejs.org (LTS)
2. Дважды щёлкните START.bat
3. Откройте в браузере: http://localhost:3000
4. Войдите под администратором (см. ниже)

УЧЁТНЫЕ ЗАПИСИ АДМИНИСТРАТОРОВ
-------------------------------
  Логин          | Пароль              | Роль
  ---------------|---------------------|-------------
  admin          | GrandPalace2025!    | superadmin
  manager        | Manager2025!        | admin
  frontdesk      | FrontDesk2025!      | frontdesk

Смените пароли после первого входа (через БД или будущий раздел пользователей).

БАЗА ДАННЫХ
-----------
SQLite: server\data\pms.db
Создаётся автоматически при первом запуске сервера.

Таблицы:
  - admins       — администраторы (логин, хэш пароля, роль)
  - pms_state    — все данные отеля (брони, гости, номера…)
  - audit_log    — журнал входов и сохранений

СТРАНИЦЫ САЙТА
--------------
login.html       — вход
index.html         — панель
shahmatka.html     — шахматка
reservations.html  — резервации
frontdesk.html     — front desk
housekeeping.html
guests.html        — CRM гостей
folio.html         — счета
minibar.html
concierge.html
reports.html
settings.html

БЕЗ СЕРВЕРА (только браузер)
----------------------------
Можно открыть index.html напрямую — данные в localStorage,
авторизация отключена. Для отеля 5★ рекомендуется режим с сервером.

РУЧНОЙ ЗАПУСК СЕРВЕРА
---------------------
  cd server
  npm install
  npm start

API: http://localhost:3000/api/
  POST /api/auth/login   — вход
  GET  /api/auth/me      — текущий пользователь
  GET  /api/state        — загрузить PMS
  PUT  /api/state        — сохранить PMS
