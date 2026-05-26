DPT-CHEL backup state collected on 2026-05-19

Included:
- dpt-stage1-site-refresh.php
- dpt-stage1-site-refresh.css
- dpt-stage1-site-refresh.js
- site-header.php
- front-page.php
- live category backups and product-category relation backups

FTP live site:
- host: vh454.timeweb.ru
- remote root: /wordpress_0faxr/public_html

Main live plugin paths:
- /wp-content/mu-plugins/dpt-stage1-site-refresh.php
- /wp-content/mu-plugins/dpt-stage1-site-refresh.css
- /wp-content/mu-plugins/dpt-stage1-site-refresh.js

Important notes:
- Remote DB backup existed at time of work:
  wp-content/uploads/codex-backups/catalog-pre-final-20260516-212450.sql
- Current catalog/navigation version in plugin header: 1.9.18
- First catalog level should be:
  1. Точение
  2. Обработка отверстий
  3. Фрезерование
  4. Оснастка для станков
  5. Специальный инструмент

To restore quickly:
1. Upload the 3 MU-plugin files back to wp-content/mu-plugins/
2. If homepage/header break, compare/restore front-page.php and site-header.php
3. Use category backups in live-backups/ for tree verification
