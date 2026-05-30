<?php
/**
 * Plugin Name: DPT Stage 1 Site Refresh
 * Description: Stage 1 visual refresh for header, catalog, homepage, and WooCommerce listing polish.
 * Version: 1.9.38
 */

if (!defined('ABSPATH')) {
    exit;
}

function dpt_stage1_asset_url($file)
{
    return content_url('mu-plugins/' . ltrim($file, '/'));
}

add_action('wp_enqueue_scripts', static function () {
    $is_wc_account_stack = function_exists('is_cart') && (is_cart() || is_checkout() || is_account_page());
    if (is_front_page() || is_page(3848) || is_tax('product_cat') || is_singular('product') || $is_wc_account_stack) {
        wp_enqueue_style(
            'dpt-stage1-site-refresh',
            dpt_stage1_asset_url('dpt-stage1-site-refresh.css'),
            array(),
            '1.9.38'
        );

        wp_enqueue_script(
            'dpt-stage1-site-refresh',
            dpt_stage1_asset_url('dpt-stage1-site-refresh.js'),
            array(),
            '1.9.38',
            true
        );
    }
}, 120);

add_action('init', static function () {
    if (!function_exists('wc_get_page_id')) {
        return;
    }

    $my_account_page_id = (int) wc_get_page_id('myaccount');
    if ($my_account_page_id <= 0 || get_post_status($my_account_page_id) !== 'publish') {
        $existing = get_page_by_path('my-account');
        if ($existing instanceof WP_Post) {
            $my_account_page_id = (int) $existing->ID;
        } else {
            $my_account_page_id = wp_insert_post(array(
                'post_title' => 'Личный кабинет',
                'post_name' => 'my-account',
                'post_type' => 'page',
                'post_status' => 'publish',
                'post_content' => '[woocommerce_my_account]',
            ));
        }
    }

    if ($my_account_page_id > 0) {
        update_option('woocommerce_myaccount_page_id', $my_account_page_id);
    }

    update_option('woocommerce_enable_myaccount_registration', 'yes');
    update_option('woocommerce_enable_signup_and_login_from_checkout', 'yes');
    update_option('woocommerce_registration_generate_username', 'yes');
    update_option('woocommerce_registration_generate_password', 'no');
}, 20);

add_action('template_redirect', static function () {
    $request_uri = isset($_SERVER['REQUEST_URI']) ? (string) wp_unslash($_SERVER['REQUEST_URI']) : '';
    $path = trim((string) wp_parse_url($request_uri, PHP_URL_PATH), '/');
    if ($path === 'my-accaunt') {
        wp_safe_redirect(home_url('/my-account/'), 301);
        exit;
    }
}, 2);

add_action('wp_head', static function () {
    if (!(is_front_page() || is_page(3848) || is_tax('product_cat') || is_singular('product'))) {
        return;
    }
    ?>
    <style id="dpt-stage1-live-overrides">
        .dpt-site-header__logo .site-description {
            display: none !important;
        }
        .dpt-site-header__nav .wf_mobilenav-dropdown-toggle,
        .dpt-site-header__nav .dropdown-menu,
        .dpt-site-header__nav .sub-menu,
        .dpt-site-header__catalog .product-categories > .wf_navbar-nav,
        .dpt-site-header__catalog .product-categories.active > .wf_navbar-nav {
            display: none !important;
        }
        .dpt-site-header__nav .menu-item:hover > .dropdown-menu,
        .dpt-site-header__nav .menu-item:focus-within > .dropdown-menu,
        .dpt-site-header__nav .menu-item:hover > .sub-menu,
        .dpt-site-header__nav .menu-item:focus-within > .sub-menu,
        .dpt-site-header__catalog .product-categories.is-open > .wf_navbar-nav {
            display: block !important;
        }

        <?php if (is_front_page()) : ?>
        body.page-id-10 .wf_header-topbar,
        body.page-id-10 .site-description,
        body.page-id-10 .wf_navbar-wrapper,
        body.page-id-10 .wf_header .wf-col-lg-4,
        body.page-id-10 .wf_header .wf_navbar-button-item,
        body.page-id-10 .wf_header .wf_navbar-list-right .contact,
        body.page-id-10 .wf_header .wf_navbar-list-right .woocommerce-compare,
        body.page-id-10 .wf_header .wf_navbar-list-right .wishlist_products_counter {
            display: none !important;
        }
        <?php endif; ?>

        <?php if (is_page(3848)) : ?>
        body.page-id-3848 #wf_pagetitle,
        body.page-id-3848 #wf-sidebar,
        body.page-id-3848 .wf_widget-area,
        body.page-id-3848 .widget.widget_search,
        body.page-id-3848 .widget.widget_archive {
            display: none !important;
        }
        body.page-id-3848 .wf_posts {
            padding-top: 0 !important;
        }
        body.page-id-3848 #wf-main,
        body.page-id-3848 .wf-col-lg-8,
        body.page-id-3848 .wf-col-lg-4 {
            flex: 0 0 100% !important;
            max-width: 100% !important;
        }
        <?php endif; ?>

        <?php if (is_tax('product_cat')) : ?>
        body.tax-product_cat #wf_pagetitle,
        body.tax-product_cat #wf-pagetitle,
        body.tax-product_cat .wf_pagetitle,
        body.dpt-term-has-children h1.page-title {
            display: none !important;
        }
        <?php endif; ?>
    </style>
    <?php
}, 999);

function dpt_stage1_term_image_url($term, $fallback = '')
{
    if (!$term instanceof WP_Term) {
        return $fallback;
    }

    $thumb_id = (int) get_term_meta($term->term_id, 'thumbnail_id', true);
    if ($thumb_id > 0) {
        $image_url = wp_get_attachment_image_url($thumb_id, 'large');
        if ($image_url) {
            return $image_url;
        }
    }

    return $fallback;
}

function dpt_stage1_focus_categories()
{
    $defaults = array(
        'turning' => array(
            'term_name' => 'Точение',
            'label' => 'Точение',
            'note' => 'ISO точение, канавки, резьба и державки',
            'fallback_image' => 'https://dpt-chel.ru/wp-content/uploads/2026/04/Снимок-экрана-от-2026-04-26-18-47-06.png',
            'icon' => 'TO',
        ),
        'holes' => array(
            'term_name' => 'Обработка отверстий',
            'label' => 'Обработка отверстий',
            'note' => 'Сверла, расточка, развертки и системы отверстий',
            'fallback_image' => 'https://dpt-chel.ru/wp-content/uploads/2026/04/Снимок-экрана-от-2026-04-26-18-47-06.png',
            'icon' => 'OH',
        ),
        'milling' => array(
            'term_name' => 'Фрезерование',
            'label' => 'Фрезерование',
            'note' => 'Плоскости, уступы, фаски, резьба и червячные фрезы',
            'fallback_image' => '',
            'icon' => 'FR',
        ),
        'tooling' => array(
            'term_name' => 'Оснастка для станков',
            'label' => 'Оснастка для станков',
            'note' => 'Патроны, переходники и инструментальная оснастка',
            'fallback_image' => 'https://dpt-chel.ru/wp-content/uploads/2026/04/GSK1.jpg',
            'icon' => 'OS',
        ),
        'special' => array(
            'term_name' => 'Специальный инструмент',
            'label' => 'Специальный инструмент',
            'note' => 'Инструмент под нестандартные задачи и спецзаказы',
            'fallback_image' => '',
            'icon' => 'SP',
        ),
    );

    foreach ($defaults as $key => $item) {
        $term = get_term_by('name', $item['term_name'], 'product_cat');
        if (!$term instanceof WP_Term) {
            $term = null;
        }

        $defaults[$key]['term'] = $term;
        $defaults[$key]['url'] = $term ? get_term_link($term) : home_url('/catalog/');
        $defaults[$key]['image'] = dpt_stage1_term_image_url($term, $item['fallback_image']);
    }

    return $defaults;
}

