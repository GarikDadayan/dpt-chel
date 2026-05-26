<?php
/**
 * Template Name: Frontpage
 */

get_header();

$request_status = isset($_GET['dpt_request']) ? sanitize_key(wp_unslash($_GET['dpt_request'])) : '';
$hero_primary_image = 'https://dpt-chel.ru/wp-content/uploads/2026/04/GSK1.jpg';
$hero_secondary_image = 'https://dpt-chel.ru/wp-content/uploads/2026/04/Снимок-экрана-от-2026-04-26-18-47-06.png';
$home_nav_items = array(
    array('label' => 'Бренды', 'url' => dpt_stage1_find_menu_link(array('Бренды'), home_url('/'))),
    array('label' => 'Условия заказа', 'url' => dpt_stage1_find_menu_link(array('Условия заказа'), home_url('/'))),
    array('label' => 'Контакты', 'url' => dpt_stage1_find_menu_link(array('Контакты'), home_url('/'))),
    array('label' => 'Помощь и поддержка', 'url' => dpt_stage1_find_menu_link(array('Помощь и поддержка', 'Помощь'), home_url('/'))),
);
$account_url = function_exists('wc_get_page_permalink') ? wc_get_page_permalink('myaccount') : home_url('/my-account/');
$register_url = add_query_arg('register', '1', $account_url);
$cart_url = function_exists('wc_get_cart_url') ? wc_get_cart_url() : home_url('/cart/');
$cart_count = function_exists('WC') && WC()->cart ? WC()->cart->get_cart_contents_count() : 0;
$is_logged_in = is_user_logged_in();
$custom_logo_id = (int) get_theme_mod('custom_logo');
$logo_image = $custom_logo_id ? wp_get_attachment_image_url($custom_logo_id, 'full') : '';
if (!$logo_image) {
    $logo_image = 'https://dpt-chel.ru/wp-content/uploads/2026/04/лого.png';
}
$catalog_terms = array();
if (function_exists('dpt_stage1_catalog_root_items')) {
    foreach (dpt_stage1_catalog_root_items() as $root_item) {
        $term = get_term((int) $root_item['term_id'], 'product_cat');
        if ($term instanceof WP_Term) {
            $catalog_terms[] = $term;
        }
    }
}
?>
<style id="dpt-home-mobile-fix">
    .dpt-home {
        overflow-x: clip;
    }

    @media (max-width: 767px) {
        html,
        body {
            overflow-x: hidden;
        }

        .dpt-section,
        .dpt-catalog-page {
            padding-top: 44px;
            padding-bottom: 44px;
        }

        .dpt-section-head__title {
            font-size: clamp(28px, 8vw, 36px);
            line-height: 1.12;
        }

        .dpt-section-head__text {
            font-size: 15px;
            line-height: 1.6;
        }

        .dpt-focus-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 14px;
        }

        .dpt-focus-card {
            min-width: 0;
            border-radius: 18px;
        }

        .dpt-focus-card__media {
            aspect-ratio: 1 / 0.56;
            padding: 14px;
        }

        .dpt-focus-card__media img {
            max-height: 92px;
            width: auto;
            object-fit: contain;
        }

        .dpt-focus-card__icon {
            width: 58px;
            height: 58px;
            font-size: 16px;
            border-radius: 18px;
        }

        .dpt-focus-card__body {
            gap: 6px;
            min-width: 0;
            padding: 14px;
        }

        .dpt-focus-card__title {
            font-size: 16px;
            line-height: 1.25;
        }

        .dpt-focus-card__note {
            font-size: 13px;
            line-height: 1.45;
        }

        .dpt-products-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 14px;
            align-items: stretch;
        }

        .dpt-product-card {
            display: flex;
            flex-direction: column;
            min-width: 0;
            border-radius: 18px;
        }

        .dpt-product-card__media {
            aspect-ratio: 1 / 0.86;
            padding: 14px;
        }

        .dpt-product-card__media img {
            max-width: 100%;
            max-height: 124px;
            width: auto;
            object-fit: contain;
        }

        .dpt-product-card__body {
            display: flex;
            flex: 1 1 auto;
            flex-direction: column;
            gap: 10px;
            min-width: 0;
            padding: 14px;
        }

        .dpt-product-card__sku {
            font-size: 11px;
            letter-spacing: 0.06em;
        }

        .dpt-product-card__title,
        .dpt-product-card__title a {
            display: block;
            font-size: 14px;
            line-height: 1.4;
            overflow-wrap: anywhere;
            word-break: break-word;
        }

        .dpt-product-card__price {
            font-size: 14px;
            line-height: 1.45;
            overflow-wrap: anywhere;
            word-break: break-word;
        }

        .dpt-product-card__price .woocommerce-Price-amount {
            white-space: nowrap;
        }

        .dpt-product-card .dpt-button--small {
            width: 100%;
            min-height: 42px;
            margin-top: auto;
            justify-content: center;
            font-size: 14px;
        }

        .dpt-home-mobile-hidden {
            display: none;
        }

        .dpt-home-mobile-products.is-expanded .dpt-home-mobile-hidden {
            display: flex;
        }

        .dpt-home-mobile-actions {
            display: grid;
            grid-template-columns: 1fr;
            gap: 12px;
            margin-top: 14px;
        }

        .dpt-home-mobile-actions .dpt-button {
            width: 100%;
            justify-content: center;
        }

        .dpt-auth-gate {
            gap: 14px;
            padding: 22px;
            background: rgba(255, 255, 255, 0.98);
            border: 1px solid rgba(15, 23, 36, 0.1);
            border-radius: 22px;
        }

        .dpt-auth-gate__title {
            font-size: 22px;
            line-height: 1.2;
        }

        .dpt-auth-gate__text {
            font-size: 15px;
            line-height: 1.6;
        }

        .dpt-auth-gate__actions {
            display: grid;
            grid-template-columns: 1fr;
        }
    }

    @media (max-width: 420px) {
        .dpt-focus-grid,
        .dpt-products-grid,
        .dpt-adv-grid {
            grid-template-columns: 1fr;
        }
    }
