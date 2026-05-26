<?php
if (!defined('ABSPATH')) { exit; }
?>
</div><!-- #content -->
<footer id="colophon" class="site-footer dpt-footer">
  <div class="wf-container">
    <div class="dpt-footer__grid">
      <div class="dpt-footer__col">
        <a class="dpt-footer__brand" href="<?php echo esc_url(home_url('/')); ?>">dpt-chel.ru</a>
        <p>Поставка металлорежущего инструмента и оснастки для ЧПУ и универсальных станков.</p>
        <div class="dpt-footer__links">
          <a href="https://wa.me/79630844786" target="_blank" rel="noopener">WhatsApp</a>
          <a href="https://t.me/share/url?url=https://dpt-chel.ru" target="_blank" rel="noopener">Telegram</a>
        </div>
      </div>
      <div class="dpt-footer__col">
        <h3>Каталог</h3>
        <ul>
          <li><a href="<?php echo esc_url(home_url('/catalog/')); ?>">Каталог</a></li>
          <li><a href="<?php echo esc_url(home_url('/product-category/%D1%82%D0%BE%D1%87%D0%B5%D0%BD%D0%B8%D0%B5/')); ?>">Точение</a></li>
          <li><a href="<?php echo esc_url(home_url('/product-category/%D1%81%D0%B2%D0%B5%D1%80%D0%BB%D0%B0/')); ?>">Обработка отверстий</a></li>
          <li><a href="<?php echo esc_url(home_url('/product-category/%D1%84%D1%80%D0%B5%D0%B7%D1%8B/')); ?>">Фрезерование</a></li>
          <li><a href="<?php echo esc_url(home_url('/product-category/%D0%BE%D1%81%D0%BD%D0%B0%D1%81%D1%82%D0%BA%D0%B0-%D0%B4%D0%BB%D1%8F-%D1%81%D1%82%D0%B0%D0%BD%D0%BA%D0%BE%D0%B2/')); ?>">Оснастка для станков</a></li>
        </ul>
      </div>
      <div class="dpt-footer__col">
        <h3>Информация</h3>
        <ul>
          <li><a href="<?php echo esc_url(home_url('/terms-conditions/')); ?>">Условия заказа</a></li>
          <li><a href="<?php echo esc_url(home_url('/about/')); ?>">О компании</a></li>
          <li><a href="<?php echo esc_url(home_url('/contact/')); ?>">Контакты</a></li>
        </ul>
      </div>
      <div class="dpt-footer__col">
        <h3>Контакты</h3>
        <ul>
          <li><a href="tel:+79630844786">+7 (963) 084-47-86</a></li>
          <li><a href="https://wa.me/79630844786" target="_blank" rel="noopener">WhatsApp / Telegram</a></li>
          <li>Информация о компании и подборе инструмента</li>
        </ul>
      </div>
    </div>
    <div class="dpt-footer__bottom">© <?php echo esc_html(date('Y')); ?> dpt-chel.ru Промышленный каталог инструмента для B2B</div>
  </div>
</footer>
</div><!-- #page -->
<?php wp_footer(); ?>
</body>
</html>