function dpt_stage1_render_focus_cards($echo = true)
{
    $items = dpt_stage1_focus_categories();
    ob_start();
    ?>
    <div class="dpt-focus-grid">
        <?php foreach ($items as $item) : ?>
            <a class="dpt-focus-card" href="<?php echo esc_url($item['url']); ?>">
                <span class="dpt-focus-card__media">
                    <?php if (!empty($item['image'])) : ?>
                        <img src="<?php echo esc_url($item['image']); ?>" alt="<?php echo esc_attr($item['label']); ?>" loading="lazy">
                    <?php else : ?>
                        <span class="dpt-focus-card__icon"><?php echo esc_html($item['icon']); ?></span>
                    <?php endif; ?>
                </span>
                <span class="dpt-focus-card__body">
                    <span class="dpt-focus-card__title"><?php echo esc_html($item['label']); ?></span>
                    <span class="dpt-focus-card__note"><?php echo esc_html($item['note']); ?></span>
                </span>
            </a>
        <?php endforeach; ?>
    </div>
    <?php
    $html = trim(ob_get_clean());

    if ($echo) {
        echo $html;
    }

    return $html;
}

function dpt_stage1_catalog_root_items()
{
    return array(
        array('term_id' => 16, 'label' => 'Точение', 'show_children' => true),
        array('term_id' => 27, 'label' => 'Обработка отверстий', 'show_children' => true),
        array('term_id' => 26, 'label' => 'Фрезерование', 'show_children' => true),
        array('term_id' => 29, 'label' => 'Оснастка для станков', 'show_children' => true),
        array('term_id' => 30, 'label' => 'Специальный инструмент', 'show_children' => true),
    );
}

