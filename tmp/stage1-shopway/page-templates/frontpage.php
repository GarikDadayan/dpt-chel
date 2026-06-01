<?php
/**
 * Template Name: Frontpage
 */

get_header();

$account_url = function_exists('wc_get_page_permalink') ? wc_get_page_permalink('myaccount') : home_url('/my-account/');
$cart_url = function_exists('wc_get_cart_url') ? wc_get_cart_url() : home_url('/cart/');
$cart_count = function_exists('WC') && WC()->cart ? WC()->cart->get_cart_contents_count() : 0;

$custom_logo_id = (int) get_theme_mod('custom_logo');
$logo_image = $custom_logo_id ? wp_get_attachment_image_url($custom_logo_id, 'full') : 'https://dpt-chel.ru/wp-content/uploads/2026/04/лого.png';

$root_cards = array(
    array('slug' => 'точение', 'title' => 'Точение', 'desc' => 'Сборные резцы, державки, пластины и комплектующие', 'img' => 'https://dpt-chel.ru/wp-content/uploads/2026/05/turning-card.png'),
    array('slug' => 'обработка-отверстий', 'title' => 'Обработка отверстий', 'desc' => 'Сверление, растачивание, развертывание и комплектующие', 'img' => 'https://dpt-chel.ru/wp-content/uploads/2026/05/drill-card.png'),
    array('slug' => 'фрезерование', 'title' => 'Фрезерование', 'desc' => 'Фрезы, головки, пластины и комплектующие', 'img' => 'https://dpt-chel.ru/wp-content/uploads/2026/05/milling-card.png'),
    array('slug' => 'оснастка-для-станков', 'title' => 'Оснастка для станков', 'desc' => 'Патроны, оправки, цанги, державки и другое', 'img' => 'https://dpt-chel.ru/wp-content/uploads/2026/04/GSK1.jpg'),
    array('slug' => 'специальный-инструмент', 'title' => 'Специальный инструмент', 'desc' => 'Спец. инструмент под индивидуальные задачи', 'img' => 'https://dpt-chel.ru/wp-content/uploads/2026/05/special-card.png'),
);

$menu_links = array(
    array('label' => 'Акции', 'url' => function_exists('dpt_stage1_find_menu_link') ? dpt_stage1_find_menu_link(array('Акции'), home_url('/')) : home_url('/')),
    array('label' => 'Бренды', 'url' => function_exists('dpt_stage1_find_menu_link') ? dpt_stage1_find_menu_link(array('Бренды'), home_url('/')) : home_url('/')),
    array('label' => 'Условия заказа', 'url' => function_exists('dpt_stage1_find_menu_link') ? dpt_stage1_find_menu_link(array('Условия заказа'), home_url('/')) : home_url('/')),
    array('label' => 'Контакты', 'url' => function_exists('dpt_stage1_find_menu_link') ? dpt_stage1_find_menu_link(array('Контакты'), home_url('/')) : home_url('/')),
);

$popular_products = new WP_Query(array(
    'post_type' => 'product',
    'post_status' => 'publish',
    'posts_per_page' => 6,
    'ignore_sticky_posts' => true,
    'meta_key' => 'total_sales',
    'orderby' => 'meta_value_num',
    'order' => 'DESC',
));
?>