</style>
<script id="dpt-home-mobile-fix-script">
document.addEventListener('DOMContentLoaded', function () {
    var grid = document.querySelector('.dpt-home .dpt-products-grid');
    if (grid && !grid.classList.contains('dpt-home-mobile-products')) {
        var cards = Array.prototype.slice.call(grid.querySelectorAll('.dpt-product-card'));
        if (cards.length > 6) {
            grid.classList.add('dpt-home-mobile-products');
            cards.forEach(function (card, index) {
                if (index >= 6) {
                    card.classList.add('dpt-home-mobile-hidden');
                }
            });

            var actions = document.createElement('div');
            actions.className = 'dpt-home-mobile-actions';
            actions.innerHTML = '<button type="button" class="dpt-button dpt-button--ghost" aria-expanded="false">Показать ещё</button><a class="dpt-button dpt-button--surface" href="<?php echo esc_url(home_url('/catalog/')); ?>">Перейти в каталог</a>';
            var toggle = actions.querySelector('button');
            toggle.addEventListener('click', function () {
                var expanded = grid.classList.toggle('is-expanded');
                toggle.setAttribute('aria-expanded', expanded ? 'true' : 'false');
                toggle.textContent = expanded ? 'Свернуть' : 'Показать ещё';
            });
            grid.insertAdjacentElement('afterend', actions);
        }
    }
});
</script>
<main class="dpt-home">
    <section class="dpt-home-topbar-wrap">
        <div class="dpt-shell">
            <div class="dpt-home-topbar">
                <div class="dpt-home-topbar__row dpt-home-topbar__row--primary">
                    <a class="dpt-home-topbar__logo" href="<?php echo esc_url(home_url('/')); ?>" aria-label="dpt-chel.ru">
                        <img src="<?php echo esc_url($logo_image); ?>" alt="dpt-chel.ru">
                    </a>
                    <form class="dpt-home-topbar__search" role="search" method="get" action="<?php echo esc_url(home_url('/')); ?>">
                        <input type="hidden" name="post_type" value="product">
                        <select class="dpt-home-topbar__select" name="product_cat" aria-label="Рубрика">
                            <option value=""><?php echo esc_html__('Рубрика', 'shopway'); ?></option>
                            <?php foreach ($catalog_terms as $catalog_term) : ?>
                                <option value="<?php echo esc_attr($catalog_term->slug); ?>"><?php echo esc_html($catalog_term->name); ?></option>
                            <?php endforeach; ?>
                        </select>
                        <input class="dpt-home-topbar__input" type="search" name="s" placeholder="Поиск товара..." value="">
                        <button class="dpt-home-topbar__submit" type="submit" aria-label="Поиск">
                            <i class="fas fa-search" aria-hidden="true"></i>
                        </button>
                    </form>
                </div>
                <div class="dpt-home-topbar__row dpt-home-topbar__row--secondary">
                    <a class="dpt-home-topbar__catalog" href="<?php echo esc_url(home_url('/catalog/')); ?>">
                        <i class="fas fa-align-left" aria-hidden="true"></i>
                        <span>Каталог</span>
                        <i class="fas fa-angle-down" aria-hidden="true"></i>
                    </a>
                    <nav class="dpt-home-topbar__links" aria-label="Главная навигация">
                        <a href="<?php echo esc_url(home_url('/')); ?>">Главная</a>
                        <a href="<?php echo esc_url(dpt_stage1_find_menu_link(array('Акции'), home_url('/'))); ?>">Акции</a>
                        <?php foreach ($home_nav_items as $nav_item) : ?>
                            <a href="<?php echo esc_url($nav_item['url']); ?>"><?php echo esc_html($nav_item['label']); ?></a>
                        <?php endforeach; ?>
                    </nav>
                    <div class="dpt-home-topbar__actions">
                        <a class="dpt-home-topbar__icon" href="<?php echo esc_url($account_url); ?>" aria-label="Личный кабинет">
                            <i class="far fa-user" aria-hidden="true"></i>
                        </a>
                        <a class="dpt-home-topbar__icon" href="<?php echo esc_url($cart_url); ?>" aria-label="Корзина">
                            <i class="fas fa-shopping-cart" aria-hidden="true"></i>
                            <?php if ($cart_count > 0) : ?>
                                <span class="dpt-home-topbar__badge"><?php echo esc_html((string) $cart_count); ?></span>
                            <?php endif; ?>
                        </a>
                    </div>
                </div>
            </div>
        </div>
    </section>
    <section class="dpt-hero">
        <div class="dpt-shell dpt-hero__layout">
            <div class="dpt-hero__content">
                <span class="dpt-eyebrow">Industrial supply / B2B</span>
                <h1 class="dpt-hero__title">Поставка металлорежущего инструмента и оснастки для ЧПУ и универсальных станков</h1>
                <div class="dpt-hero__actions">
                    <a class="dpt-button" href="<?php echo esc_url(home_url('/catalog/')); ?>">Перейти в каталог</a>
                    <a class="dpt-button dpt-button--ghost" href="#dpt-request">Подобрать инструмент</a>
                </div>
            </div>
            <div class="dpt-hero__visual">
                <div class="dpt-hero__visual-card dpt-hero__visual-card--primary">
                    <img src="<?php echo esc_url($hero_primary_image); ?>" alt="Инструментальная оснастка" loading="eager">
                </div>
                <div class="dpt-hero__visual-card dpt-hero__visual-card--secondary">
                    <img src="<?php echo esc_url($hero_secondary_image); ?>" alt="Корпуса сверл" loading="lazy">
                </div>
            </div>
        </div>
    </section>

    <section class="dpt-section">
        <div class="dpt-shell">
            <header class="dpt-section-head">
                <span class="dpt-eyebrow">Основные категории</span>
                <h2 class="dpt-section-head__title">Основные разделы каталога</h2>
                <p class="dpt-section-head__text">Ключевые направления вынесены на первый экран, чтобы инженер, снабженец или технолог быстро переходил в нужный раздел инструмента.</p>
            </header>
            <?php dpt_stage1_render_focus_cards(true); ?>
        </div>
    </section>

    <section class="dpt-section dpt-section--dark">
        <div class="dpt-shell">
            <header class="dpt-section-head">
                <span class="dpt-eyebrow">Почему с нами работают</span>
            </header>
            <div class="dpt-adv-grid">
                <article class="dpt-adv-card">
                    <span class="dpt-adv-card__icon"><i class="fas fa-compass-drafting" aria-hidden="true"></i></span>
                    <h3>Подбор инструмента</h3>
                    <p>Подбираем решение под материал, операцию и станок.</p>
                </article>
                <article class="dpt-adv-card">
                    <span class="dpt-adv-card__icon"><i class="fas fa-industry" aria-hidden="true"></i></span>
                    <h3>Поставки для производств</h3>
                    <p>Работаем с серийными задачами и регулярными закупками.</p>
                </article>
                <article class="dpt-adv-card">
                    <span class="dpt-adv-card__icon"><i class="fas fa-gears" aria-hidden="true"></i></span>
                    <h3>ЧПУ и универсальные станки</h3>
                    <p>Подбор учитывает задачи для ЧПУ и универсального оборудования.</p>
                </article>
                <article class="dpt-adv-card">
                    <span class="dpt-adv-card__icon"><i class="fas fa-headset" aria-hidden="true"></i></span>
                    <h3>Техподдержка</h3>
                    <p>Помогаем по совместимости, аналогам и замене инструмента.</p>
                </article>
                <article class="dpt-adv-card">
                    <span class="dpt-adv-card__icon"><i class="fas fa-barcode" aria-hidden="true"></i></span>
                    <h3>Быстрый подбор по SKU</h3>
                    <p>Находим нужную позицию по SKU, артикулу и типоразмеру.</p>
                </article>
            </div>
        </div>
    </section>

    <section class="dpt-section">
        <div class="dpt-shell">
            <header class="dpt-section-head">
                <span class="dpt-eyebrow">Популярные товары</span>
                <h2 class="dpt-section-head__title">Популярные товары и серии</h2>
            </header>
            <?php dpt_stage1_render_home_products(true); ?>
        </div>
    </section>

    <section class="dpt-section dpt-section--cta">
        <div class="dpt-shell">
            <div class="dpt-cta-band">
                <div class="dpt-cta-band__content">
                    <span class="dpt-eyebrow">Быстрый контакт</span>
                    <h2 class="dpt-section-head__title">Не нашли нужный инструмент? Поможем подобрать аналог или нужную пластину.</h2>
                </div>
                <div class="dpt-cta-band__actions">
                    <a class="dpt-button" href="https://wa.me/79630844786?text=%D0%9D%D1%83%D0%B6%D0%B5%D0%BD%20%D0%BF%D0%BE%D0%B4%D0%B1%D0%BE%D1%80%20%D0%B8%D0%BD%D1%81%D1%82%D1%80%D1%83%D0%BC%D0%B5%D0%BD%D1%82%D0%B0" target="_blank" rel="noopener">Написать в WhatsApp</a>
                    <a class="dpt-button dpt-button--ghost dpt-button--ghost-dark" href="https://t.me/share/url?url=https://dpt-chel.ru&text=%D0%9D%D1%83%D0%B6%D0%B5%D0%BD%20%D0%BF%D0%BE%D0%B4%D0%B1%D0%BE%D1%80%20%D0%B8%D0%BD%D1%81%D1%82%D1%80%D1%83%D0%BC%D0%B5%D0%BD%D1%82%D0%B0" target="_blank" rel="noopener">Написать в Telegram</a>
                    <a class="dpt-button dpt-button--surface" href="#dpt-request">Оставить заявку</a>
                </div>
            </div>
        </div>
    </section>

    <section class="dpt-section dpt-section--contact" id="dpt-request">
        <div class="dpt-shell dpt-contact">
            <div class="dpt-contact__info">
                <span class="dpt-eyebrow">Подбор инструмента</span>
                <h2 class="dpt-section-head__title">Поможем подобрать инструмент под производство</h2>
                <p class="dpt-section-head__text">Оставьте заявку, и мы соберём варианты по инструменту, оснастке и совместимым комплектующим под вашу задачу.</p>
                <div class="dpt-contact__list">
                    <a class="dpt-contact__line" href="tel:+79630844786">+7 (963) 084-47-86</a>
                    <a class="dpt-contact__line" href="https://wa.me/79630844786?text=%D0%9D%D1%83%D0%B6%D0%B5%D0%BD%20%D0%BF%D0%BE%D0%B4%D0%B1%D0%BE%D1%80%20%D0%B8%D0%BD%D1%81%D1%82%D1%80%D1%83%D0%BC%D0%B5%D0%BD%D1%82%D0%B0" target="_blank" rel="noopener">WhatsApp</a>
                    <a class="dpt-contact__line" href="https://t.me/share/url?url=https://dpt-chel.ru&text=%D0%9D%D1%83%D0%B6%D0%B5%D0%BD%20%D0%BF%D0%BE%D0%B4%D0%B1%D0%BE%D1%80%20%D0%B8%D0%BD%D1%81%D1%82%D1%80%D1%83%D0%BC%D0%B5%D0%BD%D1%82%D0%B0" target="_blank" rel="noopener">Telegram</a>
                </div>
            </div>
            <div class="dpt-contact__form">
                <?php echo wp_kses_post(dpt_stage1_request_message($request_status)); ?>
                <?php if ($is_logged_in) : ?>
                    <form action="<?php echo esc_url(admin_url('admin-post.php')); ?>" method="post" class="dpt-request-form">
                        <input type="hidden" name="action" value="dpt_tool_request">
                        <?php wp_nonce_field('dpt_tool_request', 'dpt_tool_request_nonce'); ?>
                        <label>
                            <span>Имя</span>
                            <input type="text" name="dpt_name" required>
                        </label>
                        <label>
                            <span>Телефон</span>
                            <input type="text" name="dpt_phone" required>
                        </label>
                        <label>
                            <span>Комментарий</span>
                            <textarea name="dpt_comment" rows="5" placeholder="Какая операция, материал, станок или серия инструмента вас интересуют?"></textarea>
                        </label>
                        <button type="submit" class="dpt-button">Отправить заявку</button>
                    </form>
                <?php else : ?>
                    <div class="dpt-auth-gate">
                        <span class="dpt-auth-gate__eyebrow">Только для авторизованных пользователей</span>
                        <h3 class="dpt-auth-gate__title">Чтобы оставить заявку, войдите в личный кабинет</h3>
                        <p class="dpt-auth-gate__text">После авторизации вы сможете заполнить форму и отправить заявку на подбор инструмента.</p>
                        <div class="dpt-auth-gate__actions">
                            <a class="dpt-button" href="<?php echo esc_url($account_url); ?>">Войти</a>
                            <a class="dpt-button dpt-button--ghost dpt-button--ghost-dark" href="<?php echo esc_url($register_url); ?>">Зарегистрироваться</a>
                        </div>
                    </div>
                <?php endif; ?>
            </div>
        </div>
    </section>
</main>
<?php
get_footer();