function dpt_stage1_catalog_child_order_map()
{
    return array(
        16 => array('ISO Точение', 'Обработка канавок', 'Нарезание резьб', 'Обработка отверстий средних и малых размеров'),
        251 => array('Наружное точение', 'Внутреннее точение', 'CBN и PCD пластины'),
        252 => array('Державки', 'Пластины'),
        291 => array('Державки', 'Пластины'),
        254 => array('Внутренние канавки', 'Наружные канавки', 'Торцевые канавки'),
        40 => array('Державки', 'Пластины'),
        36 => array('Державки', 'Пластины'),
        298 => array('Державки', 'Пластины'),
        368 => array('Расточка мини резцами', 'Обработка торцевых канавок', 'Подготовка к отрезке', 'Нарезание резьб', 'Обработка фасок'),
        369 => array('Резцы', 'Оправки'),
        372 => array('Резцы', 'Оправки'),
        375 => array('Резцы', 'Оправки'),
        378 => array('Резцы', 'Оправки'),
        381 => array('Резцы', 'Оправки'),
        255 => array('Наружная резьба', 'Внутренняя резьба', 'Мелкоразмерная обработка резьбы'),
        384 => array('Пластины', 'Державки'),
        385 => array('Пластины', 'Державки'),
        386 => array('Вставки', 'Державки'),
        27 => array('Корпуса сверл со сменными пластинами', 'Корпуса сверл со сменными головками', 'Корпуса сверл с картриджами', 'Сверла монолитные твердосплавные', 'Сверла ГОСТ', 'Центровки', 'Развертки', 'Ружейные сверла', 'Пушечные сверла', 'Расточные системы'),
        44 => array('2D', '3D', '4D', '5D', '6D', 'Пластины', 'Запчасти'),
        690 => array(),
        244 => array(),
        45 => array('2D', '3D', '5D', '8D', '10D', '12D', 'Пластины', 'Запчасти'),
        259 => array('3D', '5D', '8D', '10D', '12D', 'Пластины', 'Запчасти'),
        50 => array('Сверла без СОЖ', 'Сверла с СОЖ'),
        319 => array('2D', '3D', '5D', '8D', '10D', '12D'),
        320 => array('2D', '3D', '5D', '8D', '10D', '12D'),
        28 => array('Расточные системы для черновой обработки', 'Расточные системы для чистовой обработки', 'Пластины', 'Запчасти'),
        262 => array('Пластины', 'Запчасти'),
        263 => array('Пластины', 'Запчасти'),
        26 => array('Обработка плоскостей', 'Обработка уступов', 'Профильная обработка', 'Обработка фасок', 'Обработка резьб', 'Червячно-модульные фрезы', 'Нарезание зуба'),
        266 => array('Корпуса фрез', 'Монолитные фрезы', 'Пластины', 'Запчасти', 'Оправки для фрез'),
        267 => array('Монолитные фрезы', 'Корпуса фрез', 'Пластины', 'Запчасти', 'Оправки для фрез'),
        268 => array('Монолитные фрезы', 'Корпуса фрез', 'Пластины', 'Запчасти', 'Оправки для фрез'),
        269 => array('Монолитные фрезы', 'Корпуса фрез', 'Пластины', 'Запчасти'),
        270 => array('Внутренняя обработка'),
        271 => array('Корпуса червячно-модульных фрез', 'Монолитные червячно-модульные фрезы', 'Долбяки'),
        357 => array('Пластины', 'Корпуса', 'Запчасти'),
        361 => array('Пластины', 'Запчасти'),
        365 => array('Пластины', 'Запчасти'),
        29 => array('Токарные оправки', 'Фрезерные оправки', 'Антивибрационные оправки', 'VDI', 'Фрезерные патроны', 'Прижимы для фрезерных станков', 'Тиски', 'Цанги', 'Ключи'),
        277 => array('Внутренние', 'Запчасти'),
        278 => array('Внутренние', 'Capto', 'Запчасти'),
        66 => array('Фрезерные патроны BT/BBT', 'Фрезерные патроны SK', 'Фрезерные патроны CAT', 'Фрезерные патроны HSK-A', 'Фрезерные патроны HSK-E', 'Фрезерные патроны HSK-F', 'Фрезерные патроны ISO', 'Фрезерные патроны NT по DIN (2080)'),
        67 => array('BT-ER', 'BBT-ER', 'BT-PHC', 'BT-HCS', 'BT-SF 4.5°', 'BT-SF 3°', 'BBT-SF', 'BT-FMB', 'BT-GER', 'BT-GSK', 'BT-MC', 'BT-OZ', 'BT-SLA', 'BT-APU', 'BT-MTA', 'BT-MTB', 'BT-TC', 'BT-TER', 'BT-ATC', 'BT-BASIC', 'BT-BOM', 'BT-CPU', 'BT-EM', 'BT-FMA', 'BT-FMC', 'BT-GT', 'BT-LBK', 'BT-M', 'BT-SCA', 'BT-SDC', 'BT-SEMC', 'BT-SLK', 'BT-TEST BAR', 'BT-VER'),
        72 => array('BT30-ER', 'BT40-ER', 'BT50-ER'),
        394 => array('BBT30-ER', 'BBT40-ER', 'BBT50-ER'),
        70 => array('BT30-SF', 'BT40-SF', 'BT50-SF'),
        71 => array('BT30-SF', 'BT40-SF', 'BT50-SF'),
        395 => array('BBT30-SF', 'BBT40-SF', 'BBT50-SF'),
        77 => array('BT30-FMB', 'BT40-FMB', 'BT50-FMB'),
        141 => array('SK30-ER', 'SK40-ER', 'SK50-ER'),
        176 => array('CAT40-ER', 'CAT50-ER'),
        79 => array('HSK-A PHC', 'HSK-A HY SLIM', 'HSK-A SF 4.5°', 'HSK-A SF 3°', 'HSK-A ER', 'HSK-A ER-M', 'HSK-A GER', 'HSK-A GSK', 'HSK-A SDC', 'HSK-A MC', 'HSK-A FMB', 'HSK-A FMA', 'HSK-A SEMC', 'HSK-A SLA', 'HSK-A APU', 'HSK-A CPU', 'HSK-A MTA', 'HSK-A MTB', 'HSK-A TC', 'HSK-A GT', 'HSK-A TER', 'HSK-A VER', 'HSK-A OZ', 'HSK-A BOM', 'HSK-A M', 'HSK-A SLK', 'HSK-A ATC', 'HSK-A TEST BAR', 'HSK-A D'),
        80 => array('HSK50A-PHC', 'HSK63A-PHC', 'HSK100A-PHC'),
        82 => array('HSK32A-SF', 'HSK40A-SF', 'HSK50A-SF', 'HSK63A-SF', 'HSK100A-SF'),
        83 => array('HSK32A-SF', 'HSK40A-SF', 'HSK50A-SF', 'HSK63A-SF', 'HSK100A-SF'),
        84 => array('HSK32A-ER', 'HSK40A-ER', 'HSK50A-ER', 'HSK63A-ER', 'HSK100A-ER'),
        85 => array('HSK32A-ER-M', 'HSK40A-ER-M', 'HSK50A-ER-M', 'HSK63A-ER-M', 'HSK100A-ER-M'),
        86 => array('HSK32A-GER', 'HSK40A-GER', 'HSK50A-GER', 'HSK63A-GER', 'HSK100A-GER'),
        87 => array('HSK40A-GSK', 'HSK50A-GSK', 'HSK63A-GSK', 'HSK100A-GSK'),
        88 => array('HSK50A-SDC', 'HSK63A-SDC', 'HSK100A-SDC'),
        90 => array('HSK50A-MC', 'HSK63A-MC', 'HSK100A-MC'),
        91 => array('HSK32A-FMB', 'HSK40A-FMB', 'HSK50A-FMB', 'HSK63A-FMB', 'HSK100A-FMB'),
        92 => array('HSK50A-FMA', 'HSK63A-FMA', 'HSK100A-FMA'),
        93 => array('HSK32A-SEMC', 'HSK40A-SEMC', 'HSK50A-SEMC', 'HSK63A-SEMC', 'HSK100A-SEMC'),
        94 => array('HSK32A-SLA', 'HSK40A-SLA', 'HSK50A-SLA', 'HSK63A-SLA', 'HSK100A-SLA'),
        95 => array('HSK50A-APU', 'HSK63A-APU', 'HSK100A-APU'),
        96 => array('HSK50A-CPU', 'HSK63A-CPU', 'HSK100A-CPU'),
        97 => array('HSK50A-MTA', 'HSK63A-MTA', 'HSK100A-MTA'),
        98 => array('HSK50A-MTB', 'HSK63A-MTB', 'HSK100A-MTB'),
        99 => array('HSK50A-TC', 'HSK63A-TC', 'HSK100A-TC'),
        100 => array('HSK63A-TER', 'HSK100A-TER'),
        101 => array('HSK63A-VER', 'HSK100A-VER'),
        102 => array('HSK63A-BOM', 'HSK100A-BOM'),
        103 => array('HSK50A-M', 'HSK63A-M', 'HSK100A-M'),
        107 => array('HSK63A-SLK', 'HSK100A-SLK'),
        135 => array('SK-PHC', 'SK-HCS', 'SK-SF', 'SK-SF 3°', 'SK-ER', 'SK-GER', 'SK-GSK', 'SK-SDC', 'SK-MC', 'SK-TC', 'SK-GT', 'SK-TER', 'SK-VER', 'SK-OZ', 'SK-FMB', 'SK-SEMC', 'SK-CPU', 'SK-MTA', 'SK-D', 'SK-MTB'),
        136 => array('SK30-PHC', 'SK40-PHC', 'SK50-PHC'),
        137 => array('SK30-HCS', 'SK40-HCS', 'SK50-HCS'),
        139 => array('SK30-SF', 'SK40-SF', 'SK50-SF'),
        140 => array('SK30-SF', 'SK40-SF', 'SK50-SF'),
        141 => array('SK30-ER', 'SK40-ER', 'SK50-ER'),
        142 => array('SK30-GER', 'SK40-GER', 'SK50-GER'),
        143 => array('SK30-GSK', 'SK40-GSK', 'SK50-GSK'),
        144 => array('SK30-SDC', 'SK40-SDC', 'SK50-SDC'),
        145 => array('SK30-MC', 'SK40-MC', 'SK50-MC'),
        173 => array('CAT-HY', 'CAT-SF', 'CAT-ER', 'CAT-MC', 'CAT-OZ', 'CAT-GSK', 'CAT-SLA', 'CAT-JT', 'CAT-APU', 'CAT-M', 'CAT-BOM', 'CAT-D'),
        174 => array('CAT40-HY', 'CAT50-HY'),
        175 => array('CAT40-SF', 'CAT50-SF'),
        176 => array('CAT40-ER', 'CAT50-ER'),
        177 => array('CAT40-MC', 'CAT50-MC'),
        178 => array('CAT40-OZ', 'CAT50-OZ'),
        179 => array('CAT40-GSK', 'CAT50-GSK'),
        180 => array('CAT50-SLA'),
        181 => array('CAT40-JT', 'CAT50-JT'),
        182 => array('CAT40-APU', 'CAT50-APU'),
        183 => array('CAT40-M', 'CAT50-M'),
        184 => array('CAT40-BOM', 'CAT50-BOM'),
        185 => array('CAT40-D', 'CAT50-D'),
        30 => array('Корпуса сверл', 'Резьбовые пластины', 'Сверла монолитные', 'Токарные оправки', 'Фрезерные оправки', 'Фрезы монолитные'),
        261 => array('Оправки для разверток'),
        284 => array('HSK-E-PHC', 'HSK-E-HCS', 'HSK-E SF 4.5°', 'HSK-E SF 3°', 'HSK-E ER', 'HSK-E GER', 'HSK-E GSK', 'HSK-E SDC', 'HSK-E MC', 'HSK-E OZ', 'HSK-E FMB', 'HSK-E SLA', 'HSK-E APU', 'HSK-E D'),
        396 => array('HSK32E-PHC', 'HSK40E-PHC', 'HSK50E-PHC', 'HSK63E-PHC'),
        397 => array('HSK50E-HCS', 'HSK63E-HCS', 'HSK100E-HCS'),
        398 => array('HSK32E-SF', 'HSK40E-SF', 'HSK50E-SF', 'HSK63E-SF'),
        399 => array('HSK32E-SF', 'HSK40E-SF', 'HSK50E-SF'),
        400 => array('HSK25E-ER', 'HSK32E-ER', 'HSK40E-ER', 'HSK50E-ER', 'HSK63E-ER'),
        401 => array('HSK25E-GER', 'HSK32E-GER', 'HSK40E-GER', 'HSK50E-GER', 'HSK63E-GER'),
        402 => array('HSK40E-GSK', 'HSK50E-GSK', 'HSK63E-GSK'),
        403 => array('HSK50E-SDC', 'HSK63E-SDC'),
        404 => array('HSK50E-MC', 'HSK63E-MC'),
        405 => array('HSK63E-OZ'),
        406 => array('HSK32E-FMB', 'HSK40E-FMB', 'HSK50E-FMB', 'HSK63E-FMB'),
        407 => array('HSK32E-SLA', 'HSK40E-SLA', 'HSK50E-SLA', 'HSK63E-SLA'),
        408 => array('HSK50E-APU', 'HSK63E-APU'),
        409 => array('HSK25EA-D', 'HSK40E-D', 'HSK50E-D', 'HSK63E-D'),
    );
}

function dpt_stage1_get_child_terms($parent_id)
{
    $terms = get_terms(array(
        'taxonomy' => 'product_cat',
        'hide_empty' => false,
        'parent' => (int) $parent_id,
        'orderby' => 'name',
        'order' => 'ASC',
    ));

    if (is_wp_error($terms) || empty($terms)) {
        return array();
    }

    $terms_by_id = array();
    foreach ($terms as $term) {
        $terms_by_id[(int) $term->term_id] = $term;
    }

    $ordered = array();
    $map = dpt_stage1_catalog_child_order_map();
    $has_custom_order = array_key_exists((int) $parent_id, $map);
    $custom_order = $has_custom_order ? $map[(int) $parent_id] : array();

    foreach ($custom_order as $order_item) {
        if (is_numeric($order_item)) {
            $term_id = (int) $order_item;
            if (isset($terms_by_id[$term_id])) {
                $ordered[] = $terms_by_id[$term_id];
                unset($terms_by_id[$term_id]);
            }
            continue;
        }

        foreach ($terms_by_id as $term_id => $term_obj) {
            if ($term_obj->name === $order_item) {
                $ordered[] = $term_obj;
                unset($terms_by_id[$term_id]);
                break;
            }
        }
    }

    if (!empty($terms_by_id) && !$has_custom_order) {
        $left_terms = array_values($terms_by_id);
        usort($left_terms, static function ($a, $b) {
            return strcasecmp($a->name, $b->name);
        });

        foreach ($left_terms as $left_term) {
            $ordered[] = $left_term;
        }
    }

    if ($has_custom_order) {
        return $ordered;
    }

    $with_children = array();
    $without_children = array();

    foreach ($ordered as $term) {
        $child_ids = get_terms(array(
            'taxonomy' => 'product_cat',
            'hide_empty' => false,
            'parent' => (int) $term->term_id,
            'fields' => 'ids',
            'number' => 1,
        ));

        if (!is_wp_error($child_ids) && !empty($child_ids)) {
            $with_children[] = $term;
        } else {
            $without_children[] = $term;
        }
    }

    return array_merge($with_children, $without_children);
}