<main class="dpt-ref">
    <header class="dpt-ref-head">
        <div class="dpt-ref-topline">
            <div class="wf-container dpt-ref-row">
                <p>Поставка металлорежущего инструмента и оснастки для ЧПУ и универсальных станков</p>
                <div class="dpt-ref-topline__links">
                    <a href="https://wa.me/79630844786" target="_blank" rel="noopener">WhatsApp</a>
                    <a href="https://t.me/share/url?url=https://dpt-chel.ru" target="_blank" rel="noopener">Telegram</a>
                    <a href="mailto:info@dpt-chel.ru">info@dpt-chel.ru</a>
                    <a href="tel:+73512005091">+7 (351) 200-50-91</a>
                </div>
            </div>
        </div>
        <div class="dpt-ref-mainline">
            <div class="wf-container dpt-ref-mainline__grid">
                <a class="dpt-ref-logo" href="<?php echo esc_url(home_url('/')); ?>">
                    <img src="<?php echo esc_url($logo_image); ?>" alt="DPT">
                </a>
                <button class="dpt-ref-catalog-btn" type="button" aria-expanded="false" aria-controls="dpt-ref-catalog-panel">
                    <i class="fas fa-bars" aria-hidden="true"></i><span>Каталог</span>
                </button>
                <form class="dpt-ref-search" method="get" action="<?php echo esc_url(home_url('/')); ?>">
                    <input type="hidden" name="post_type" value="product">
                    <input type="search" name="s" placeholder="Поиск по каталогу..." aria-label="Поиск по каталогу">
                    <button type="submit" aria-label="Искать"><i class="fas fa-search" aria-hidden="true"></i></button>
                </form>
                <nav class="dpt-ref-nav" aria-label="Главное меню">
                    <?php foreach ($menu_links as $item) : ?>
                        <a href="<?php echo esc_url($item['url']); ?>"><?php echo esc_html($item['label']); ?></a>
                    <?php endforeach; ?>
                </nav>
                <div class="dpt-ref-actions">
                    <a href="<?php echo esc_url($account_url); ?>" aria-label="Войти"><i class="far fa-user"></i><span>Войти</span></a>
                    <a href="<?php echo esc_url($cart_url); ?>" aria-label="Корзина"><i class="fas fa-shopping-cart"></i><span>Корзина</span><?php if ($cart_count > 0) : ?><em><?php echo esc_html((string) $cart_count); ?></em><?php endif; ?></a>
                </div>
            </div>
            <div class="wf-container">
                <div id="dpt-ref-catalog-panel" class="dpt-ref-catalog-panel" hidden>
                    <?php echo function_exists('dpt_stage1_render_catalog_menu') ? dpt_stage1_render_catalog_menu(false) : ''; ?>
                </div>
            </div>
        </div>
    </header>

    <section class="dpt-ref-hero wf-container">
        <div class="dpt-ref-hero__bg" style="background-image:url('https://dpt-chel.ru/wp-content/uploads/2026/05/hero-cutter.jpg');"></div>
        <button class="dpt-ref-hero__arrow dpt-ref-hero__arrow--left" type="button" aria-label="Предыдущий"><i class="fas fa-angle-left"></i></button>
        <div class="dpt-ref-hero__content">
            <h1>Профессиональный инструмент для вашего производства</h1>
            <p>Надёжные решения для металлообработки. Проверенное качество. Быстрая поставка.</p>
            <a href="<?php echo esc_url(home_url('/catalog/')); ?>">Перейти в каталог</a>
        </div>
        <button class="dpt-ref-hero__arrow dpt-ref-hero__arrow--right" type="button" aria-label="Следующий"><i class="fas fa-angle-right"></i></button>
        <div class="dpt-ref-hero__dots"><span class="is-active"></span><span></span><span></span><span></span></div>
    </section>

    <section class="wf-container dpt-ref-cats">
        <?php foreach ($root_cards as $card) : $term = get_term_by('slug', $card['slug'], 'product_cat'); ?>
            <article class="dpt-ref-cat-card">
                <div class="dpt-ref-cat-card__copy">
                    <h3><?php echo esc_html($card['title']); ?></h3>
                    <p><?php echo esc_html($card['desc']); ?></p>
                    <a href="<?php echo esc_url($term ? get_term_link($term) : home_url('/catalog/')); ?>">Смотреть <i class="fas fa-arrow-right"></i></a>
                </div>
                <img src="<?php echo esc_url($card['img']); ?>" alt="<?php echo esc_attr($card['title']); ?>" loading="lazy">
            </article>
        <?php endforeach; ?>
    </section>

    <section class="wf-container dpt-ref-benefits">
        <article><i class="far fa-shield-check"></i><h4>Гарантия качества</h4><p>Только оригинальный инструмент</p></article>
        <article><i class="far fa-truck"></i><h4>Быстрая доставка</h4><p>Доставляем по всей России</p></article>
        <article><i class="far fa-percent"></i><h4>Выгодные цены</h4><p>Лучшие предложения для клиентов</p></article>
        <article><i class="far fa-headset"></i><h4>Техподдержка</h4><p>Консультация и подбор инструмента</p></article>
        <article><i class="far fa-box-open"></i><h4>Удобные условия</h4><p>Гибкие условия оплаты и возврата</p></article>
    </section>

    <section class="wf-container dpt-ref-grid">
        <article class="dpt-ref-help">
            <h3>Нужна помощь в подборе?</h3>
            <p>Наши специалисты помогут подобрать инструмент под ваши задачи</p>
            <a href="<?php echo esc_url($account_url); ?>">Получить консультацию</a>
            <img src="https://dpt-chel.ru/wp-content/uploads/2026/04/GSK1.jpg" alt="Оснастка">
        </article>
        <article class="dpt-ref-popular">
            <header>
                <h3>Популярные товары</h3>
                <a href="<?php echo esc_url(home_url('/shop/')); ?>">Смотреть все</a>
            </header>
            <div class="dpt-ref-products">
                <?php if ($popular_products->have_posts()) : ?>
                    <?php while ($popular_products->have_posts()) : $popular_products->the_post(); global $product; ?>
                        <div class="dpt-ref-product-card">
                            <a href="<?php the_permalink(); ?>" class="dpt-ref-product-card__img"><?php echo woocommerce_get_product_thumbnail('woocommerce_thumbnail'); ?></a>
                            <h4><a href="<?php the_permalink(); ?>"><?php the_title(); ?></a></h4>
                            <div class="dpt-ref-product-card__price"><?php echo wp_kses_post($product ? $product->get_price_html() : ''); ?></div>
                            <span class="dpt-ref-product-card__stock">В наличии</span>
                        </div>
                    <?php endwhile; wp_reset_postdata(); ?>
                <?php endif; ?>
            </div>
        </article>
    </section>
</main>

<script>
document.addEventListener('DOMContentLoaded', function () {
  var btn = document.querySelector('.dpt-ref-catalog-btn');
  var panel = document.getElementById('dpt-ref-catalog-panel');
  if (!btn || !panel) return;
  btn.addEventListener('click', function () {
    var expanded = btn.getAttribute('aria-expanded') === 'true';
    btn.setAttribute('aria-expanded', expanded ? 'false' : 'true');
    if (expanded) panel.setAttribute('hidden', 'hidden'); else panel.removeAttribute('hidden');
  });
});
</script>
<?php
get_footer();