function dpt_stage1_current_product_cat_term()
{
    if (!is_tax('product_cat')) {
        return null;
    }

    $term = get_queried_object();
    if (!$term instanceof WP_Term || $term->taxonomy !== 'product_cat') {
        return null;
    }

    return $term;
}

function dpt_stage1_term_has_children($term_id)
{
    return !empty(dpt_stage1_get_child_terms($term_id));
}

function dpt_stage1_term_has_direct_products($term)
{
    return $term instanceof WP_Term && (int) $term->count > 0;
}

function dpt_stage1_should_replace_archive_with_children()
{
    $term = dpt_stage1_current_product_cat_term();

    return $term instanceof WP_Term && dpt_stage1_term_has_children($term->term_id);
}

function dpt_stage1_render_term_children_grid($term)
{
    if (!$term instanceof WP_Term) {
        return '';
    }

    $children = dpt_stage1_get_child_terms($term->term_id);
    if (empty($children)) {
        return '';
    }

    ob_start();
    ?>
    <section class="dpt-term-archive">
        <div class="dpt-shell">
            <style>
                .dpt-term-archive .dpt-term-subcat-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px;align-items:stretch}
                .dpt-term-archive .dpt-term-subcat-card{position:relative;display:flex;flex-direction:column;min-width:0;min-height:100%;overflow:hidden;text-decoration:none;color:#0f1724;background:rgba(255,255,255,.97);border:1px solid rgba(15,23,36,.12);border-radius:18px;box-shadow:0 18px 42px rgba(15,23,36,.08)}
                .dpt-term-archive .dpt-term-subcat-card__media{display:flex;align-items:center;justify-content:center;aspect-ratio:1/.68;padding:16px;background:linear-gradient(180deg,#fff 0%,#f5f8fb 100%)}
                .dpt-term-archive .dpt-term-subcat-card__media img{max-width:100%;max-height:190px;object-fit:contain}
                .dpt-term-archive .dpt-term-subcat-card__icon{display:inline-flex;width:88px;height:88px;align-items:center;justify-content:center;font-size:24px;font-weight:900;background:rgba(245,158,11,.14);border-radius:24px}
                .dpt-term-archive .dpt-term-subcat-card__body{display:grid;gap:8px;padding:18px 20px 20px}
                .dpt-term-archive .dpt-term-subcat-card__title{font-size:20px;font-weight:800;line-height:1.25;color:#0f1724;overflow-wrap:normal;word-break:normal;hyphens:none}
                .dpt-term-archive .dpt-term-subcat-card__meta{color:#526075;font-size:14px;line-height:1.55}
                .dpt-term-archive .dpt-term-subcat-card__chevron{position:absolute;right:16px;top:16px;display:inline-flex;width:30px;height:30px;align-items:center;justify-content:center;color:#dd7a00;font-size:22px;font-weight:800;background:rgba(245,158,11,.12);border-radius:999px}
                @media (max-width:1199px){.dpt-term-archive .dpt-term-subcat-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}
                @media (max-width:767px){.dpt-term-archive .dpt-term-subcat-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.dpt-term-archive .dpt-term-subcat-card__media{aspect-ratio:1/.62;padding:10px}.dpt-term-archive .dpt-term-subcat-card__media img{max-height:92px}.dpt-term-archive .dpt-term-subcat-card__body{padding:12px}.dpt-term-archive .dpt-term-subcat-card__title{font-size:15px}}
            </style>
            <header class="dpt-section-head dpt-term-archive__head">
                <span class="dpt-eyebrow">Раздел каталога</span>
                <h1 class="dpt-section-head__title"><?php echo esc_html($term->name); ?></h1>
            </header>
            <div class="dpt-term-subcat-grid">
                <?php foreach ($children as $child) : ?>
                    <?php
                    $thumb = dpt_stage1_term_image_url($child, '');
                    $grandchildren = dpt_stage1_get_child_terms($child->term_id);
                    if (!empty($grandchildren)) {
                        $meta = sprintf('Подкатегорий: %d', count($grandchildren));
                    } elseif ((int) $child->count > 0) {
                        $meta = sprintf('Товаров: %d', (int) $child->count);
                    } else {
                        $meta = 'Смотреть раздел';
                    }
                    ?>
                    <a class="dpt-term-subcat-card<?php echo !empty($grandchildren) ? ' has-children' : ''; ?>" href="<?php echo esc_url(get_term_link($child)); ?>">
                        <span class="dpt-term-subcat-card__media">
                            <?php if (!empty($thumb)) : ?>
                                <img src="<?php echo esc_url($thumb); ?>" alt="<?php echo esc_attr($child->name); ?>" loading="lazy">
                            <?php else : ?>
                                <span class="dpt-term-subcat-card__icon"><?php echo esc_html(mb_substr($child->name, 0, 2)); ?></span>
                            <?php endif; ?>
                        </span>
                        <span class="dpt-term-subcat-card__body">
                            <span class="dpt-term-subcat-card__title"><?php echo esc_html($child->name); ?></span>
                            <span class="dpt-term-subcat-card__meta"><?php echo esc_html($meta); ?></span>
                        </span>
                        <?php if (!empty($grandchildren)) : ?>
                            <span class="dpt-term-subcat-card__chevron" aria-hidden="true">›</span>
                        <?php endif; ?>
                    </a>
                <?php endforeach; ?>
            </div>
        </div>
    </section>
    <?php

    return trim(ob_get_clean());
}

function dpt_stage1_render_catalog_branch($parent_id, $mobile = false)
{
    $terms = dpt_stage1_get_child_terms($parent_id);
    if (empty($terms)) {
        return '';
    }

    ob_start();
    ?>
    <ul class="dropdown-menu">
        <?php foreach ($terms as $term) : ?>
            <?php
            $children = dpt_stage1_render_catalog_branch($term->term_id, $mobile);
            $has_children = $children !== '';
            $branch_id = 'dpt-catalog-branch-' . (int) $term->term_id;
            ?>
            <li class="menu-item<?php echo $has_children ? ' menu-item-has-children dropdown' : ''; ?>">
                <div class="dpt-catalog-menu__item">
                    <a title="<?php echo esc_attr($term->name); ?>" href="<?php echo esc_url(get_term_link($term)); ?>" class="dropdown-item"><?php echo esc_html($term->name); ?></a>
                    <?php if ($has_children) : ?>
                        <span class="wf_mobilenav-dropdown-toggle">
                            <button
                                type="button"
                                class="fa fa-angle-right"
                                aria-label="Открыть подкатегории"
                                aria-expanded="false"
                                aria-controls="<?php echo esc_attr($branch_id); ?>"
                            ></button>
                        </span>
                    <?php endif; ?>
                </div>
                <?php if ($has_children) : ?>
                    <?php
                    $children = str_replace(
                        '<ul class="dropdown-menu">',
                        '<ul class="dropdown-menu" id="' . esc_attr($branch_id) . '">',
                        $children
                    );
                    ?>
                <?php endif; ?>
                <?php echo $children; ?>
            </li>
        <?php endforeach; ?>
    </ul>
    <?php

    return trim(ob_get_clean());
}

function dpt_stage1_term_breadcrumb_label($term, $stop_ids = array())
{
    if (!$term instanceof WP_Term) {
        return '';
    }

    $stop_lookup = array_flip(array_map('intval', $stop_ids));
    $parts = array();
    $current = $term;
    $guard = 0;

    while ($current instanceof WP_Term && $guard < 32) {
        $parts[] = $current->name;
        if (isset($stop_lookup[(int) $current->term_id]) || (int) $current->parent === 0) {
            break;
        }
        $current = get_term((int) $current->parent, 'product_cat');
        if (is_wp_error($current)) {
            break;
        }
        $guard++;
    }

    $parts = array_reverse($parts);
    return implode(' / ', $parts);
}

function dpt_stage1_collect_catalog_leaf_paths($root_ids, $limit = 220)
{
    $root_ids = array_values(array_map('intval', (array) $root_ids));
    if (empty($root_ids)) {
        return array();
    }

    $result = array();

    $walk = static function ($term_id, $path_ids = array()) use (&$walk, &$result, $root_ids, $limit) {
        if (count($result) >= $limit) {
            return;
        }

        $term = get_term((int) $term_id, 'product_cat');
        if (!$term instanceof WP_Term || is_wp_error($term)) {
            return;
        }

        $children = dpt_stage1_get_child_terms($term->term_id);
        $path_ids[] = (int) $term->term_id;

        if (empty($children)) {
            $label = dpt_stage1_term_breadcrumb_label($term, $root_ids);
            if ($label !== '') {
                $result[] = array(
                    'label' => $label,
                    'url' => get_term_link($term),
                );
            }
            return;
        }

        foreach ($children as $child) {
            $walk((int) $child->term_id, $path_ids);
            if (count($result) >= $limit) {
                break;
            }
        }
    };

    foreach ($root_ids as $root_id) {
        $walk($root_id);
        if (count($result) >= $limit) {
            break;
        }
    }

    return array_values(array_filter($result, static function ($item) {
        return !empty($item['label']) && !is_wp_error($item['url']);
    }));
}

function dpt_stage1_render_catalog_menu($mobile = false)
{
    $root_items = dpt_stage1_catalog_root_items();
    $menu_id = 'dpt-catalog-menu-root';

    ob_start();
    ?>
    <div class="product-categories dpt-product-categories">
        <div class="dpt-product-categories__trigger">
            <a href="<?php echo esc_url(home_url('/catalog/')); ?>" class="product-categories-btn">
                <i class="fas fa-align-left wf-mr-2"></i>Каталог
            </a>
            <button
                type="button"
                class="dpt-product-categories__toggle fa fa-angle-right"
                aria-label="Открыть каталог"
                aria-expanded="false"
                aria-controls="<?php echo esc_attr($menu_id); ?>"
            ></button>
        </div>
        <div class="wf_navbar-nav" id="<?php echo esc_attr($menu_id); ?>">
            <ul class="wf_navbar-mainmenu">
                <?php foreach ($root_items as $root_item) : ?>
                    <?php
                    $root_term = get_term((int) $root_item['term_id'], 'product_cat');
                    if (!$root_term instanceof WP_Term || is_wp_error($root_term)) {
                        continue;
                    }
                    $children = dpt_stage1_render_catalog_branch($root_term->term_id, $mobile);
                    $has_children = $children !== '';
                    $branch_id = 'dpt-catalog-root-' . (int) $root_term->term_id;
                    ?>
                    <li class="menu-item<?php echo $has_children ? ' menu-item-has-children dropdown' : ''; ?>">
                        <div class="dpt-catalog-menu__item">
                            <a title="<?php echo esc_attr($root_item['label']); ?>" href="<?php echo esc_url(get_term_link($root_term)); ?>" class="nav-link"><?php echo esc_html($root_item['label']); ?></a>
                            <?php if ($has_children) : ?>
                                <span class="wf_mobilenav-dropdown-toggle">
                                    <button
                                        type="button"
                                        class="fa fa-angle-right"
                                        aria-label="Открыть подкатегории"
                                        aria-expanded="false"
                                        aria-controls="<?php echo esc_attr($branch_id); ?>"
                                    ></button>
                                </span>
                            <?php endif; ?>
                        </div>
                        <?php if ($has_children) : ?>
                            <?php
                            $children = str_replace(
                                '<ul class="dropdown-menu">',
                                '<ul class="dropdown-menu" id="' . esc_attr($branch_id) . '">',
                                $children
                            );
                            ?>
                        <?php endif; ?>
                        <?php echo $children; ?>
                    </li>
                <?php endforeach; ?>
            </ul>
        </div>
    </div>
    <?php

    return trim(ob_get_clean());
}

function dpt_stage1_render_header_navigation($mobile = false)
{
    $items = array(
        array('label' => 'Главная', 'url' => home_url('/')),
        array('label' => 'Акции', 'url' => dpt_stage1_find_menu_link(array('Акции'), home_url('/'))),
        array('label' => 'Бренды', 'url' => dpt_stage1_find_menu_link(array('Бренды'), home_url('/'))),
        array('label' => 'Условия заказа', 'url' => dpt_stage1_find_menu_link(array('Условия заказа'), home_url('/'))),
        array('label' => 'Контакты', 'url' => dpt_stage1_find_menu_link(array('Контакты'), home_url('/'))),
        array('label' => 'Помощь и поддержка', 'url' => dpt_stage1_find_menu_link(array('Помощь и поддержка', 'Помощь & поддержка'), home_url('/'))),
    );

    ob_start();
    ?>
    <ul class="wf_navbar-mainmenu">
        <?php foreach ($items as $item) : ?>
            <li class="menu-item">
                <a title="<?php echo esc_attr($item['label']); ?>" href="<?php echo esc_url($item['url']); ?>" class="nav-link"><?php echo esc_html($item['label']); ?></a>
            </li>
        <?php endforeach; ?>
    </ul>
    <?php

    return trim(ob_get_clean());
}

function dpt_stage1_render_category_tree($parent_id = 0, $depth = 0)
{
    $terms = get_terms(array(
        'taxonomy' => 'product_cat',
        'hide_empty' => false,
        'parent' => (int) $parent_id,
        'orderby' => 'name',
        'order' => 'ASC',
    ));

    if (is_wp_error($terms) || empty($terms)) {
        return '';
    }

    ob_start();
    ?>
    <ul class="dpt-category-tree dpt-category-tree--depth-<?php echo (int) $depth; ?>">
        <?php foreach ($terms as $term) : ?>
            <?php
            $children_html = dpt_stage1_render_category_tree($term->term_id, $depth + 1);
            $has_children = $children_html !== '';
            ?>
            <li class="dpt-category-tree__item<?php echo $has_children ? ' has-children' : ''; ?>">
                <a class="dpt-category-tree__link" href="<?php echo esc_url(get_term_link($term)); ?>">
                    <span class="dpt-category-tree__name"><?php echo esc_html($term->name); ?></span>
                    <span class="dpt-category-tree__count"><?php echo (int) $term->count; ?></span>
                </a>
                <?php echo $children_html; ?>
            </li>
        <?php endforeach; ?>
    </ul>
    <?php
    return trim(ob_get_clean());
}

function dpt_stage1_render_catalog_page()
{
    $root_items = dpt_stage1_catalog_root_items();

    ob_start();
    ?>
    <section class="dpt-catalog-page">
        <style>
            body.page-id-3848 #wf-pagetitle,
            body.page-id-3848 #wf_pagetitle,
            body.page-id-3848 #wf-sidebar,
            body.page-id-3848 .wf_widget-area{display:none !important}
            body.page-id-3848 .wf_posts{padding-top:0 !important}
            body.page-id-3848 #wf-main{max-width:100% !important;flex-basis:100% !important}
            body.page-id-3848 .wf-row{justify-content:normal !important}
            .dpt-catalog-page{padding:56px 0 72px;background:linear-gradient(180deg,#f8fafc 0%,#eef2f7 100%)}
            .dpt-catalog-page .dpt-shell{width:min(calc(100% - 32px),1240px);margin:0 auto}
            .dpt-catalog-page .dpt-section-head{display:grid;gap:14px;max-width:760px;margin:0 auto 28px;text-align:center}
            .dpt-catalog-page .dpt-eyebrow{display:inline-flex;align-items:center;justify-content:center;gap:10px;color:#f59e0b;font-size:13px;font-weight:800;letter-spacing:.16em;text-transform:uppercase}
            .dpt-catalog-page .dpt-eyebrow:before{content:"";width:34px;height:2px;background:currentColor;border-radius:999px}
            .dpt-catalog-page .dpt-section-head__title{margin:0;color:#213b72;font-size:clamp(34px,4vw,64px);line-height:1.08}
            .dpt-catalog-page .dpt-catalog-page__body{display:grid;gap:22px}
            .dpt-catalog-page .dpt-catalog-page__topbar{display:flex;justify-content:center;margin:0}
            .dpt-catalog-page .dpt-catalog-root-grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:22px;align-items:stretch}
            .dpt-catalog-page .dpt-catalog-root-card{display:flex;flex-direction:column;min-width:0;min-height:100%;overflow:hidden;text-decoration:none;color:#0f1724;background:rgba(255,255,255,.97);border:1px solid rgba(15,23,36,.12);border-radius:18px;box-shadow:0 18px 42px rgba(15,23,36,.08);transition:transform .18s ease, box-shadow .18s ease, border-color .18s ease}
            .dpt-catalog-page .dpt-catalog-root-card__media{display:flex;align-items:center;justify-content:center;aspect-ratio:1/.68;padding:16px;background:linear-gradient(180deg,#fff 0%,#f5f8fb 100%)}
            .dpt-catalog-page .dpt-catalog-root-card__media img{max-width:100%;max-height:190px;object-fit:contain}
            .dpt-catalog-page .dpt-catalog-root-card__icon{display:inline-flex;width:88px;height:88px;align-items:center;justify-content:center;font-size:24px;font-weight:900;background:rgba(245,158,11,.14);border-radius:24px}
            .dpt-catalog-page .dpt-catalog-root-card__body{display:grid;gap:8px;padding:18px 20px 20px}
            .dpt-catalog-page .dpt-catalog-root-card__title{display:block;font-size:20px;font-weight:800;line-height:1.25;color:#0f1724;overflow-wrap:normal;word-break:normal;hyphens:none}
            .dpt-catalog-page .dpt-catalog-root-card:hover,.dpt-catalog-page .dpt-catalog-root-card:focus-visible{transform:translateY(-4px);border-color:rgba(245,158,11,.28);box-shadow:0 24px 54px rgba(15,23,36,.12);outline:none}
            @media (max-width:1199px){.dpt-catalog-page .dpt-catalog-root-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}
            @media (max-width:767px){
                .dpt-catalog-page{padding:38px 0 48px}
                .dpt-catalog-page .dpt-shell{width:min(calc(100% - 20px),1240px)}
                .dpt-catalog-page .dpt-section-head{margin-bottom:24px;text-align:left}
                .dpt-catalog-page .dpt-section-head__title{font-size:36px}
                .dpt-catalog-page .dpt-catalog-root-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
                .dpt-catalog-page .dpt-catalog-root-card__media{aspect-ratio:1/.62;padding:10px}
                .dpt-catalog-page .dpt-catalog-root-card__media img{max-height:92px}
                .dpt-catalog-page .dpt-catalog-root-card__body{padding:12px}
                .dpt-catalog-page .dpt-catalog-root-card__title{font-size:15px}
            }
        </style>
        <div class="dpt-shell">
            <header class="dpt-section-head dpt-section-head--center">
                <span class="dpt-eyebrow">Каталог</span>
                <h1 class="dpt-section-head__title">Каталог промышленного инструмента</h1>
            </header>
            <div class="dpt-catalog-page__body">
                <div class="dpt-catalog-page__topbar">
                    <?php echo dpt_stage1_render_page_actions('catalog'); ?>
                </div>
                <div class="dpt-catalog-root-grid">
                    <?php if (!empty($root_items)) : ?>
                        <?php foreach ($root_items as $root_item) : ?>
                            <?php
                            $root_term = get_term((int) $root_item['term_id'], 'product_cat');
                            if (!$root_term instanceof WP_Term || is_wp_error($root_term)) {
                                continue;
                            }
                            $thumb = dpt_stage1_term_image_url($root_term, '');
                            ?>
                            <a class="dpt-catalog-root-card" href="<?php echo esc_url(get_term_link($root_term)); ?>">
                                <span class="dpt-catalog-root-card__media">
                                    <?php if (!empty($thumb)) : ?>
                                        <img src="<?php echo esc_url($thumb); ?>" alt="<?php echo esc_attr($root_item['label']); ?>" loading="lazy">
                                    <?php else : ?>
                                        <span class="dpt-catalog-root-card__icon"><?php echo esc_html(mb_substr($root_item['label'], 0, 2)); ?></span>
                                    <?php endif; ?>
                                </span>
                                <span class="dpt-catalog-root-card__body">
                                    <span class="dpt-catalog-root-card__title"><?php echo esc_html($root_item['label']); ?></span>
                                </span>
                            </a>
                        <?php endforeach; ?>
                    <?php endif; ?>
                </div>
            </div>
        </div>
    </section>
    <?php

    return trim(ob_get_clean());
}

add_shortcode('dpt_catalog_page', static function () {
    return dpt_stage1_render_catalog_page();
});

function dpt_stage1_find_menu_link(array $labels, $fallback = '')
{
    $normalized_needles = array_map(static function ($label) {
        return mb_strtolower(trim(wp_strip_all_tags((string) $label)));
    }, $labels);

    $locations = get_nav_menu_locations();
    foreach ($locations as $menu_id) {
        $items = wp_get_nav_menu_items($menu_id);
        if (empty($items) || is_wp_error($items)) {
            continue;
        }

        foreach ($items as $item) {
            $title = mb_strtolower(trim(wp_strip_all_tags((string) $item->title)));
            if (in_array($title, $normalized_needles, true)) {
                return $item->url;
            }
        }
    }

    return $fallback;
}

function dpt_stage1_render_home_sticky_nav()
{
    $items = array(
        array(
            'label' => 'Главная',
            'eyebrow' => '⌂',
            'url' => home_url('/'),
            'active' => is_front_page(),
        ),
        array(
            'label' => 'Каталог',
            'eyebrow' => '☰',
            'url' => home_url('/catalog/'),
            'active' => false,
        ),
        array(
            'label' => 'Акции',
            'eyebrow' => '⚡',
            'url' => dpt_stage1_find_menu_link(array('Акции'), home_url('/')),
            'active' => false,
        ),
        array(
            'label' => 'Компания',
            'eyebrow' => '◎',
            'url' => dpt_stage1_find_menu_link(array('Компания'), home_url('/')),
            'active' => false,
        ),
        array(
            'label' => 'Контакты',
            'eyebrow' => '✆',
            'url' => dpt_stage1_find_menu_link(array('Контакты'), home_url('/')),
            'active' => false,
        ),
    );

    ob_start();
    ?>
    <div class="dpt-home-sticky-nav-wrap">
        <div class="dpt-shell">
            <nav class="dpt-home-sticky-nav" aria-label="Быстрая навигация">
                <div class="dpt-home-sticky-nav__links">
                    <?php foreach ($items as $item) : ?>
                        <a class="dpt-home-sticky-nav__link<?php echo !empty($item['active']) ? ' is-active' : ''; ?>" href="<?php echo esc_url($item['url']); ?>">
                            <span class="dpt-home-sticky-nav__icon"><?php echo esc_html($item['eyebrow']); ?></span>
                            <span class="dpt-home-sticky-nav__label"><?php echo esc_html($item['label']); ?></span>
                        </a>
                    <?php endforeach; ?>
                </div>
                <button type="button" class="dpt-home-sticky-nav__back dpt-button--back" data-dpt-back-url="<?php echo esc_url(home_url('/catalog/')); ?>">
                    <span class="dpt-home-sticky-nav__icon">↩</span>
                    <span class="dpt-home-sticky-nav__label">Назад</span>
                </button>
            </nav>
        </div>
    </div>
    <?php

    return trim(ob_get_clean());
}

function dpt_stage1_render_page_actions($context = 'catalog')
{
    ob_start();
    ?>
    <div class="dpt-page-actions dpt-page-actions--<?php echo esc_attr($context); ?>">
        <button type="button" class="dpt-button dpt-button--surface dpt-button--nav dpt-button--back" data-dpt-back-url="<?php echo esc_url(home_url('/catalog/')); ?>">
            <span class="dpt-button__label">Назад</span>
        </button>
        <a class="dpt-button dpt-button--ghost dpt-button--nav dpt-button--catalog" href="<?php echo esc_url(home_url('/catalog/')); ?>">
            <span class="dpt-button__label">В каталог</span>
        </a>
        <a class="dpt-button dpt-button--ghost-dark dpt-button--nav dpt-button--home" href="<?php echo esc_url(home_url('/')); ?>">
            <span class="dpt-button__label">Главная</span>
        </a>
    </div>
    <?php

    return trim(ob_get_clean());
}

add_filter('body_class', static function ($classes) {
    if (is_tax('product_cat')) {
        $classes[] = 'dpt-term-archive-page';
        if (dpt_stage1_should_replace_archive_with_children()) {
            $classes[] = 'dpt-term-has-children';
        }
    }

    if (is_singular('product')) {
        $classes[] = 'dpt-single-product-page';
    }

    return $classes;
});

function dpt_stage1_output_single_product_actions()
{
    if (!is_product()) {
        return;
    }

    static $rendered = false;
    if ($rendered) {
        return;
    }
    $rendered = true;

    echo '<div class="dpt-single-product-topbar dpt-shell">' . dpt_stage1_render_page_actions('product') . '</div>';
}

add_action('woocommerce_before_main_content', 'dpt_stage1_output_single_product_actions', 4);
add_action('woocommerce_before_single_product', 'dpt_stage1_output_single_product_actions', 4);

function dpt_stage1_output_archive_actions()
{
    if (!is_tax('product_cat')) {
        return;
    }

    static $rendered = false;
    if ($rendered) {
        return;
    }
    $rendered = true;

    echo '<div class="dpt-term-archive-topbar dpt-shell">' . dpt_stage1_render_page_actions('term') . '</div>';
}

add_action('woocommerce_before_main_content', 'dpt_stage1_output_archive_actions', 4);
add_action('woocommerce_archive_description', 'dpt_stage1_output_archive_actions', 1);

add_action('pre_get_posts', static function ($query) {
    if (is_admin() || !$query->is_main_query()) {
        return;
    }

    if (!$query->is_tax('product_cat')) {
        return;
    }

    if (!dpt_stage1_should_replace_archive_with_children()) {
        return;
    }

    $query->set('post__in', array(-1));
    $query->set('posts_per_page', 1);
}, 999);

add_action('woocommerce_product_query', static function ($query) {
    if (!dpt_stage1_should_replace_archive_with_children()) {
        return;
    }

    $query->set('post__in', array(-1));
    $query->set('posts_per_page', 1);
}, 999);

add_action('template_redirect', static function () {
    if (!dpt_stage1_should_replace_archive_with_children()) {
        return;
    }

    remove_action('woocommerce_archive_description', 'woocommerce_taxonomy_archive_description', 10);
    remove_action('woocommerce_archive_description', 'woocommerce_product_archive_description', 10);
    remove_action('woocommerce_before_shop_loop', 'woocommerce_result_count', 20);
    remove_action('woocommerce_before_shop_loop', 'woocommerce_catalog_ordering', 30);
    remove_action('woocommerce_no_products_found', 'wc_no_products_found', 10);
    remove_action('woocommerce_before_shop_loop', 'woocommerce_maybe_show_product_subcategories', 10);
    remove_action('woocommerce_no_products_found', 'woocommerce_output_product_categories', 10);
    remove_action('woocommerce_after_shop_loop', 'woocommerce_output_product_categories', 10);
});

add_filter('woocommerce_get_loop_display_mode', static function ($mode) {
    if (dpt_stage1_should_replace_archive_with_children()) {
        return 'products';
    }

    return $mode;
}, 20);

add_action('woocommerce_archive_description', static function () {
    $term = dpt_stage1_current_product_cat_term();
    if (!$term instanceof WP_Term) {
        return;
    }

    if (dpt_stage1_should_replace_archive_with_children()) {
        echo dpt_stage1_render_term_children_grid($term);
        return;
    }

    return;
}, 5);

function dpt_stage1_home_products_mobile_limit()
{
    return 6;
}

function dpt_stage1_get_home_products($limit = 10)
{
    $limit = max(1, (int) $limit);

    $featured_query = new WP_Query(array(
        'post_type' => 'product',
        'post_status' => 'publish',
        'posts_per_page' => $limit,
        'tax_query' => array(
            array(
                'taxonomy' => 'product_visibility',
                'field' => 'name',
                'terms' => array('featured'),
            ),
        ),
        'orderby' => 'date',
        'order' => 'DESC',
        'ignore_sticky_posts' => true,
    ));

    if ($featured_query->have_posts()) {
        return $featured_query->posts;
    }

    $query = new WP_Query(array(
        'post_type' => 'product',
        'post_status' => 'publish',
        'posts_per_page' => $limit,
        'orderby' => 'modified',
        'order' => 'DESC',
        'ignore_sticky_posts' => true,
    ));

    return $query->posts;
}

function dpt_stage1_render_home_products($echo = true)
{
    $desktop_limit = 10;
    $mobile_limit = dpt_stage1_home_products_mobile_limit();
    $posts = dpt_stage1_get_home_products($desktop_limit);
    $catalog_url = home_url('/catalog/');
    ob_start();
    ?>
    <div class="dpt-home-products" data-dpt-home-products data-mobile-limit="<?php echo esc_attr((string) $mobile_limit); ?>">
        <div class="dpt-products-grid">
        <?php foreach ($posts as $index => $post) : ?>
            <?php
            $product = wc_get_product($post->ID);
            if (!$product instanceof WC_Product) {
                continue;
            }
            $image = $product->get_image('woocommerce_thumbnail');
            ?>
            <article class="dpt-product-card<?php echo $index >= $mobile_limit ? ' dpt-product-card--mobile-extra' : ''; ?>">
                <a class="dpt-product-card__media" href="<?php echo esc_url(get_permalink($product->get_id())); ?>">
                    <?php echo $image ? $image : '<span class="dpt-product-card__placeholder">DPT</span>'; ?>
                </a>
                <div class="dpt-product-card__body">
                    <?php if ($product->get_sku()) : ?>
                        <div class="dpt-product-card__sku">SKU: <?php echo esc_html($product->get_sku()); ?></div>
                    <?php endif; ?>
                    <h3 class="dpt-product-card__title">
                        <a href="<?php echo esc_url(get_permalink($product->get_id())); ?>"><?php echo esc_html($product->get_name()); ?></a>
                    </h3>
                    <div class="dpt-product-card__price"><?php echo wp_kses_post($product->get_price_html()); ?></div>
                    <a class="dpt-button dpt-button--small" href="<?php echo esc_url(get_permalink($product->get_id())); ?>">Подробнее</a>
                </div>
            </article>
        <?php endforeach; ?>
        </div>
        <?php if (count($posts) > $mobile_limit) : ?>
            <div class="dpt-home-products__actions">
                <button type="button" class="dpt-button dpt-button--ghost dpt-home-products__toggle" data-dpt-home-products-toggle aria-expanded="false">
                    Показать ещё
                </button>
                <a class="dpt-button dpt-button--surface dpt-home-products__catalog" href="<?php echo esc_url($catalog_url); ?>">
                    Перейти в каталог
                </a>
            </div>
        <?php endif; ?>
    </div>
    <?php
    $html = trim(ob_get_clean());

    if ($echo) {
        echo $html;
    }

    return $html;
}

function dpt_stage1_request_message($status)
{
    if ($status === 'success') {
        return '<div class="dpt-form-status dpt-form-status--success">Заявка отправлена. Мы свяжемся с вами в ближайшее время.</div>';
    }

    if ($status === 'error') {
        return '<div class="dpt-form-status dpt-form-status--error">Не удалось отправить заявку. Попробуйте ещё раз или напишите нам в мессенджер.</div>';
    }

    if ($status === 'auth_required') {
        $account_url = function_exists('wc_get_page_permalink') ? wc_get_page_permalink('myaccount') : home_url('/my-account/');
        $register_url = add_query_arg('register', '1', $account_url);
        return '<div class="dpt-form-status dpt-form-status--error">Чтобы отправить заявку на подбор инструмента, войдите в личный кабинет.</div><div class="dpt-form-status__actions"><a class="dpt-button dpt-button--small" href="' . esc_url($account_url) . '">Войти</a><a class="dpt-button dpt-button--small dpt-button--ghost dpt-button--ghost-dark" href="' . esc_url($register_url) . '">Зарегистрироваться</a></div>';
    }

    return '';
}

add_action('admin_post_nopriv_dpt_tool_request', 'dpt_stage1_handle_tool_request');
add_action('admin_post_dpt_tool_request', 'dpt_stage1_handle_tool_request');

function dpt_stage1_handle_tool_request()
{
    $redirect = wp_get_referer();
    if (!$redirect) {
        $redirect = home_url('/#dpt-request');
    }

    if (!is_user_logged_in()) {
        $redirect = add_query_arg('dpt_request', 'auth_required', $redirect);
        wp_safe_redirect($redirect . '#dpt-request');
        exit;
    }

    if (
        empty($_POST['dpt_tool_request_nonce']) ||
        !wp_verify_nonce(sanitize_text_field(wp_unslash($_POST['dpt_tool_request_nonce'])), 'dpt_tool_request')
    ) {
        wp_die('Неверный запрос.');
    }

    $name = isset($_POST['dpt_name']) ? sanitize_text_field(wp_unslash($_POST['dpt_name'])) : '';
    $phone = isset($_POST['dpt_phone']) ? sanitize_text_field(wp_unslash($_POST['dpt_phone'])) : '';
    $comment = isset($_POST['dpt_comment']) ? sanitize_textarea_field(wp_unslash($_POST['dpt_comment'])) : '';

    $subject = 'Заявка на подбор инструмента с сайта DPT-CHEL';
    $message = "Имя: {$name}\nТелефон: {$phone}\n\nКомментарий:\n{$comment}\n";
    $headers = array('Content-Type: text/plain; charset=UTF-8');
    $recipient = get_option('admin_email');

    $sent = wp_mail($recipient, $subject, $message, $headers);

    $redirect = add_query_arg('dpt_request', $sent ? 'success' : 'error', $redirect);
    wp_safe_redirect($redirect . '#dpt-request');
    exit;
}

add_action('woocommerce_after_shop_loop_item_title', static function () {
    global $product;

    if (!$product instanceof WC_Product || !$product->get_sku()) {
        return;
    }

    echo '<div class="dpt-loop-sku">SKU: ' . esc_html($product->get_sku()) . '</div>';
}, 7);

add_action('woocommerce_before_main_content', static function () {
    if (!(function_exists('is_cart') && (is_cart() || is_checkout() || is_account_page()))) {
        return;
    }

    static $rendered = false;
    if ($rendered) {
        return;
    }
    $rendered = true;

    $context = is_cart() ? 'cart' : (is_checkout() ? 'checkout' : 'account');
    echo '<div class="dpt-wc-topbar dpt-shell">' . dpt_stage1_render_page_actions($context) . '</div>';
}, 4);

add_filter('woocommerce_return_to_shop_redirect', static function () {
    return home_url('/catalog/');
});

add_action('woocommerce_cart_is_empty', static function () {
    echo '<div class="dpt-cart-empty"><h2>Корзина пуста</h2><p>Добавьте товары из каталога, чтобы оформить заказ.</p><a class="dpt-button" href="' . esc_url(home_url('/catalog/')) . '">Перейти в каталог</a></div>';
}, 4);

add_filter('preprocess_comment', static function ($commentdata) {
    if (!isset($commentdata['comment_post_ID'])) {
        return $commentdata;
    }

    $post_id = (int) $commentdata['comment_post_ID'];
    if ($post_id <= 0 || get_post_type($post_id) !== 'product') {
        return $commentdata;
    }

    if (!is_user_logged_in()) {
        wp_die('Чтобы оставить отзыв, войдите в личный кабинет.');
    }

    return $commentdata;
});

add_filter('comment_form_defaults', static function ($defaults) {
    if (!is_singular('product') || is_user_logged_in()) {
        return $defaults;
    }

    $account_url = function_exists('wc_get_page_permalink') ? wc_get_page_permalink('myaccount') : home_url('/my-account/');
    $register_url = add_query_arg('register', '1', $account_url);

    $defaults['title_reply'] = 'Отзывы';
    $defaults['must_log_in'] = '<div class="dpt-auth-gate dpt-auth-gate--review"><h3 class="dpt-auth-gate__title">Чтобы оставить отзыв, войдите в личный кабинет</h3><div class="dpt-auth-gate__actions"><a class="dpt-button dpt-button--small" href="' . esc_url($account_url) . '">Войти</a><a class="dpt-button dpt-button--small dpt-button--ghost dpt-button--ghost-dark" href="' . esc_url($register_url) . '">Зарегистрироваться</a></div></div>';
    $defaults['logged_in_as'] = '';

    return $defaults;
}, 20);

add_filter('woocommerce_checkout_fields', static function ($fields) {
    if (!isset($fields['billing'])) {
        return $fields;
    }

    if (isset($fields['billing']['billing_first_name'])) {
        $fields['billing']['billing_first_name']['label'] = 'Имя';
        $fields['billing']['billing_first_name']['required'] = true;
    }
    if (isset($fields['billing']['billing_last_name'])) {
        $fields['billing']['billing_last_name']['label'] = 'Фамилия';
        $fields['billing']['billing_last_name']['required'] = true;
    }
    if (isset($fields['billing']['billing_phone'])) {
        $fields['billing']['billing_phone']['label'] = 'Телефон';
        $fields['billing']['billing_phone']['required'] = true;
    }
    if (isset($fields['billing']['billing_email'])) {
        $fields['billing']['billing_email']['label'] = 'Email';
        $fields['billing']['billing_email']['required'] = true;
    }
    if (isset($fields['billing']['billing_city'])) {
        $fields['billing']['billing_city']['label'] = 'Город';
        $fields['billing']['billing_city']['required'] = true;
    }
    if (isset($fields['billing']['billing_address_1'])) {
        $fields['billing']['billing_address_1']['label'] = 'Адрес';
        $fields['billing']['billing_address_1']['required'] = true;
    }
    if (isset($fields['order']['order_comments'])) {
        $fields['order']['order_comments']['label'] = 'Комментарий к заказу';
    }

    return $fields;
}, 20);

add_filter('gettext', static function ($translated, $text, $domain) {
    if ($domain !== 'woocommerce') {
        return $translated;
    }

    $map = array(
        'My account' => 'Личный кабинет',
        'My Account' => 'Личный кабинет',
        'Login' => 'Вход',
        'Register' => 'Регистрация',
        'Cart' => 'Корзина',
        'Checkout' => 'Оформление заказа',
        'Username or email address' => 'Email или логин',
        'Password' => 'Пароль',
        'Remember me' => 'Запомнить меня',
        'Lost your password?' => 'Забыли пароль?',
        'Email address' => 'Email',
        'Log in' => 'Войти',
    );

    return array_key_exists($text, $map) ? $map[$text] : $translated;
}, 20, 3);

add_filter('gettext', static function ($translated, $text) {
    $map = array(
        'Home' => 'Главная',
        'Shop' => 'Каталог',
        'My Account' => 'Личный кабинет',
        'Quick Links' => 'Быстрые ссылки',
        'Opening Hours' => 'Часы работы',
        'Official Info' => 'Официальная информация',
        'We work' => 'Режим работы',
        'Cart' => 'Корзина',
    );

    return array_key_exists($text, $map) ? $map[$text] : $translated;
}, 20, 2);
