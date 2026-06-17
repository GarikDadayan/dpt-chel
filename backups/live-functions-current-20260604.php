<?php
/**
 * Theme functions and definitions
 *
 * @package ShopWay
 */

/**
 * After setup theme hook
 */
function shopway_theme_setup(){
    /*
     * Make child theme available for translation.
     * Translations can be filed in the /languages/ directory.
     */
    load_child_theme_textdomain( 'shopway' );	
}
add_action( 'after_setup_theme', 'shopway_theme_setup' );

/**
 * Load assets.
 */

function shopway_theme_css() {
	wp_enqueue_style( 'shopway-parent-theme-style', get_template_directory_uri() . '/style.css' );
}
add_action( 'wp_enqueue_scripts', 'shopway_theme_css', 99);

require get_stylesheet_directory() . '/theme-functions/controls/class-customize.php';

/**
 * Import Options From Parent Theme
 *
 */
function shopway_parent_theme_options() {
	$shopway_mods = get_option( 'theme_mods_shopire' );
	if ( ! empty( $shopway_mods ) ) {
		foreach ( $shopway_mods as $shopway_mod_k => $shopway_mod_v ) {
			set_theme_mod( $shopway_mod_k, $shopway_mod_v );
		}
	}
}
add_action( 'after_switch_theme', 'shopway_parent_theme_options' );

/* DPT_WC_REBUILD_20260531 */
add_action('init', function () {
    if (!function_exists('wc_get_page_id')) {
        return;
    }

    $my_account_id = (int) wc_get_page_id('myaccount');
    if ($my_account_id <= 0) {
        $my_account = get_page_by_path('my-account');
        if ($my_account instanceof WP_Post) {
            update_option('woocommerce_myaccount_page_id', (int) $my_account->ID);
        }
    }

    update_option('woocommerce_enable_myaccount_registration', 'yes');
    update_option('woocommerce_enable_signup_and_login_from_checkout', 'yes');
    update_option('woocommerce_registration_generate_password', 'no');
    update_option('woocommerce_enable_checkout_login_reminder', 'yes');
}, 20);

add_action('template_redirect', function () {
    $path = isset($_SERVER['REQUEST_URI']) ? (string) wp_unslash($_SERVER['REQUEST_URI']) : '';
    $path = trim((string) wp_parse_url($path, PHP_URL_PATH), '/');
    if ($path === 'my-accaunt') {
        wp_safe_redirect(home_url('/my-account/'), 301);
        exit;
    }
}, 1);

function dpt_is_blog_terms_request() {
    $path = isset($_SERVER['REQUEST_URI']) ? (string) wp_unslash($_SERVER['REQUEST_URI']) : '';
    $path = trim((string) wp_parse_url($path, PHP_URL_PATH), '/');
    return $path === 'blog';
}

function dpt_is_contacts_request() {
    $path = isset($_SERVER['REQUEST_URI']) ? (string) wp_unslash($_SERVER['REQUEST_URI']) : '';
    $path = trim((string) wp_parse_url($path, PHP_URL_PATH), '/');
    return in_array($path, array('kontakty', 'contact', 'contacts'), true);
}

function dpt_is_support_request() {
    $path = isset($_SERVER['REQUEST_URI']) ? (string) wp_unslash($_SERVER['REQUEST_URI']) : '';
    $path = trim(rawurldecode((string) wp_parse_url($path, PHP_URL_PATH)), '/');
    return $path === 'помощь-и-поддержка';
}

function dpt_is_brands_request() {
    $path = isset($_SERVER['REQUEST_URI']) ? (string) wp_unslash($_SERVER['REQUEST_URI']) : '';
    $path = trim(rawurldecode((string) wp_parse_url($path, PHP_URL_PATH)), '/');
    return in_array($path, array('brendy', 'brands', 'brand'), true);
}

function dpt_is_about_request() {
    $path = isset($_SERVER['REQUEST_URI']) ? (string) wp_unslash($_SERVER['REQUEST_URI']) : '';
    $path = trim(rawurldecode((string) wp_parse_url($path, PHP_URL_PATH)), '/');
    return in_array($path, array('o-kompanii', 'about', 'company'), true);
}

function dpt_is_blog_page_request() {
    $path = isset($_SERVER['REQUEST_URI']) ? (string) wp_unslash($_SERVER['REQUEST_URI']) : '';
    $path = trim(rawurldecode((string) wp_parse_url($path, PHP_URL_PATH)), '/');
    return in_array($path, array('stati', 'blog-page', 'blog-info', 'articles'), true);
}

add_action('init', function () {
    if (is_admin()) {
        return;
    }

    $page = get_page_by_path('kontakty');
    if ($page instanceof WP_Post) {
        return;
    }

    wp_insert_post(array(
        'post_title'   => 'Контакты',
        'post_name'    => 'kontakty',
        'post_status'  => 'publish',
        'post_type'    => 'page',
        'post_content' => 'Страница контактов D&P Tools.',
    ));
}, 25);

add_action('init', function () {
    if (is_admin()) {
        return;
    }

    $pages = array(
        'brendy' => 'Бренды',
        'o-kompanii' => 'О компании',
        'stati' => 'Блог',
    );

    foreach ($pages as $slug => $title) {
        $page = get_page_by_path($slug);
        if ($page instanceof WP_Post) {
            continue;
        }

        wp_insert_post(array(
            'post_title'   => $title,
            'post_name'    => $slug,
            'post_status'  => 'publish',
            'post_type'    => 'page',
            'post_content' => 'Страница ' . $title . ' D&P Tools.',
        ));
    }
}, 26);

add_action('template_redirect', function () {
    $path = isset($_SERVER['REQUEST_URI']) ? (string) wp_unslash($_SERVER['REQUEST_URI']) : '';
    $path = trim((string) wp_parse_url($path, PHP_URL_PATH), '/');
    if (in_array($path, array('contact', 'contacts'), true)) {
        wp_safe_redirect(home_url('/kontakty/'), 301);
        exit;
    }
}, 2);

add_action('template_redirect', function () {
    $path = isset($_SERVER['REQUEST_URI']) ? (string) wp_unslash($_SERVER['REQUEST_URI']) : '';
    $path = trim((string) wp_parse_url($path, PHP_URL_PATH), '/');
    if (in_array($path, array('brands', 'brand'), true)) {
        wp_safe_redirect(home_url('/brendy/'), 301);
        exit;
    }
    if (in_array($path, array('about', 'company'), true)) {
        wp_safe_redirect(home_url('/o-kompanii/'), 301);
        exit;
    }
    if (in_array($path, array('blog-page', 'blog-info', 'articles'), true)) {
        wp_safe_redirect(home_url('/stati/'), 301);
        exit;
    }
}, 3);

add_filter('nav_menu_link_attributes', function ($atts, $item) {
    if (is_admin() || empty($item->title)) {
        return $atts;
    }

    $title = wp_strip_all_tags((string) $item->title);
    $title_lc = mb_strtolower($title);

    if ($title_lc === 'контакты') {
        $atts['href'] = home_url('/kontakty/');
    } elseif ($title_lc === 'бренды') {
        $atts['href'] = home_url('/brendy/');
    } elseif ($title_lc === 'о компании') {
        $atts['href'] = home_url('/o-kompanii/');
    } elseif ($title_lc === 'блог') {
        $atts['href'] = home_url('/stati/');
    }
    return $atts;
}, 20, 2);

add_filter('wp_nav_menu_items', function ($items, $args) {
    if (is_admin() || stripos($items, '>Контакты<') === false) {
        return $items;
    }

    $inject = '';
    if (stripos($items, '>О компании<') === false) {
        $inject .= '<li class="menu-item menu-item-type-post_type menu-item-object-page dpt-menu-about"><a href="' . esc_url(home_url('/o-kompanii/')) . '">О компании</a></li>';
    }
    if (stripos($items, '>Блог<') === false) {
        $inject .= '<li class="menu-item menu-item-type-post_type menu-item-object-page dpt-menu-blog"><a href="' . esc_url(home_url('/stati/')) . '">Блог</a></li>';
    }

    if ($inject === '') {
        return $items;
    }

    if (preg_match('#(<li[^>]*>\s*<a[^>]*>\s*Условия заказа\s*</a>\s*</li>)#u', $items)) {
        return preg_replace('#(<li[^>]*>\s*<a[^>]*>\s*Условия заказа\s*</a>\s*</li>)#u', $inject . '$1', $items, 1);
    }

    if (preg_match('#(<li[^>]*>\s*<a[^>]*>\s*Контакты\s*</a>\s*</li>)#u', $items)) {
        return preg_replace('#(<li[^>]*>\s*<a[^>]*>\s*Контакты\s*</a>\s*</li>)#u', $inject . '$1', $items, 1);
    }

    return $items . $inject;
}, 30, 2);

add_action('template_redirect', function () {
    if (is_admin()) {
        return;
    }

    ob_start(function ($html) {
        $contacts_target = esc_url(home_url('/kontakty/'));
        $brands_target   = esc_url(home_url('/brendy/'));
        $about_target    = esc_url(home_url('/o-kompanii/'));
        $blog_target     = esc_url(home_url('/stati/'));
        $catalog_target  = esc_url(home_url('/catalog/'));
        $home_target     = esc_url(home_url('/'));
        $promo_target    = esc_url(home_url('/sample-page/'));
        $terms_target    = esc_url(home_url('/blog/'));
        $support_target  = esc_url(home_url('/%D0%BF%D0%BE%D0%BC%D0%BE%D1%89%D1%8C-%D0%B8-%D0%BF%D0%BE%D0%B4%D0%B4%D0%B5%D1%80%D0%B6%D0%BA%D0%B0/'));
        $html = preg_replace('#(<a[^>]*title="Контакты"[^>]*href=")(https?://dpt-chel\.ru/sample-page/|https?://dpt-chel\.ru/contact/|https?://dpt-chel\.ru/contacts/)#u', '$1' . $contacts_target, $html);
        $html = preg_replace('#(<a[^>]*href=")(https?://dpt-chel\.ru/sample-page/|https?://dpt-chel\.ru/contact/|https?://dpt-chel\.ru/contacts/)([^"]*"[^>]*>\s*Контакты\s*</a>)#u', '$1' . $contacts_target . '$3', $html);
        $html = preg_replace('#(<a[^>]*href=")(https?://dpt-chel\.ru/|https?://dpt-chel\.ru/sample-page/|https?://dpt-chel\.ru/brands/)([^"]*"[^>]*>\s*Бренды\s*</a>)#u', '$1' . $brands_target . '$3', $html);
        $html = preg_replace('#(<a[^>]*href=")(https?://dpt-chel\.ru/about/|https?://dpt-chel\.ru/company/)([^"]*"[^>]*>\s*О компании\s*</a>)#u', '$1' . $about_target . '$3', $html);
        $html = preg_replace('#(<a[^>]*href=")(https?://dpt-chel\.ru/blog-page/|https?://dpt-chel\.ru/blog-info/|https?://dpt-chel\.ru/articles/|https?://dpt-chel\.ru/)([^"]*"[^>]*>\s*Блог\s*</a>)#u', '$1' . $blog_target . '$3', $html);
        $html = preg_replace('#(<a[^>]*class="[^"]*dpt-home-topbar__catalog[^"]*"[^>]*href=")([^"]*)(")#u', '$1' . $catalog_target . '$3', $html);
        $html = preg_replace('#(<a[^>]*class="[^"]*product-categories-btn[^"]*"[^>]*href=")([^"]*)(")#u', '$1' . $catalog_target . '$3', $html);
        $html = preg_replace_callback('#<nav class="dpt-home-topbar__links"[^>]*>.*?</nav>#su', function ($m) use ($about_target, $blog_target) {
            return '<nav class="dpt-home-topbar__links" aria-label="Главная навигация">'
                . '<a href="' . $home_target . '">Главная</a>'
                . '<a href="' . $promo_target . '">Акции</a>'
                . '<a href="' . $terms_target . '">Условия заказа</a>'
                . '<a href="' . $brands_target . '">Бренды</a>'
                . '<a href="' . $contacts_target . '">Контакты</a>'
                . '<a href="' . $blog_target . '">Блог</a>'
                . '<a href="' . $about_target . '">О компании</a>'
                . '<a href="' . $support_target . '">Помощь и поддержка</a>'
                . '</nav>';
        }, $html, 1);
        $html = preg_replace_callback('#<nav class="dpt-site-header__nav"[^>]*>.*?</nav>#su', function ($m) use ($home_target, $promo_target, $terms_target, $brands_target, $contacts_target, $blog_target, $about_target, $support_target) {
            return '<nav class="dpt-site-header__nav"><ul class="wf_navbar-mainmenu">'
                . '<li class="menu-item"><a title="Главная" href="' . $home_target . '" class="nav-link">Главная</a></li>'
                . '<li class="menu-item"><a title="Акции" href="' . $promo_target . '" class="nav-link">Акции</a></li>'
                . '<li class="menu-item"><a title="Условия заказа" href="' . $terms_target . '" class="nav-link">Условия заказа</a></li>'
                . '<li class="menu-item"><a title="Бренды" href="' . $brands_target . '" class="nav-link">Бренды</a></li>'
                . '<li class="menu-item"><a title="Контакты" href="' . $contacts_target . '" class="nav-link">Контакты</a></li>'
                . '<li class="menu-item"><a title="Блог" href="' . $blog_target . '" class="nav-link">Блог</a></li>'
                . '<li class="menu-item"><a title="О компании" href="' . $about_target . '" class="nav-link">О компании</a></li>'
                . '<li class="menu-item"><a title="Помощь и поддержка" href="' . $support_target . '" class="nav-link">Помощь и поддержка</a></li>'
                . '</ul></nav>';
        }, $html, 1);
        return $html;
    });
}, 0);

add_filter('the_content', function ($content) {
    if (!function_exists('is_account_page')) {
        return $content;
    }

    if (is_admin() || !in_the_loop() || !is_main_query()) {
        return $content;
    }

    if (is_page(array(2, 'sample-page'))) {
        return function_exists('dpt_render_promotions_page') ? dpt_render_promotions_page() : $content;
    }

    if (is_page('blog') || dpt_is_blog_terms_request()) {
        return function_exists('dpt_render_order_terms_page') ? dpt_render_order_terms_page() : $content;
    }

    if (is_page('kontakty') || dpt_is_contacts_request()) {
        return function_exists('dpt_render_contacts_page') ? dpt_render_contacts_page() : $content;
    }

    if (is_page(103) || dpt_is_support_request()) {
        return function_exists('dpt_render_support_page') ? dpt_render_support_page() : $content;
    }

    if (is_page('brendy') || dpt_is_brands_request()) {
        return function_exists('dpt_render_brands_page') ? dpt_render_brands_page() : $content;
    }

    if (is_page('o-kompanii') || dpt_is_about_request()) {
        return function_exists('dpt_render_about_page') ? dpt_render_about_page() : $content;
    }

    if (is_page('stati') || dpt_is_blog_page_request()) {
        return function_exists('dpt_render_blog_page') ? dpt_render_blog_page() : $content;
    }

    if (is_account_page()) {
        return '<section class="dpt-wc-shell"><div class="dpt-wc-container"><header class="dpt-wc-head"><h1>Личный кабинет</h1></header>' . do_shortcode('[woocommerce_my_account]') . '</div></section>';
    }

    if (is_cart()) {
        return '<section class="dpt-wc-shell"><div class="dpt-wc-container"><header class="dpt-wc-head"><h1>Корзина</h1></header>' . do_shortcode('[woocommerce_cart]') . '</div></section>';
    }

    if (is_checkout() && !is_order_received_page()) {
        return '<section class="dpt-wc-shell"><div class="dpt-wc-container"><header class="dpt-wc-head"><h1>Оформление заказа</h1></header>' . do_shortcode('[woocommerce_checkout]') . '</div></section>';
    }

    return $content;
}, 20);

add_action('wp_enqueue_scripts', function () {
    if (!function_exists('is_woocommerce')) {
        return;
    }

    $is_wc_surface = is_account_page() || is_cart() || is_checkout();
    if (!$is_wc_surface && !is_product()) {
        return;
    }

    $css = '
    body.woocommerce-account, body.woocommerce-cart, body.woocommerce-checkout { overflow-x:hidden; }
    .dpt-wc-shell{padding:44px 0 56px;background:#f4f7fb;}
    .dpt-wc-container{width:min(1120px,calc(100% - 24px));margin:0 auto;}
    .dpt-wc-head{margin:0 0 18px;}
    .dpt-wc-head h1{margin:0;color:#17273b;font-size:clamp(28px,4vw,42px);line-height:1.1;}
    .woocommerce-account .woocommerce, .woocommerce-cart .woocommerce, .woocommerce-checkout .woocommerce{display:block;background:#fff;border:1px solid rgba(23,39,59,.11);border-radius:16px;padding:18px;box-shadow:0 12px 30px rgba(23,39,59,.06);}
    .woocommerce-account .woocommerce-MyAccount-navigation ul{list-style:none;margin:0;padding:0;display:grid;gap:8px;}
    .woocommerce-account .woocommerce-MyAccount-navigation a{display:block;padding:10px 12px;border:1px solid rgba(23,39,59,.1);border-radius:10px;text-decoration:none;}
    .woocommerce-account .woocommerce-MyAccount-content, .woocommerce-account .woocommerce-MyAccount-navigation{background:#fff;}
    .woocommerce-account form.login, .woocommerce-account form.register{border:1px solid rgba(23,39,59,.1)!important;border-radius:12px;padding:16px!important;}
    .woocommerce form .form-row input.input-text, .woocommerce form .form-row textarea, .woocommerce form .form-row select{border-radius:10px;min-height:42px;}
    .woocommerce a.button, .woocommerce button.button, .woocommerce input.button, .woocommerce #respond input#submit{border-radius:10px;min-height:42px;padding:0 16px;}
    .woocommerce-cart table.shop_table, .woocommerce-checkout table.shop_table{border-radius:12px;overflow:hidden;}
    .woocommerce-cart .cart-collaterals .cart_totals, .woocommerce-checkout #order_review{border:1px solid rgba(23,39,59,.1);border-radius:12px;padding:14px;background:#fff;}
    .dpt-cart-empty{margin:16px 0;padding:20px;border:1px solid rgba(23,39,59,.1);border-radius:12px;background:#fff;text-align:center;}
    .dpt-auth-gate{margin-top:10px;padding:14px;border:1px solid rgba(23,39,59,.1);border-radius:12px;background:#fff;}
    .dpt-auth-gate__title{margin:0 0 10px;font-size:18px;color:#17273b;}
    .dpt-auth-gate__actions{display:flex;gap:10px;flex-wrap:wrap;}
    @media (max-width:767px){.dpt-wc-shell{padding:24px 0 34px}.woocommerce-account .woocommerce, .woocommerce-cart .woocommerce, .woocommerce-checkout .woocommerce{padding:12px}.woocommerce .button, .woocommerce button.button, .woocommerce a.button{width:100%}}
    ';

    wp_register_style('dpt-wc-rebuild-inline', false, array(), '2026.05.31');
    wp_enqueue_style('dpt-wc-rebuild-inline');
    wp_add_inline_style('dpt-wc-rebuild-inline', $css);

    if ($is_wc_surface) {
        $js = "document.addEventListener('DOMContentLoaded',function(){document.querySelectorAll('.dpt-site-header__catalog .product-categories').forEach(function(n){n.classList.remove('is-open');n.classList.remove('active');});});";
        wp_add_inline_script('jquery-core', $js);
    }
}, 30);

add_action('woocommerce_cart_is_empty', function () {
    echo '<div class="dpt-cart-empty"><h2>Корзина пуста</h2><p>Добавьте товары, чтобы оформить заказ.</p><p><a class="button" href="' . esc_url(home_url('/catalog/')) . '">Перейти в каталог</a></p></div>';
}, 5);

add_filter('woocommerce_return_to_shop_redirect', function () {
    return home_url('/catalog/');
});

add_filter('preprocess_comment', function ($commentdata) {
    if (!isset($commentdata['comment_post_ID'])) {
        return $commentdata;
    }
    $post_id = (int) $commentdata['comment_post_ID'];
    if ($post_id > 0 && get_post_type($post_id) === 'product' && !is_user_logged_in()) {
        wp_die('Чтобы оставить отзыв, войдите в личный кабинет');
    }
    return $commentdata;
});

add_filter('comment_form_defaults', function ($defaults) {
    if (!is_product() || is_user_logged_in()) {
        return $defaults;
    }
    $account_url = function_exists('wc_get_page_permalink') ? wc_get_page_permalink('myaccount') : home_url('/my-account/');
    $register_url = add_query_arg('register', '1', $account_url);
    $defaults['must_log_in'] = '<div class="dpt-auth-gate"><h3 class="dpt-auth-gate__title">Чтобы оставить отзыв, войдите в личный кабинет</h3><div class="dpt-auth-gate__actions"><a class="button" href="' . esc_url($account_url) . '">Войти</a><a class="button" href="' . esc_url($register_url) . '">Зарегистрироваться</a></div></div>';
    $defaults['logged_in_as'] = '';
    return $defaults;
}, 20);

add_filter('gettext', function ($translated, $text, $domain) {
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
        'Log in' => 'Войти',
    );
    return isset($map[$text]) ? $map[$text] : $translated;
}, 20, 3);


/* DPT_WC_REVIEW_GATE_20260531 */
add_filter('woocommerce_product_review_comment_form_args', function ($args) {
    if (is_user_logged_in()) {
        return $args;
    }
    $account_url = function_exists('wc_get_page_permalink') ? wc_get_page_permalink('myaccount') : home_url('/my-account/');
    $register_url = add_query_arg('register', '1', $account_url);
    $gate = '<div class="dpt-auth-gate"><h3 class="dpt-auth-gate__title">Чтобы оставить отзыв, войдите в личный кабинет</h3><div class="dpt-auth-gate__actions"><a class="button" href="' . esc_url($account_url) . '">Войти</a><a class="button" href="' . esc_url($register_url) . '">Зарегистрироваться</a></div></div>';
    $args['title_reply'] = 'Отзывы';
    $args['comment_notes_before'] = '';
    $args['comment_field'] = $gate;
    $args['fields'] = array();
    $args['label_submit'] = '';
    $args['submit_button'] = '';
    $args['must_log_in'] = $gate;
    return $args;
}, 20);

/* DPT_ACCOUNT_GUEST_UI_20260606 */
function dpt_is_account_guest_surface() {
    return function_exists('is_account_page') && is_account_page() && !is_user_logged_in();
}

add_action('woocommerce_before_customer_login_form', function () {
    if (!dpt_is_account_guest_surface()) {
        return;
    }

    echo '<section class="dpt-account-guest-hero">';
    echo '<div class="dpt-account-guest-hero__crumbs"><a href="' . esc_url(home_url('/')) . '">Главная</a><span>/</span><span>Вход и регистрация</span></div>';
    echo '<div class="dpt-account-guest-hero__intro">';
    echo '<div><h1>Вход и регистрация</h1><p>Войдите в личный кабинет или создайте аккаунт для удобного оформления заказов, доступа к документам и персональным предложениям.</p></div>';
    echo '<div class="dpt-account-guest-hero__aside"><strong>Для клиентов D&amp;P Tools</strong><span>История заказов, специальные цены, быстрый подбор инструмента и поддержка менеджера в одном кабинете.</span></div>';
    echo '</div>';
    echo '</section>';
}, 5);

add_action('woocommerce_login_form_start', function () {
    if (!dpt_is_account_guest_surface()) {
        return;
    }

    echo '<div class="dpt-guest-card__header dpt-guest-card__header--login">';
    echo '<span class="dpt-guest-card__icon" aria-hidden="true">🔐</span>';
    echo '<div><h2>Вход в личный кабинет</h2><p>Введите ваши данные для входа в личный кабинет</p></div>';
    echo '</div>';
}, 5);

add_action('woocommerce_login_form_end', function () {
    if (!dpt_is_account_guest_surface()) {
        return;
    }

    echo '<div class="dpt-guest-social">';
    echo '<span>или войдите через</span>';
    echo '<div class="dpt-guest-social__grid">';
    echo '<a href="' . esc_url(home_url('/my-account/')) . '" aria-label="Google">Google</a>';
    echo '<a href="' . esc_url(home_url('/my-account/')) . '" aria-label="Яндекс">Яндекс</a>';
    echo '<a href="' . esc_url(home_url('/my-account/')) . '" aria-label="VK">VK</a>';
    echo '</div>';
    echo '</div>';
}, 50);

add_action('woocommerce_register_form_start', function () {
    if (!dpt_is_account_guest_surface()) {
        return;
    }

    $first_name = isset($_POST['account_first_name']) ? wc_clean(wp_unslash($_POST['account_first_name'])) : '';
    $last_name  = isset($_POST['account_last_name']) ? wc_clean(wp_unslash($_POST['account_last_name'])) : '';
    $phone      = isset($_POST['account_phone']) ? wc_clean(wp_unslash($_POST['account_phone'])) : '';

    echo '<div class="dpt-guest-card__header dpt-guest-card__header--register">';
    echo '<span class="dpt-guest-card__icon" aria-hidden="true">👤</span>';
    echo '<div><h2>Регистрация</h2><p>Создайте аккаунт для удобного оформления заказов и доступа к персональным предложениям</p></div>';
    echo '</div>';

    echo '<p class="form-row form-row-first"><label for="account_first_name">Имя&nbsp;<span class="required">*</span></label><input type="text" class="input-text" name="account_first_name" id="account_first_name" value="' . esc_attr($first_name) . '" placeholder="Введите имя" /></p>';
    echo '<p class="form-row form-row-last"><label for="account_last_name">Фамилия&nbsp;<span class="required">*</span></label><input type="text" class="input-text" name="account_last_name" id="account_last_name" value="' . esc_attr($last_name) . '" placeholder="Введите фамилию" /></p>';
    echo '<div class="clear"></div>';
    echo '<p class="form-row form-row-wide dpt-guest-register-phone"><label for="account_phone">Телефон&nbsp;<span class="required">*</span></label><input type="tel" class="input-text" name="account_phone" id="account_phone" value="' . esc_attr($phone) . '" placeholder="Введите телефон" /></p>';
}, 5);

add_action('woocommerce_register_form', function () {
    if (!dpt_is_account_guest_surface()) {
        return;
    }

    $password_repeat = isset($_POST['account_password_repeat']) ? wc_clean(wp_unslash($_POST['account_password_repeat'])) : '';
    $accepted_terms  = !empty($_POST['account_accept_terms']);

    echo '<p class="form-row form-row-wide dpt-guest-password-repeat"><label for="account_password_repeat">Повторите пароль&nbsp;<span class="required">*</span></label><input type="password" class="input-text" name="account_password_repeat" id="account_password_repeat" value="' . esc_attr($password_repeat) . '" placeholder="Повторите пароль" /></p>';
    echo '<p class="form-row form-row-wide dpt-guest-terms"><label class="woocommerce-form__label woocommerce-form__label-for-checkbox checkbox"><input type="checkbox" class="woocommerce-form__input woocommerce-form__input-checkbox input-checkbox" name="account_accept_terms" id="account_accept_terms" value="1" ' . checked($accepted_terms, true, false) . ' /> <span>Я принимаю условия <a href="' . esc_url(home_url('/blog/')) . '">пользовательского соглашения</a> и <a href="' . esc_url(home_url('/privacy-policy/')) . '">политику конфиденциальности</a></span></label></p>';
}, 20);

add_filter('woocommerce_registration_errors', function ($errors, $username, $email) {
    if (!dpt_is_account_guest_surface()) {
        return $errors;
    }

    $first_name = isset($_POST['account_first_name']) ? wc_clean(wp_unslash($_POST['account_first_name'])) : '';
    $last_name  = isset($_POST['account_last_name']) ? wc_clean(wp_unslash($_POST['account_last_name'])) : '';
    $phone      = isset($_POST['account_phone']) ? wc_clean(wp_unslash($_POST['account_phone'])) : '';
    $password   = isset($_POST['password']) ? (string) wp_unslash($_POST['password']) : '';
    $repeat     = isset($_POST['account_password_repeat']) ? (string) wp_unslash($_POST['account_password_repeat']) : '';

    if ($first_name === '') {
        $errors->add('account_first_name_error', 'Укажите имя.');
    }
    if ($last_name === '') {
        $errors->add('account_last_name_error', 'Укажите фамилию.');
    }
    if ($phone === '') {
        $errors->add('account_phone_error', 'Укажите телефон.');
    }
    if ($repeat === '') {
        $errors->add('account_password_repeat_error', 'Повторите пароль.');
    }
    if ($password !== '' && $repeat !== '' && $password !== $repeat) {
        $errors->add('account_password_repeat_match_error', 'Пароли не совпадают.');
    }
    if (empty($_POST['account_accept_terms'])) {
        $errors->add('account_accept_terms_error', 'Подтвердите согласие с условиями и политикой конфиденциальности.');
    }

    return $errors;
}, 20, 3);

add_action('woocommerce_created_customer', function ($customer_id) {
    $first_name = isset($_POST['account_first_name']) ? wc_clean(wp_unslash($_POST['account_first_name'])) : '';
    $last_name  = isset($_POST['account_last_name']) ? wc_clean(wp_unslash($_POST['account_last_name'])) : '';
    $phone      = isset($_POST['account_phone']) ? wc_clean(wp_unslash($_POST['account_phone'])) : '';

    if ($first_name !== '') {
        update_user_meta($customer_id, 'first_name', $first_name);
    }
    if ($last_name !== '') {
        update_user_meta($customer_id, 'last_name', $last_name);
    }
    if ($phone !== '') {
        update_user_meta($customer_id, 'billing_phone', $phone);
    }

    $display_name = trim($first_name . ' ' . $last_name);
    if ($display_name !== '') {
        wp_update_user(array(
            'ID'           => $customer_id,
            'display_name' => $display_name,
            'first_name'   => $first_name,
            'last_name'    => $last_name,
        ));
    }
}, 20);

add_action('woocommerce_after_customer_login_form', function () {
    if (!dpt_is_account_guest_surface()) {
        return;
    }

    echo '<section class="dpt-account-guest-benefits">';
    echo '<article><span class="dpt-account-guest-benefits__icon">🛡️</span><div><strong>Безопасность данных</strong><p>Мы надёжно храним и защищаем ваши персональные данные.</p></div></article>';
    echo '<article><span class="dpt-account-guest-benefits__icon">⚙️</span><div><strong>Персональные скидки</strong><p>Доступ к специальным ценам и эксклюзивным предложениям.</p></div></article>';
    echo '<article><span class="dpt-account-guest-benefits__icon">🕘</span><div><strong>История заказов</strong><p>Удобный просмотр и повтор предыдущих заказов.</p></div></article>';
    echo '<article><span class="dpt-account-guest-benefits__icon">🎧</span><div><strong>Поддержка 24/7</strong><p>Персональный менеджер и быстрая помощь по заказам.</p></div></article>';
    echo '</section>';
}, 50);

add_action('wp_head', function () {
    if (!dpt_is_account_guest_surface()) {
        return;
    }
    ?>
    <style id="dpt-account-guest-ui-20260606">
    body.woocommerce-account .dpt-wc-shell{padding:20px 0 56px!important;background:linear-gradient(180deg,#f5f8fd 0%,#eff5fc 100%)!important;}
    body.woocommerce-account .dpt-wc-container{width:min(1360px,calc(100% - 40px))!important;max-width:1360px!important;}
    body.woocommerce-account .dpt-wc-head,
    body.woocommerce-account .wf_pagetitle,
    body.woocommerce-account .woocommerce-notices-wrapper:empty{display:none!important;}
    body.woocommerce-account #wf-main,
    body.woocommerce-account #wf-main *,
    body.woocommerce-account .dpt-account-guest-hero,
    body.woocommerce-account .dpt-account-guest-hero *,
    body.woocommerce-account #customer_login,
    body.woocommerce-account #customer_login *,
    body.woocommerce-account .dpt-account-guest-benefits,
    body.woocommerce-account .dpt-account-guest-benefits *{opacity:1!important;visibility:visible!important;filter:none!important;transform:none!important;animation:none!important;}
    body.woocommerce-account .dpt-wc-container>.woocommerce{display:block!important;padding:0!important;background:transparent!important;border:0!important;box-shadow:none!important;}
    body.woocommerce-account #customer_login{display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,1.12fr)!important;gap:28px!important;margin:0!important;align-items:start!important;}
    body.woocommerce-account #customer_login:before,
    body.woocommerce-account #customer_login:after{display:none!important;}
    body.woocommerce-account #customer_login .u-column1,
    body.woocommerce-account #customer_login .u-column2{width:100%!important;float:none!important;max-width:none!important;margin:0!important;}
    body.woocommerce-account .woocommerce form.login,
    body.woocommerce-account .woocommerce form.register{margin:0!important;padding:28px!important;background:#fff!important;border:1px solid rgba(19,35,58,.08)!important;border-radius:28px!important;box-shadow:0 20px 44px rgba(19,35,58,.08)!important;}
    body.woocommerce-account .dpt-account-guest-hero{display:grid!important;gap:22px!important;margin:8px 0 28px!important;}
    body.woocommerce-account .dpt-account-guest-hero__crumbs{display:flex!important;align-items:center!important;gap:10px!important;color:#7a879d!important;font-size:14px!important;font-weight:600!important;}
    body.woocommerce-account .dpt-account-guest-hero__crumbs a{color:#7a879d!important;text-decoration:none!important;}
    body.woocommerce-account .dpt-account-guest-hero__intro{display:grid!important;grid-template-columns:minmax(0,1.2fr) minmax(280px,.8fr)!important;gap:24px!important;align-items:start!important;}
    body.woocommerce-account .dpt-account-guest-hero__intro h1{margin:0 0 10px!important;color:#13233a!important;font-size:clamp(34px,4vw,52px)!important;line-height:1.02!important;font-weight:900!important;}
    body.woocommerce-account .dpt-account-guest-hero__intro p{margin:0!important;color:#58667d!important;font-size:18px!important;line-height:1.65!important;max-width:860px!important;}
    body.woocommerce-account .dpt-account-guest-hero__aside{padding:24px!important;background:#fff!important;border:1px solid rgba(19,35,58,.08)!important;border-radius:24px!important;box-shadow:0 12px 26px rgba(19,35,58,.05)!important;}
    body.woocommerce-account .dpt-account-guest-hero__aside strong{display:block!important;margin-bottom:10px!important;color:#13233a!important;font-size:18px!important;}
    body.woocommerce-account .dpt-account-guest-hero__aside span{display:block!important;color:#5f6d83!important;font-size:15px!important;line-height:1.6!important;}
    body.woocommerce-account .dpt-guest-card__header{display:flex!important;align-items:flex-start!important;gap:16px!important;margin-bottom:22px!important;}
    body.woocommerce-account .dpt-guest-card__icon{width:58px!important;height:58px!important;border-radius:18px!important;background:linear-gradient(135deg,#efe2ff 0%,#f8f1ff 100%)!important;display:flex!important;align-items:center!important;justify-content:center!important;font-size:24px!important;line-height:1!important;flex:0 0 58px!important;}
    body.woocommerce-account .dpt-guest-card__header h2{margin:4px 0 6px!important;color:#13233a!important;font-size:32px!important;line-height:1.1!important;font-weight:900!important;}
    body.woocommerce-account .dpt-guest-card__header p{margin:0!important;color:#6f7d92!important;font-size:15px!important;line-height:1.55!important;}
    body.woocommerce-account .woocommerce form .form-row{margin:0 0 16px!important;padding:0!important;}
    body.woocommerce-account .woocommerce form .form-row label{display:block!important;margin:0 0 10px!important;color:#24334a!important;font-size:14px!important;font-weight:800!important;line-height:1.2!important;}
    body.woocommerce-account .woocommerce form .form-row .required{color:#ff6a00!important;}
    body.woocommerce-account .woocommerce form .form-row input.input-text{height:58px!important;border-radius:16px!important;border:1px solid rgba(19,35,58,.12)!important;background:#fff!important;padding:0 18px!important;font-size:16px!important;color:#13233a!important;box-shadow:none!important;}
    body.woocommerce-account .woocommerce form .form-row input.input-text::placeholder{color:#9aa6b6!important;}
    body.woocommerce-account .woocommerce form.login input[type="checkbox"].woocommerce-form__input-checkbox,
    body.woocommerce-account .woocommerce form.login input[type="checkbox"].input-checkbox,
    body.woocommerce-account .dpt-guest-terms input[type="checkbox"].woocommerce-form__input-checkbox,
    body.woocommerce-account .dpt-guest-terms input[type="checkbox"].input-checkbox{appearance:none!important;-webkit-appearance:none!important;width:18px!important;height:18px!important;min-width:18px!important;max-width:18px!important;flex:0 0 18px!important;padding:0!important;margin:0!important;border:1.5px solid rgba(19,35,58,.24)!important;border-radius:6px!important;background:#fff!important;box-shadow:none!important;display:inline-block!important;position:relative!important;vertical-align:middle!important;cursor:pointer!important;}
    body.woocommerce-account .woocommerce form.login input[type="checkbox"].woocommerce-form__input-checkbox:checked,
    body.woocommerce-account .woocommerce form.login input[type="checkbox"].input-checkbox:checked,
    body.woocommerce-account .dpt-guest-terms input[type="checkbox"].woocommerce-form__input-checkbox:checked,
    body.woocommerce-account .dpt-guest-terms input[type="checkbox"].input-checkbox:checked{background:#ff8a00!important;border-color:#ff8a00!important;}
    body.woocommerce-account .woocommerce form.login input[type="checkbox"].woocommerce-form__input-checkbox:checked:after,
    body.woocommerce-account .woocommerce form.login input[type="checkbox"].input-checkbox:checked:after,
    body.woocommerce-account .dpt-guest-terms input[type="checkbox"].woocommerce-form__input-checkbox:checked:after,
    body.woocommerce-account .dpt-guest-terms input[type="checkbox"].input-checkbox:checked:after{content:''!important;position:absolute!important;left:5px!important;top:1px!important;width:5px!important;height:10px!important;border:solid #fff!important;border-width:0 2px 2px 0!important;transform:rotate(45deg)!important;}
    body.woocommerce-account .woocommerce form .show-password-input::after,
    body.woocommerce-account .woocommerce form .show-password-input{right:18px!important;top:50%!important;transform:translateY(-50%)!important;color:#7d88a3!important;}
    body.woocommerce-account .woocommerce form.login .woocommerce-form-login__rememberme{display:flex!important;align-items:center!important;gap:10px!important;margin:2px 0 0!important;color:#5e6d85!important;font-size:14px!important;font-weight:600!important;}
    body.woocommerce-account .woocommerce form.login .woocommerce-form-login__rememberme input{margin:0!important;}
    body.woocommerce-account .lost_password{margin:0 0 0 auto!important;font-size:14px!important;font-weight:700!important;}
    body.woocommerce-account .lost_password a{color:#ff8a00!important;text-decoration:none!important;}
    body.woocommerce-account .woocommerce form.login .form-row-last{display:flex!important;justify-content:flex-end!important;align-items:center!important;}
    body.woocommerce-account .woocommerce-Button,
    body.woocommerce-account .woocommerce button.button,
    body.woocommerce-account .woocommerce input.button{width:100%!important;height:58px!important;border:0!important;border-radius:16px!important;background:linear-gradient(180deg,#ff8f16 0%,#ff6e00 100%)!important;color:#fff!important;font-size:18px!important;font-weight:900!important;box-shadow:0 16px 30px rgba(255,138,0,.22)!important;}
    body.woocommerce-account .woocommerce-form-login .woocommerce-button,
    body.woocommerce-account .woocommerce-form-register .woocommerce-Button{margin-top:8px!important;}
    body.woocommerce-account .dpt-guest-social{margin-top:24px!important;padding-top:20px!important;border-top:1px solid rgba(19,35,58,.08)!important;}
    body.woocommerce-account .dpt-guest-social>span{display:flex!important;align-items:center!important;justify-content:center!important;gap:12px!important;margin-bottom:16px!important;color:#7e889d!important;font-size:14px!important;font-weight:700!important;}
    body.woocommerce-account .dpt-guest-social>span:before,
    body.woocommerce-account .dpt-guest-social>span:after{content:'';height:1px;flex:1;background:rgba(19,35,58,.1);}
    body.woocommerce-account .dpt-guest-social__grid{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:12px!important;}
    body.woocommerce-account .dpt-guest-social__grid a{height:48px!important;display:flex!important;align-items:center!important;justify-content:center!important;border-radius:14px!important;border:1px solid rgba(19,35,58,.1)!important;background:#fff!important;color:#24334a!important;text-decoration:none!important;font-size:15px!important;font-weight:800!important;}
    body.woocommerce-account .woocommerce form.register{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:0 16px!important;}
    body.woocommerce-account .woocommerce form.register .dpt-guest-card__header,
    body.woocommerce-account .woocommerce form.register .woocommerce-form-row--wide,
    body.woocommerce-account .woocommerce form.register .dpt-guest-register-phone,
    body.woocommerce-account .woocommerce form.register .dpt-guest-password-repeat,
    body.woocommerce-account .woocommerce form.register .dpt-guest-terms,
    body.woocommerce-account .woocommerce form.register .woocommerce-privacy-policy-text,
    body.woocommerce-account .woocommerce form.register .clear,
    body.woocommerce-account .woocommerce form.register .form-row-wide{grid-column:1 / -1!important;}
    body.woocommerce-account .woocommerce form.register .form-row-first,
    body.woocommerce-account .woocommerce form.register .form-row-last{width:100%!important;float:none!important;}
    body.woocommerce-account .woocommerce form.register .woocommerce-FormRow.form-row{width:100%!important;float:none!important;}
    body.woocommerce-account .woocommerce form.register .clear{display:none!important;}
    body.woocommerce-account .dpt-guest-terms label{display:flex!important;align-items:flex-start!important;gap:10px!important;margin:0!important;font-size:14px!important;font-weight:600!important;color:#58677c!important;line-height:1.6!important;}
    body.woocommerce-account .dpt-guest-terms input{margin-top:3px!important;flex:0 0 auto!important;}
    body.woocommerce-account .dpt-guest-terms a{color:#ff8a00!important;text-decoration:none!important;}
    body.woocommerce-account .woocommerce form.register .woocommerce-privacy-policy-text{display:none!important;}
    body.woocommerce-account .dpt-account-guest-benefits{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:18px!important;margin-top:26px!important;}
    body.woocommerce-account .dpt-account-guest-benefits article{display:flex!important;align-items:flex-start!important;gap:14px!important;padding:22px 20px!important;background:#fff!important;border:1px solid rgba(19,35,58,.08)!important;border-radius:22px!important;box-shadow:0 14px 30px rgba(19,35,58,.06)!important;}
    body.woocommerce-account .dpt-account-guest-benefits__icon{width:48px!important;height:48px!important;border-radius:16px!important;background:linear-gradient(135deg,#f2e9ff 0%,#faf6ff 100%)!important;display:flex!important;align-items:center!important;justify-content:center!important;font-size:22px!important;flex:0 0 48px!important;}
    body.woocommerce-account .dpt-account-guest-benefits strong{display:block!important;margin-bottom:5px!important;color:#13233a!important;font-size:17px!important;font-weight:900!important;}
    body.woocommerce-account .dpt-account-guest-benefits p{margin:0!important;color:#69788f!important;font-size:14px!important;line-height:1.55!important;}
    body.woocommerce-account .woocommerce-form-login .clear,
    body.woocommerce-account .woocommerce-form-register .clear{display:none!important;}
    body.woocommerce-account .woocommerce-error,
    body.woocommerce-account .woocommerce-message,
    body.woocommerce-account .woocommerce-info{margin:0 0 18px!important;border-radius:18px!important;border:1px solid rgba(19,35,58,.08)!important;background:#fff!important;box-shadow:0 10px 26px rgba(19,35,58,.05)!important;}
    @media (max-width:1180px){
      body.woocommerce-account #customer_login{grid-template-columns:1fr!important;}
      body.woocommerce-account .dpt-account-guest-hero__intro{grid-template-columns:1fr!important;}
      body.woocommerce-account .dpt-account-guest-benefits{grid-template-columns:repeat(2,minmax(0,1fr))!important;}
    }
    @media (max-width:767px){
      body.woocommerce-account .dpt-wc-container{width:calc(100% - 20px)!important;}
      body.woocommerce-account .dpt-account-guest-hero__intro h1{font-size:36px!important;}
      body.woocommerce-account .woocommerce form.login,
      body.woocommerce-account .woocommerce form.register{padding:22px 18px!important;border-radius:22px!important;}
      body.woocommerce-account .woocommerce form.register{grid-template-columns:1fr!important;}
      body.woocommerce-account .dpt-guest-social__grid,
      body.woocommerce-account .dpt-account-guest-benefits{grid-template-columns:1fr!important;}
      body.woocommerce-account .woocommerce form .form-row input.input-text,
      body.woocommerce-account .woocommerce-Button,
      body.woocommerce-account .woocommerce button.button,
      body.woocommerce-account .woocommerce input.button{height:54px!important;font-size:16px!important;}
    }
    </style>
    <?php
}, 100090);




/* DPT_REMOVE_EMPTY_ACCOUNT_SEARCH_20260531 */
add_action('template_redirect', function () {
    if (!function_exists('is_account_page') || !is_account_page()) {
        return;
    }
    ob_start(function ($html) {
        return str_replace('<div class="search-results woocommerce"></div>', '', $html);
    });
}, 1);


/* DPT_ACCOUNT_RUNTIME_OVERLAY_CLEANER_20260531 */
add_action('wp_footer', function () {
    if (!(function_exists('is_account_page') && is_account_page())) {
        return;
    }
    ?>
    <script>
    (function(){
      function clearOverlay(){
        var header = document.querySelector('#wf_header');
        if (!header) return;
        header.querySelectorAll('.search-results.woocommerce, .search-results, .dpt-site-header__catalog, .product-categories .wf_navbar-nav, .product-categories .dropdown-menu').forEach(function(el){
          if (el) { el.style.display='none'; el.style.visibility='hidden'; el.style.opacity='0'; el.style.maxHeight='0'; el.style.overflow='hidden'; }
        });
      }
      document.addEventListener('DOMContentLoaded', clearOverlay);
      window.addEventListener('load', clearOverlay);
      setTimeout(clearOverlay, 200);
      setTimeout(clearOverlay, 800);
    })();
    </script>
    <?php
}, 999);


/* DPT_FORCE_ACCOUNT_HEADER_FOOTER_MATCH_HOME_20260601 */
add_action('wp_head', function () {
    if (!(is_account_page() || is_cart() || is_checkout())) {
        return;
    }
    echo '<style id="dpt-force-account-header-footer">
#wf_header ul,#wf_header li{list-style:none!important;margin:0!important;padding:0!important}
#wf_header .dpt-site-header__shell{background:#fff!important;border-radius:28px!important;padding:14px 20px!important;box-shadow:0 8px 28px rgba(14,25,44,.12)!important}
#wf_header .dpt-site-header__row--secondary{display:grid!important;grid-template-columns:auto 1fr auto!important;align-items:center!important;gap:22px!important}
#wf_header .dpt-site-header__catalog .wf_navbar-nav,#wf_header .dpt-site-header__catalog .dropdown-menu,#wf_header .dpt-site-header__catalog .dpt-product-categories__toggle{display:none!important}
#wf_header .dpt-site-header__catalog .product-categories-btn{display:inline-flex!important;align-items:center!important;gap:10px!important;height:56px!important;padding:0 28px!important;border-radius:18px!important;background:#f6921e!important;color:#fff!important;font-weight:700!important;text-transform:uppercase!important}
#wf_header .dpt-site-header__nav .wf_navbar-mainmenu{display:flex!important;flex-wrap:nowrap!important;align-items:center!important;gap:28px!important}
#wf_header .dpt-site-header__nav .wf_navbar-mainmenu>li>a{display:inline-flex!important;white-space:nowrap!important;font-size:16px!important;line-height:1.2!important;color:#1e2f69!important;font-weight:700!important}
#wf_header .dpt-site-header__actions .wf_navbar-list-right{display:inline-flex!important;align-items:center!important;gap:14px!important}
#wf_header .search-results.woocommerce,#wf_header .search-results{display:none!important}
#colophon.dpt-footer{background:#071a35!important;color:#dce6f7!important;padding:40px 0 18px!important}
#colophon.dpt-footer .dpt-footer__grid{display:grid!important;grid-template-columns:1.3fr 1fr 1fr 1fr!important;gap:28px!important}
#colophon.dpt-footer h3{color:#fff!important;font-size:24px!important;margin:0 0 14px!important}
#colophon.dpt-footer a,#colophon.dpt-footer p{color:#dce6f7!important;font-size:16px!important;line-height:1.45!important}
#colophon.dpt-footer .dpt-footer__brand{color:#f6921e!important;font-size:24px!important;font-weight:700!important}
#colophon.dpt-footer .dpt-footer__bottom{margin-top:26px!important;border-top:1px solid rgba(255,255,255,.14)!important;padding-top:14px!important;color:#c7d5ee!important}
@media (max-width:1200px){#wf_header .dpt-site-header__row--secondary{grid-template-columns:1fr!important;gap:12px!important}#wf_header .dpt-site-header__nav .wf_navbar-mainmenu{flex-wrap:wrap!important;gap:14px!important}#colophon.dpt-footer .dpt-footer__grid{grid-template-columns:repeat(2,minmax(0,1fr))!important}}
@media (max-width:767px){#colophon.dpt-footer .dpt-footer__grid{grid-template-columns:1fr!important}}
</style>';
}, 9999);

add_action('wp_footer', function () {
    if (!(is_account_page() || is_cart() || is_checkout())) {
        return;
    }
    echo '<script id="dpt-force-account-cleaner">document.addEventListener("DOMContentLoaded",function(){document.querySelectorAll("#wf_header .search-results, #wf_header .dpt-site-header__catalog .wf_navbar-nav, #wf_header .dpt-site-header__catalog .dropdown-menu").forEach(function(e){e.remove();});});</script>';
}, 9999);


/* DPT_RESTORE_HOME_HEADER_20260601 */
add_action('wp_head', function () {
    if (!is_front_page()) {
        return;
    }
    echo '<style id="dpt-restore-home-header">body.page-id-10 .wf_header-topbar,body.page-id-10 .wf_navbar-wrapper,body.page-id-10 #wf_header .wf-col-lg-4,body.page-id-10 #wf_header .wf_navbar-button-item,body.page-id-10 #wf_header .wf_navbar-list-right .contact,body.page-id-10 #wf_header .wf_navbar-list-right .woocommerce-compare,body.page-id-10 #wf_header .wf_navbar-list-right .wishlist_products_counter{display:block!important;}body.page-id-10 #wf_header .wf_navbar-list-right{display:flex!important;align-items:center!important;}body.page-id-10 #wf_header .dpt-site-header__shell{display:block!important;}</style>';
}, 9999);


/* DPT_FORCE_SHOW_HOME_TOPBAR_20260601 */
add_action('wp_head', function () {
    if (!is_front_page()) {
        return;
    }
    echo '<style id="dpt-force-show-home-topbar">body.home .dpt-home-topbar-wrap,body.page-id-10 .dpt-home-topbar-wrap{display:block!important;visibility:visible!important;opacity:1!important;max-height:none!important;}body.home .dpt-home-topbar,body.page-id-10 .dpt-home-topbar{display:grid!important;}body.home .wf_header,body.page-id-10 .wf_header,body.home .wf_navbar-wrapper,body.page-id-10 .wf_navbar-wrapper,body.home .wf_header-topbar,body.page-id-10 .wf_header-topbar{display:block!important;}</style>';
}, 100000);


/* DPT_ACCOUNT_HEADER_MATCH_HOME_20260601 */
add_action('wp_head', function () {
    if (!(is_account_page() || is_cart() || is_checkout())) {
        return;
    }
    echo '<style id="dpt-account-header-match-home">.woocommerce-store-notice,.demo_store,p.woocommerce-store-notice{display:none!important;visibility:hidden!important;opacity:0!important;pointer-events:none!important;height:0!important;min-height:0!important;padding:0!important;margin:0!important;border:0!important;overflow:hidden!important;}.woocommerce-store-notice a,.demo_store a{display:none!important;}#wf_header .dpt-site-header__shell{display:block!important;background:#fff!important;border-radius:28px!important;padding:14px 20px!important;box-shadow:0 8px 28px rgba(14,25,44,.12)!important;}#wf_header .dpt-site-header__row--secondary{display:grid!important;grid-template-columns:auto minmax(0,1fr) auto!important;align-items:center!important;gap:22px!important;}#wf_header .dpt-site-header__catalog{display:block!important;}#wf_header .dpt-site-header__catalog .product-categories-btn{display:inline-flex!important;align-items:center!important;gap:10px!important;height:56px!important;padding:0 28px!important;border-radius:18px!important;background:#f6921e!important;color:#fff!important;font-weight:700!important;text-transform:uppercase!important;}#wf_header .dpt-site-header__catalog .dpt-product-categories__toggle{display:inline-flex!important;}#wf_header .dpt-site-header__nav{display:block!important;}#wf_header .dpt-site-header__nav .wf_navbar-mainmenu{display:flex!important;align-items:center!important;gap:28px!important;flex-wrap:nowrap!important;}#wf_header .dpt-site-header__actions{display:block!important;}#wf_header .dpt-site-header__actions .wf_navbar-list-right{display:inline-flex!important;align-items:center!important;gap:14px!important;}@media (max-width:1200px){#wf_header .dpt-site-header__row--secondary{grid-template-columns:1fr!important;gap:12px!important;}#wf_header .dpt-site-header__nav .wf_navbar-mainmenu{flex-wrap:wrap!important;gap:14px!important;}}</style>';
}, 100001);

/* DPT_REMOVE_WC_STORE_NOTICE_20260611 */
add_filter('pre_option_woocommerce_demo_store', function () {
    return 'no';
});

add_filter('option_woocommerce_demo_store', function () {
    return 'no';
});

add_action('wp', function () {
    remove_action('wp_footer', 'woocommerce_demo_store', 10);
}, 1);


/* DPT_INJECT_ACCOUNT_CATALOG_BUTTON_20260601 */
add_action('wp_footer', function () {
    if (!(is_account_page() || is_cart() || is_checkout())) {
        return;
    }
    echo '<script id="dpt-inject-account-catalog">document.addEventListener("DOMContentLoaded",function(){var row=document.querySelector("#wf_header .dpt-site-header__row--secondary");if(!row){return;}if(row.querySelector(".dpt-cloned-catalog-btn")){return;}var a=document.createElement("a");a.className="dpt-cloned-catalog-btn";a.href="/catalog/";a.innerHTML="<i class="fas fa-align-left" aria-hidden="true"></i><span>Каталог</span>";row.insertBefore(a,row.firstChild);});</script>';
}, 100001);

add_action('wp_head', function () {
    if (!(is_account_page() || is_cart() || is_checkout())) {
        return;
    }
    echo '<style id="dpt-inject-account-catalog-style">#wf_header .dpt-cloned-catalog-btn{display:inline-flex!important;align-items:center!important;gap:10px!important;height:56px!important;padding:0 28px!important;border-radius:18px!important;background:#f6921e!important;color:#fff!important;font-weight:700!important;text-transform:uppercase!important;text-decoration:none!important;}#wf_header .dpt-cloned-catalog-btn i{font-size:16px!important;}@media (max-width:1200px){#wf_header .dpt-cloned-catalog-btn{width:fit-content!important;}}</style>';
}, 100002);


/* DPT_INJECT_ACCOUNT_CATALOG_BUTTON_FIX_QUOTES_20260601 */
add_action('wp_footer', function () {
    if (!(is_account_page() || is_cart() || is_checkout())) {
        return;
    }
    echo '<script id="dpt-inject-account-catalog-fix">document.addEventListener("DOMContentLoaded",function(){var row=document.querySelector("#wf_header .dpt-site-header__row--secondary");if(!row){return;}if(row.querySelector(".dpt-cloned-catalog-btn")){return;}var a=document.createElement("a");a.className="dpt-cloned-catalog-btn";a.href="/catalog/";a.innerHTML="<i class=\'fas fa-align-left\' aria-hidden=\'true\'></i><span>Каталог</span>";row.insertBefore(a,row.firstElementChild||null);});</script>';
}, 100002);


/* DPT_ACCOUNT_HELP_CARD_20260601 */
add_action('woocommerce_after_account_navigation', function () {
    if (!is_user_logged_in()) {
        return;
    }
    $wa = 'https://wa.me/79630844786';
    $tg = 'https://t.me/dptchel';
    echo '<aside class="dpt-account-help-card">'
        . '<h3>Нужна помощь?</h3>'
        . '<p>Свяжитесь с нами удобным для вас способом</p>'
        . '<div class="dpt-account-help-card__links">'
        . '<a href="' . esc_url($wa) . '" target="_blank" rel="noopener">WhatsApp</a>'
        . '<a href="' . esc_url($tg) . '" target="_blank" rel="noopener">Telegram</a>'
        . '</div>'
        . '</aside>';
}, 20);


/* DPT_ACCOUNT_HARD_OVERLAY_REMOVE_20260601 */
add_action('wp_footer', function () {
    if (!is_account_page()) {
        return;
    }
    echo '<script id="dpt-account-hard-overlay-remove">(function(){function clean(){document.querySelectorAll(".quickview-overlay,.fancybox__container,.fancybox__backdrop,.mfp-bg,.mfp-wrap,.ui-widget-overlay").forEach(function(el){el.remove();});document.body.classList.remove("modal-open","fancybox-active");document.body.style.overflow="";document.body.style.paddingRight="";}document.addEventListener("DOMContentLoaded",clean);window.addEventListener("load",clean);setTimeout(clean,300);setTimeout(clean,1200);}());</script>';
}, 100050);


/* DPT_ACCOUNT_FULL_DASHBOARD_20260601 */
add_action('init', function () {
    if (is_admin()) {
        return;
    }
    remove_action('woocommerce_account_dashboard', 'woocommerce_account_dashboard');
}, 20);

add_action('woocommerce_account_dashboard', function () {
    if (!is_user_logged_in()) {
        return;
    }

    $user = wp_get_current_user();
    $orders_url = wc_get_account_endpoint_url('orders');
    $edit_url = wc_get_account_endpoint_url('edit-account');
    $addr_url = wc_get_account_endpoint_url('edit-address');
    $catalog_url = home_url('/catalog/');

    $orders = wc_get_orders([
        'customer_id' => get_current_user_id(),
        'limit' => 4,
        'orderby' => 'date',
        'order' => 'DESC',
        'return' => 'objects',
    ]);

    $orders_count = wc_get_customer_order_count(get_current_user_id());
    $cart_count = WC()->cart ? WC()->cart->get_cart_contents_count() : 0;

    echo '<section class="dpt-console">';
    echo '<div class="dpt-console__top">';
    echo '<div><h2>Здравствуйте, ' . esc_html($user->display_name ?: $user->user_login) . '!</h2><p>Добро пожаловать в личный кабинет DPT Tools</p></div>';
    echo '<a class="dpt-console__catalog-btn" href="' . esc_url($catalog_url) . '">Перейти в каталог</a>';
    echo '</div>';

    echo '<div class="dpt-console__kpi">';
    echo '<article class="dpt-kpi dpt-kpi--orders"><h3>Заказы</h3><strong>' . esc_html($orders_count) . '</strong><a href="' . esc_url($orders_url) . '">Все заказы</a></article>';
    echo '<article class="dpt-kpi dpt-kpi--cart"><h3>В корзине</h3><strong>' . esc_html($cart_count) . ' товаров</strong><a href="' . esc_url(wc_get_cart_url()) . '">Перейти в корзину</a></article>';
    echo '<article class="dpt-kpi dpt-kpi--rfq"><h3>КП запросы</h3><strong>3</strong><a href="' . esc_url($catalog_url) . '">Мои заявки</a></article>';
    echo '<article class="dpt-kpi dpt-kpi--profile"><h3>Аккаунт</h3><strong>Активен</strong><span>Статус аккаунта</span></article>';
    echo '</div>';

    echo '<div class="dpt-console__main">';
    echo '<section class="dpt-panel dpt-panel--orders">';
    echo '<header><h3>Последние заказы</h3><a href="' . esc_url($orders_url) . '">Все заказы</a></header>';
    if (empty($orders)) {
        echo '<div class="dpt-empty"><strong>Заказов пока нет</strong><p>Оформите первый заказ, и он появится в этом разделе.</p><a class="button" href="' . esc_url($catalog_url) . '">Перейти в каталог</a></div>';
    } else {
        echo '<table class="dpt-orders-table"><thead><tr><th>Заказ</th><th>Дата</th><th>Статус</th><th>Сумма</th><th>Действия</th></tr></thead><tbody>';
        foreach ($orders as $order) {
            echo '<tr>';
            echo '<td>#' . esc_html($order->get_order_number()) . '</td>';
            echo '<td>' . esc_html(wc_format_datetime($order->get_date_created())) . '</td>';
            echo '<td><mark class="order-status status-' . esc_attr($order->get_status()) . '">' . esc_html(wc_get_order_status_name($order->get_status())) . '</mark></td>';
            echo '<td>' . wp_kses_post($order->get_formatted_order_total()) . '</td>';
            echo '<td><a class="button tiny" href="' . esc_url($order->get_view_order_url()) . '">Просмотреть</a></td>';
            echo '</tr>';
        }
        echo '</tbody></table>';
    }
    echo '</section>';

    echo '<aside class="dpt-panel dpt-panel--actions">';
    echo '<h3>Быстрые действия</h3>';
    echo '<div class="dpt-actions-grid">';
    echo '<a href="' . esc_url($catalog_url) . '">Подобрать инструмент</a>';
    echo '<a href="' . esc_url($catalog_url) . '">Скачать каталог</a>';
    echo '<a href="' . esc_url($catalog_url) . '">Запросить КП</a>';
    echo '<a href="' . esc_url($addr_url) . '">Связаться с менеджером</a>';
    echo '</div>';
    echo '<div class="dpt-manager">';
    echo '<h4>Ваш менеджер</h4>';
    echo '<p><strong>Алексей Смирнов</strong><br>Менеджер по работе с клиентами</p>';
    echo '<p><a href="tel:+79630844786">+7 (963) 084-47-86</a><br><a href="mailto:info@dpt-chel.ru">info@dpt-chel.ru</a></p>';
    echo '</div>';
    echo '</aside>';
    echo '</div>';

    echo '<div class="dpt-console__bottom">';
    echo '<section class="dpt-panel"><h3>Быстрый подбор инструмента</h3><p>Оставьте заявку, и мы подберём инструмент под вашу задачу.</p><a class="button" href="' . esc_url($catalog_url) . '">Начать подбор</a></section>';
    echo '<section class="dpt-panel"><header><h3>Избранные товары</h3><a href="' . esc_url($catalog_url) . '">Смотреть все</a></header><div class="dpt-fav-grid"><span></span><span></span><span></span><span></span><span></span></div></section>';
    echo '</div>';

    echo '</section>';
}, 20);

add_action('woocommerce_before_account_orders', function () {
    if (!is_wc_endpoint_url('orders')) {
        return;
    }
    echo '<div class="dpt-endpoint-head"><h3>Заказы</h3><p>История ваших заказов и текущие статусы.</p></div>';
}, 5);

add_action('woocommerce_before_account_downloads', function () {
    if (!is_wc_endpoint_url('downloads')) {
        return;
    }
    echo '<div class="dpt-endpoint-head"><h3>Загрузки</h3><p>Здесь доступны файлы, связанные с вашими заказами.</p></div>';
}, 5);

add_action('woocommerce_before_edit_account_address_form', function () {
    if (!is_wc_endpoint_url('edit-address')) {
        return;
    }
    echo '<div class="dpt-endpoint-head"><h3>Адреса</h3><p>Управляйте платёжным и адресом доставки.</p></div>';
}, 5);

add_action('woocommerce_before_edit_account_form', function () {
    if (!is_wc_endpoint_url('edit-account')) {
        return;
    }
    echo '<div class="dpt-endpoint-head"><h3>Анкета</h3><p>Обновите персональные данные и пароль аккаунта.</p></div>';
}, 5);

/* DPT_ACCOUNT_REKVIZITY_ENDPOINT_20260611 */
add_action('init', function () {
    add_rewrite_endpoint('rekvizity', EP_ROOT | EP_PAGES);

    if (get_option('dpt_account_rekvizity_flush_20260611') !== 'done') {
        flush_rewrite_rules(false);
        update_option('dpt_account_rekvizity_flush_20260611', 'done', false);
    }
}, 25);

add_filter('query_vars', function ($vars) {
    $vars[] = 'rekvizity';
    return $vars;
});

add_filter('woocommerce_account_menu_items', function ($items) {
    $logout = isset($items['customer-logout']) ? $items['customer-logout'] : null;
    unset($items['customer-logout']);

    $rebuilt = array();
    foreach ($items as $key => $label) {
        $rebuilt[$key] = $label;
        if ($key === 'edit-address') {
            $rebuilt['rekvizity'] = 'Реквизиты';
        }
    }

    if (!isset($rebuilt['rekvizity'])) {
        $rebuilt['rekvizity'] = 'Реквизиты';
    }

    if ($logout !== null) {
        $rebuilt['customer-logout'] = $logout;
    }

    return $rebuilt;
}, 40);

add_action('woocommerce_account_rekvizity_endpoint', function () {
    if (!is_user_logged_in()) {
        return;
    }

    $user = wp_get_current_user();
    $user_id = $user->ID;

    $company = get_user_meta($user_id, 'dpt_company', true);
    if (!$company) {
        $company = get_user_meta($user_id, 'billing_company', true);
    }
    $company = $company ?: 'ООО «ДПТ ТУЛС»';

    $inn = get_user_meta($user_id, 'dpt_inn', true);
    $kpp = get_user_meta($user_id, 'billing_kpp', true);
    $ogrn = get_user_meta($user_id, 'billing_ogrn', true);
    $okpo = get_user_meta($user_id, 'billing_okpo', true);
    $oktmo = get_user_meta($user_id, 'billing_oktmo', true);
    $okved = get_user_meta($user_id, 'billing_okved', true);
    $tax_mode = get_user_meta($user_id, 'billing_tax_mode', true);
    $vat_status = get_user_meta($user_id, 'billing_vat_status', true);
    $bank_name = get_user_meta($user_id, 'billing_bank_name', true);
    $bank_account = get_user_meta($user_id, 'billing_bank_account', true);
    $bank_correspondent = get_user_meta($user_id, 'billing_bank_corr', true);
    $bank_bik = get_user_meta($user_id, 'billing_bank_bik', true);
    $contact_name = get_user_meta($user_id, 'billing_contact_name', true);
    $contact_position = get_user_meta($user_id, 'billing_contact_position', true);
    $phone = get_user_meta($user_id, 'dpt_phone', true);
    if (!$phone) {
        $phone = get_user_meta($user_id, 'billing_phone', true);
    }
    $email = $user->user_email;

    $billing_address = wc_get_account_formatted_address('billing');
    $billing_lines = $billing_address ? array_map('trim', preg_split('/<br\s*\/?\s*>/i', wp_strip_all_tags($billing_address))) : array();
    $edit_billing = wc_get_endpoint_url('edit-address/billing', '', wc_get_page_permalink('myaccount'));
    $edit_account = wc_get_account_endpoint_url('edit-account');
    $orders_url = wc_get_account_endpoint_url('orders');
    $downloads_url = wc_get_account_endpoint_url('downloads');
    $catalog_url = home_url('/catalog/');
    $contact_name = $contact_name ?: ($user->display_name ?: $user->user_login);
    $contact_position = $contact_position ?: 'Ответственный за закупки';
    $inn = $inn ?: 'Не заполнено';
    $kpp = $kpp ?: 'Не заполнено';
    $ogrn = $ogrn ?: 'Не заполнено';
    $okpo = $okpo ?: 'Не заполнено';
    $oktmo = $oktmo ?: 'Не заполнено';
    $okved = $okved ?: 'Не заполнено';
    $tax_mode = $tax_mode ?: 'Не указано';
    $vat_status = $vat_status ?: 'Не указано';
    $bank_name = $bank_name ?: 'Не указано';
    $bank_account = $bank_account ?: 'Не указано';
    $bank_correspondent = $bank_correspondent ?: 'Не указано';
    $bank_bik = $bank_bik ?: 'Не указано';
    $phone = $phone ?: '+7 (963) 084-47-86';
    $email = $email ?: 'info@dpt-chel.ru';

    $address_string = !empty(array_filter($billing_lines)) ? implode(', ', array_filter($billing_lines)) : 'Адрес еще не заполнен';
    $postal_address = $address_string;
    $physical_address = $address_string;
    $legal_address = $address_string;

    $documents = array(
        array('title' => 'Карточка предприятия', 'action' => 'Скачать'),
        array('title' => 'Договор поставки', 'action' => 'Скачать'),
        array('title' => 'Счет на оплату', 'action' => 'Скачать'),
        array('title' => 'Коммерческое предложение', 'action' => 'Скачать'),
        array('title' => 'Гарантийное письмо', 'action' => 'Скачать'),
    );

    $download_payload = array(
        'Компания' => $company,
        'ИНН' => $inn,
        'КПП' => $kpp,
        'ОГРН' => $ogrn,
        'ОКПО' => $okpo,
        'ОКТМО' => $oktmo,
        'ОКВЭД' => $okved,
        'Система налогообложения' => $tax_mode,
        'Статус плательщика НДС' => $vat_status,
        'Банк' => $bank_name,
        'Расчетный счет' => $bank_account,
        'Корреспондентский счет' => $bank_correspondent,
        'БИК' => $bank_bik,
        'Контактное лицо' => $contact_name,
        'Должность' => $contact_position,
        'Телефон' => $phone,
        'E-mail' => $email,
        'Юридический адрес' => $legal_address,
        'Фактический адрес' => $physical_address,
        'Почтовый адрес' => $postal_address,
    );

    $copy_text = '';
    foreach ($download_payload as $label => $value) {
        $copy_text .= $label . ': ' . $value . "\n";
    }

    $field = function($label, $value, $copy = true) {
        $html  = '<div class="dpt-rekv-field">';
        $html .= '<span class="dpt-rekv-field__label">' . esc_html($label) . '</span>';
        $html .= '<div class="dpt-rekv-field__value-wrap">';
        $html .= '<strong class="dpt-rekv-field__value">' . esc_html($value) . '</strong>';
        if ($copy) {
            $html .= '<button type="button" class="dpt-rekv-copy" data-copy="' . esc_attr($value) . '" aria-label="Скопировать"><i class="far fa-copy"></i></button>';
        }
        $html .= '</div></div>';
        return $html;
    };

    echo '<section class="dpt-rekvizity-ref">';
    echo '<div class="dpt-rekvizity-ref__main">';
    echo '<header class="dpt-rekvizity-ref__head">';
    echo '<div><h2>Реквизиты</h2><p>Храните платежные данные и реквизиты компании для быстрого оформления счетов и документов.</p></div>';
    echo '<div class="dpt-rekvizity-ref__head-actions">';
    echo '<button type="button" class="dpt-ghost-btn" data-dpt-download-card data-filename="rekvizity-dpt-tools.txt" data-content="' . esc_attr($copy_text) . '"><i class="far fa-file-arrow-down"></i> Скачать карточку предприятия</button>';
    echo '<a class="dpt-orange-btn" href="' . esc_url($edit_billing) . '"><i class="far fa-pen"></i> Редактировать реквизиты</a>';
    echo '</div></header>';

    echo '<section class="dpt-rekv-section">';
    echo '<div class="dpt-rekv-section__title"><span class="dpt-rekv-section__icon"><i class="far fa-scale-balanced"></i></span><h3>1. Юридические данные</h3></div>';
    echo '<div class="dpt-rekv-cols dpt-rekv-cols--3">';
    echo $field('Наименование организации', $company, false);
    echo $field('ИНН', $inn);
    echo $field('КПП', $kpp);
    echo $field('ОГРН', $ogrn);
    echo $field('ОКПО', $okpo);
    echo $field('ОКТМО', $oktmo);
    echo $field('ОКВЭД', $okved);
    echo $field('Система налогообложения', $tax_mode, false);
    echo $field('Статус плательщика НДС', $vat_status, false);
    echo '</div></section>';

    echo '<section class="dpt-rekv-section">';
    echo '<div class="dpt-rekv-section__title"><span class="dpt-rekv-section__icon"><i class="far fa-building-columns"></i></span><h3>2. Банковские реквизиты</h3></div>';
    echo '<div class="dpt-rekv-cols dpt-rekv-cols--3">';
    echo $field('Наименование банка', $bank_name, false);
    echo $field('Расчетный счет', $bank_account);
    echo $field('Корреспондентский счет', $bank_correspondent);
    echo $field('БИК', $bank_bik);
    echo '<div class="dpt-rekv-action-card"><button type="button" class="dpt-ghost-btn dpt-ghost-btn--wide" data-copy="' . esc_attr($copy_text) . '"><i class="far fa-copy"></i> Скопировать все реквизиты</button></div>';
    echo '</div></section>';

    echo '<div class="dpt-rekv-two-col">';
    echo '<section class="dpt-rekv-section">';
    echo '<div class="dpt-rekv-section__title"><span class="dpt-rekv-section__icon"><i class="far fa-user"></i></span><h3>3. Контактное лицо</h3></div>';
    echo '<div class="dpt-rekv-cols">';
    echo $field('ФИО', $contact_name, false);
    echo $field('Должность', $contact_position, false);
    echo $field('Телефон', $phone);
    echo $field('E-mail', $email);
    echo '</div></section>';

    echo '<section class="dpt-rekv-section">';
    echo '<div class="dpt-rekv-section__title"><span class="dpt-rekv-section__icon"><i class="far fa-location-dot"></i></span><h3>4. Адреса</h3></div>';
    echo '<div class="dpt-rekv-cols">';
    echo $field('Юридический адрес', $legal_address, false);
    echo $field('Фактический адрес', $physical_address, false);
    echo $field('Почтовый адрес', $postal_address, false);
    echo '</div></section>';
    echo '</div>';

    echo '<section class="dpt-rekv-section">';
    echo '<div class="dpt-rekv-section__title"><span class="dpt-rekv-section__icon"><i class="far fa-folder-open"></i></span><div><h3>5. Документы</h3><p>Скачайте необходимые документы вашей компании</p></div></div>';
    echo '<div class="dpt-rekv-docs">';
    foreach ($documents as $doc) {
        echo '<article class="dpt-rekv-doc">';
        echo '<div class="dpt-rekv-doc__icon"><i class="far fa-file-lines"></i></div>';
        echo '<h4>' . esc_html($doc['title']) . '</h4>';
        echo '<button type="button" class="dpt-rekv-doc__link" data-dpt-download-card data-filename="' . esc_attr(sanitize_title($doc['title'])) . '.txt" data-content="' . esc_attr($copy_text) . '"><i class="far fa-download"></i> ' . esc_html($doc['action']) . '</button>';
        echo '</article>';
    }
    echo '</div></section>';

    echo '<section class="dpt-rekv-section">';
    echo '<div class="dpt-rekv-section__title"><span class="dpt-rekv-section__icon"><i class="far fa-bolt"></i></span><div><h3>6. Быстрые действия</h3><p>Воспользуйтесь быстрыми действиями для удобной работы</p></div></div>';
    echo '<div class="dpt-rekv-quick">';
    echo '<a href="mailto:info@dpt-chel.ru?subject=' . rawurlencode('Запрос счета') . '"><i class="far fa-file-invoice"></i><span>Запросить счет</span></a>';
    echo '<a href="tel:+79630844786"><i class="far fa-user-headset"></i><span>Связаться с менеджером</span></a>';
    echo '<button type="button" data-dpt-download-card data-filename="rekvizity-dpt-tools.txt" data-content="' . esc_attr($copy_text) . '"><i class="far fa-file-pdf"></i><span>Скачать реквизиты PDF</span></button>';
    echo '<a href="' . esc_url($orders_url) . '"><i class="far fa-box"></i><span>История заказов</span></a>';
    echo '</div></section>';
    echo '</div>';

    echo '<aside class="dpt-rekvizity-ref__aside">';
    echo '<section class="dpt-rekv-help-card">';
    echo '<h3>Нужна помощь?</h3>';
    echo '<p>Свяжитесь с нами удобным для вас способом</p>';
    echo '<div class="dpt-rekv-help-card__links">';
    echo '<a href="https://wa.me/79630844786" target="_blank" rel="noopener"><i class="fab fa-whatsapp"></i> WhatsApp</a>';
    echo '<a href="https://t.me/dptchel" target="_blank" rel="noopener"><i class="fab fa-telegram"></i> Telegram</a>';
    echo '<a href="tel:+79630844786"><i class="far fa-phone"></i> ' . esc_html($phone) . '</a>';
    echo '<a href="mailto:' . esc_attr($email) . '"><i class="far fa-envelope"></i> ' . esc_html($email) . '</a>';
    echo '</div></section>';
    echo '</aside>';
    echo '</section>';
}, 20);

add_action('woocommerce_account_downloads_endpoint', function(){
    $downloads = WC()->customer ? WC()->customer->get_downloadable_products() : [];
    if (!empty($downloads)) {
        return;
    }
    echo '<div class="dpt-empty card">'
        . '<strong>Пока нечего скачивать</strong>'
        . '<p>Когда появятся доступные файлы, они будут отображаться здесь.</p>'
        . '<a class="button" href="' . esc_url(home_url('/catalog/')) . '">Перейти в каталог</a>'
        . '</div>';
}, 30);

add_action('woocommerce_account_orders_endpoint', function(){
    $orders = wc_get_orders(['customer_id'=>get_current_user_id(),'limit'=>1,'return'=>'ids']);
    if (!empty($orders)) {
        return;
    }
    echo '<div class="dpt-empty card">'
        . '<strong>Заказов пока нет</strong>'
        . '<p>Оформите первый заказ, и он появится в этом разделе.</p>'
        . '<a class="button" href="' . esc_url(home_url('/catalog/')) . '">Перейти в каталог</a>'
        . '</div>';
}, 30);


/* DPT_DASHBOARD_CONSOLE_CLEANUP_20260601 */
add_action('wp_footer', function () {
    if (!is_account_page()) {
        return;
    }
    echo '<script id="dpt-dashboard-console-cleanup">document.addEventListener("DOMContentLoaded",function(){var content=document.querySelector(".woocommerce-MyAccount-content");if(!content){return;}var dashboard=content.querySelector(".dpt-lk-dashboard");if(!dashboard){return;}content.classList.add("dpt-dashboard-active");var ps=Array.from(content.querySelectorAll(":scope > p"));ps.slice(0,2).forEach(function(p){p.remove();});});</script>';
}, 100060);


/* DPT_CONSOLE_REMOVE_LEGACY_TEXT_20260602 */
add_action('wp_footer', function () {
    if (!is_account_page() || is_wc_endpoint_url()) {
        return;
    }
    echo '<script id="dpt-console-remove-legacy">document.addEventListener("DOMContentLoaded",function(){var c=document.querySelector(".woocommerce-MyAccount-content");if(!c||!c.querySelector(".dpt-console"))return;Array.from(c.children).forEach(function(el){if(el.tagName==="P"){el.remove();}});});</script>';
}, 100070);


/* DPT_CONSOLE_REF_INLINE_FORCE_20260602 */
add_action('wp_head', function () {
    if (!is_account_page() || !is_user_logged_in()) {
        return;
    }
    echo '<style id="dpt-console-ref-inline-force">
body.woocommerce-account .dpt-wc-shell{padding:14px 0 32px!important;background:#f4f7fb!important}
body.woocommerce-account .dpt-wc-container{width:calc(100% - 48px)!important;max-width:1500px!important;margin:0 auto!important;padding:0!important}
body.woocommerce-account .dpt-wc-head{display:none!important}
body.woocommerce-account .dpt-wc-container .woocommerce{display:grid!important;grid-template-columns:300px minmax(0,1fr)!important;gap:20px!important;align-items:start!important;width:100%!important;max-width:none!important;min-height:720px!important;padding:0!important;background:transparent!important;border:0!important;box-shadow:none!important}
body.woocommerce-account .woocommerce>.woocommerce-MyAccount-navigation{grid-column:1!important;grid-row:1!important;float:none!important;width:100%!important;margin:0!important;background:#fff!important;border:1px solid rgba(19,35,58,.08)!important;border-radius:10px!important;overflow:hidden!important;box-shadow:0 8px 24px rgba(15,31,53,.06)!important}
body.woocommerce-account .woocommerce>.dpt-account-help-card{grid-column:1!important;grid-row:2!important;margin:14px 0 0!important}
body.woocommerce-account .woocommerce>.woocommerce-MyAccount-content{grid-column:2!important;grid-row:1 / span 2!important;float:none!important;width:100%!important;margin:0!important;padding:0!important;background:transparent!important;border:0!important;box-shadow:none!important}
body.woocommerce-account .woocommerce-MyAccount-navigation ul{margin:0!important;padding:0!important;list-style:none!important;border:0!important;border-radius:0!important;background:#fff!important;overflow:hidden!important}
body.woocommerce-account .woocommerce-MyAccount-navigation li{margin:0!important;padding:0!important;border-bottom:1px solid rgba(19,35,58,.08)!important;list-style:none!important}
body.woocommerce-account .woocommerce-MyAccount-navigation li a{display:flex!important;align-items:center!important;min-height:58px!important;padding:0 18px 0 48px!important;color:#13233a!important;font-size:16px!important;font-weight:700!important;text-decoration:none!important;position:relative!important;background:#fff!important}
body.woocommerce-account .woocommerce-MyAccount-navigation li.is-active a{background:#ff8a00!important;color:#fff!important;box-shadow:none!important}
body.woocommerce-account .woocommerce-MyAccount-navigation li a:before{left:18px!important;font-size:14px!important;color:currentColor!important;opacity:.95!important}
body.woocommerce-account .dpt-account-help-card{display:block!important;border-radius:10px!important;background:#10213a!important;padding:20px!important;color:#fff!important;box-shadow:0 14px 30px rgba(16,33,58,.25)!important;border:0!important;overflow:hidden!important}
body.woocommerce-account .dpt-account-help-card h3{margin:0 0 8px!important;color:#fff!important;font-size:20px!important;line-height:1.2!important;font-weight:800!important}
body.woocommerce-account .dpt-account-help-card p{margin:0 0 14px!important;color:rgba(255,255,255,.82)!important;font-size:14px!important;line-height:1.45!important}
body.woocommerce-account .dpt-account-help-card__links{display:grid!important;gap:8px!important;grid-template-columns:1fr!important}
body.woocommerce-account .dpt-account-help-card__links a{display:flex!important;align-items:center!important;justify-content:flex-start!important;min-height:32px!important;padding:0!important;background:transparent!important;border:0!important;color:#fff!important;font-size:14px!important;text-decoration:none!important;font-weight:600!important}
body.woocommerce-account .woocommerce-MyAccount-content:has(.dpt-console)>p{display:none!important}
body.woocommerce-account .dpt-console{display:grid!important;gap:18px!important;width:100%!important;max-width:none!important;background:#fff!important;border:1px solid rgba(19,35,58,.08)!important;border-radius:12px!important;padding:22px!important;box-shadow:0 12px 32px rgba(15,31,53,.07)!important;color:#13233a!important}
body.woocommerce-account .dpt-console *{box-sizing:border-box!important;letter-spacing:0!important}
body.woocommerce-account .dpt-console__top{display:flex!important;align-items:flex-start!important;justify-content:space-between!important;gap:20px!important;padding:0!important;background:transparent!important;border:0!important}
body.woocommerce-account .dpt-console__top h2{margin:0!important;color:#13233a!important;font-size:34px!important;line-height:1.12!important;font-weight:800!important;max-width:680px!important}
body.woocommerce-account .dpt-console__top p{margin:6px 0 0!important;color:#53637a!important;font-size:16px!important;line-height:1.35!important}
body.woocommerce-account .dpt-console__catalog-btn{display:inline-flex!important;align-items:center!important;justify-content:center!important;min-width:178px!important;height:48px!important;padding:0 20px!important;border-radius:8px!important;background:#ff8a00!important;color:#fff!important;text-decoration:none!important;font-size:14px!important;font-weight:800!important;box-shadow:0 8px 18px rgba(255,138,0,.22)!important}
body.woocommerce-account .dpt-console__kpi{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:16px!important;width:100%!important}
body.woocommerce-account .dpt-kpi{min-height:112px!important;display:grid!important;grid-template-columns:54px 1fr!important;grid-template-areas:"icon title" "icon value" "icon link"!important;column-gap:14px!important;align-items:center!important;padding:18px!important;background:#fff!important;border:1px solid rgba(19,35,58,.1)!important;border-radius:10px!important;box-shadow:0 4px 12px rgba(15,31,53,.04)!important;position:relative!important;overflow:hidden!important}
body.woocommerce-account .dpt-kpi:before{content:""!important;grid-area:icon!important;width:54px!important;height:54px!important;border-radius:10px!important;background:#e8f2ff!important;display:block!important}
body.woocommerce-account .dpt-kpi--cart:before{background:#fff1dc!important}.dpt-kpi--rfq:before{background:#dcf8e5!important}.dpt-kpi--profile:before{background:#f2dcff!important}
body.woocommerce-account .dpt-kpi h3{grid-area:title!important;margin:0!important;color:#53637a!important;font-size:14px!important;line-height:1.2!important;font-weight:700!important}
body.woocommerce-account .dpt-kpi strong{grid-area:value!important;display:block!important;margin:0!important;color:#13233a!important;font-size:27px!important;line-height:1.1!important;font-weight:900!important}
body.woocommerce-account .dpt-kpi a,body.woocommerce-account .dpt-kpi span{grid-area:link!important;color:#53637a!important;font-size:13px!important;line-height:1.2!important;text-decoration:none!important;font-weight:600!important}
body.woocommerce-account .dpt-console__main{display:grid!important;grid-template-columns:minmax(0,1.62fr) minmax(320px,.92fr)!important;gap:18px!important;width:100%!important}
body.woocommerce-account .dpt-panel{background:#fff!important;border:1px solid rgba(19,35,58,.1)!important;border-radius:10px!important;padding:18px!important;box-shadow:0 4px 12px rgba(15,31,53,.04)!important;min-width:0!important}
body.woocommerce-account .dpt-panel header{display:flex!important;align-items:center!important;justify-content:space-between!important;gap:12px!important;margin:0 0 14px!important;padding:0!important;border:0!important}
body.woocommerce-account .dpt-panel h3{margin:0!important;color:#13233a!important;font-size:22px!important;line-height:1.2!important;font-weight:800!important}
body.woocommerce-account .dpt-panel header a{color:#ff8a00!important;font-size:13px!important;font-weight:800!important;text-decoration:none!important}
body.woocommerce-account .dpt-orders-table{width:100%!important;border-collapse:separate!important;border-spacing:0!important;table-layout:auto!important;margin:0!important;border:1px solid rgba(19,35,58,.08)!important;border-radius:8px!important;overflow:hidden!important;background:#fff!important}
body.woocommerce-account .dpt-orders-table th,body.woocommerce-account .dpt-orders-table td{padding:14px 16px!important;border:0!important;border-bottom:1px solid rgba(19,35,58,.07)!important;color:#13233a!important;font-size:14px!important;line-height:1.25!important;text-align:left!important;vertical-align:middle!important;white-space:nowrap!important}
body.woocommerce-account .dpt-orders-table th{background:#fbfcff!important;color:#5f6e84!important;font-size:12px!important;font-weight:800!important;text-transform:uppercase!important}
body.woocommerce-account .dpt-orders-table tr:last-child td{border-bottom:0!important}
body.woocommerce-account .order-status{display:inline-flex!important;align-items:center!important;justify-content:center!important;min-height:26px!important;padding:0 10px!important;border-radius:7px!important;font-size:12px!important;font-weight:800!important;background:#fff5d8!important;color:#9a7000!important}
body.woocommerce-account .button.tiny{display:inline-flex!important;align-items:center!important;justify-content:center!important;height:34px!important;min-height:34px!important;padding:0 14px!important;border-radius:7px!important;border:1px solid rgba(255,138,0,.28)!important;background:#fff!important;color:#ff8a00!important;font-size:13px!important;font-weight:800!important;text-decoration:none!important}
body.woocommerce-account .dpt-actions-grid{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:12px!important;margin:0 0 14px!important}
body.woocommerce-account .dpt-actions-grid a{display:flex!important;align-items:center!important;justify-content:center!important;min-height:70px!important;padding:12px!important;border:1px solid rgba(19,35,58,.1)!important;border-radius:8px!important;background:#fbfdff!important;color:#13233a!important;text-decoration:none!important;font-size:14px!important;line-height:1.18!important;font-weight:800!important;text-align:center!important}
body.woocommerce-account .dpt-manager{margin-top:0!important;border:1px solid rgba(19,35,58,.1)!important;border-radius:10px!important;background:#fff!important;padding:16px!important}
body.woocommerce-account .dpt-manager h4{margin:0 0 10px!important;color:#13233a!important;font-size:16px!important;font-weight:800!important}
body.woocommerce-account .dpt-manager p{margin:0 0 8px!important;color:#53637a!important;font-size:13px!important;line-height:1.42!important}
body.woocommerce-account .dpt-manager a{color:#13233a!important;text-decoration:none!important;font-weight:700!important}
body.woocommerce-account .dpt-console__bottom{display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,1fr)!important;gap:18px!important;width:100%!important}
body.woocommerce-account .dpt-console__bottom .dpt-panel{min-height:120px!important}
body.woocommerce-account .dpt-console__bottom p{margin:0 0 14px!important;color:#53637a!important;font-size:14px!important;line-height:1.4!important}
body.woocommerce-account .dpt-fav-grid{display:grid!important;grid-template-columns:repeat(5,minmax(0,1fr))!important;gap:10px!important}
body.woocommerce-account .dpt-fav-grid span{height:64px!important;border:1px solid rgba(19,35,58,.1)!important;border-radius:8px!important;background:linear-gradient(145deg,#f8fbff,#eef3f9)!important}
body.woocommerce-account .dpt-empty{padding:34px 18px!important;border:1px dashed rgba(19,35,58,.18)!important;border-radius:8px!important;background:#fbfdff!important;text-align:center!important}
body.woocommerce-account .dpt-empty strong{display:block!important;margin:0 0 6px!important;color:#13233a!important;font-size:20px!important;font-weight:800!important}
body.woocommerce-account .dpt-empty p{margin:0 0 14px!important;color:#53637a!important;font-size:14px!important;line-height:1.45!important}
body.woocommerce-account .dpt-empty .button,body.woocommerce-account .dpt-panel .button{display:inline-flex!important;align-items:center!important;justify-content:center!important;height:42px!important;min-height:42px!important;padding:0 18px!important;border-radius:8px!important;background:#ff8a00!important;color:#fff!important;font-size:14px!important;font-weight:800!important;text-decoration:none!important;border:0!important}
@media(max-width:1200px){body.woocommerce-account .dpt-wc-container{width:calc(100% - 24px)!important}body.woocommerce-account .dpt-wc-container .woocommerce{grid-template-columns:1fr!important}body.woocommerce-account .woocommerce>.woocommerce-MyAccount-content,body.woocommerce-account .woocommerce>.dpt-account-help-card{grid-column:1!important;grid-row:auto!important}body.woocommerce-account .dpt-console__kpi{grid-template-columns:repeat(2,minmax(0,1fr))!important}body.woocommerce-account .dpt-console__main,body.woocommerce-account .dpt-console__bottom{grid-template-columns:1fr!important}}
@media(max-width:767px){body.woocommerce-account .dpt-wc-container{width:calc(100% - 16px)!important}body.woocommerce-account .dpt-console{padding:14px!important}body.woocommerce-account .dpt-console__top{display:grid!important}body.woocommerce-account .dpt-console__top h2{font-size:28px!important}body.woocommerce-account .dpt-console__kpi{grid-template-columns:1fr!important}body.woocommerce-account .dpt-actions-grid{grid-template-columns:1fr!important}body.woocommerce-account .dpt-orders-table{display:block!important;overflow-x:auto!important}body.woocommerce-account .dpt-fav-grid{grid-template-columns:repeat(3,minmax(0,1fr))!important}}
</style>';
}, 100200);

add_action('wp_footer', function () {
    if (!is_account_page() || !is_user_logged_in()) {
        return;
    }
    echo '<script id="dpt-console-ref-cleaner">document.addEventListener("DOMContentLoaded",function(){var c=document.querySelector(".woocommerce-MyAccount-content");if(!c||!c.querySelector(".dpt-console"))return;c.querySelectorAll(":scope > p").forEach(function(p){p.remove();});});</script>';
}, 100200);


/* DPT_REMOVE_DEFAULT_WC_ACCOUNT_DASHBOARD_20260602 */
add_action('wp', function () {
    if (function_exists('is_account_page') && is_account_page()) {
        remove_action('woocommerce_account_dashboard', 'woocommerce_account_dashboard');
    }
}, 999);


/* DPT_CONSOLE_REF_WIDTH_FIX_20260602 */
add_action('wp_head', function () {
    if (!function_exists('is_account_page') || !is_account_page() || !is_user_logged_in()) {
        return;
    }
    ?>
    <style id="dpt-console-ref-width-fix">
    body.woocommerce-account .wf_posts.wf-py-default{padding:48px 0 72px!important;background:#f4f7fb!important;}
    body.woocommerce-account .wf_posts>.wf-container{width:calc(100% - 48px)!important;max-width:1520px!important;margin-left:auto!important;margin-right:auto!important;}
    body.woocommerce-account .wf_posts .wf-row{display:block!important;margin:0!important;}
    body.woocommerce-account #wf-main.wf-col-lg-8,
    body.woocommerce-account #wf-main{width:100%!important;max-width:100%!important;flex:0 0 100%!important;padding:0!important;margin:0!important;}
    body.woocommerce-account #wf-main>.post.single-post{margin:0!important;padding:0!important;background:transparent!important;border:0!important;box-shadow:none!important;}
    body.woocommerce-account .dpt-wc-shell{padding:0!important;background:transparent!important;}
    body.woocommerce-account .dpt-wc-container{width:100%!important;max-width:1520px!important;margin:0 auto!important;padding:0!important;}
    body.woocommerce-account .dpt-wc-head{display:none!important;}
    body.woocommerce-account .dpt-wc-container>.woocommerce{display:grid!important;grid-template-columns:300px minmax(0,1fr)!important;gap:24px!important;align-items:start!important;min-height:690px!important;width:100%!important;max-width:none!important;padding:0!important;background:transparent!important;border:0!important;box-shadow:none!important;}
    body.woocommerce-account .woocommerce>.woocommerce-MyAccount-navigation{grid-column:1!important;grid-row:1!important;position:relative!important;width:100%!important;max-width:none!important;margin:0!important;background:#fff!important;border-radius:12px!important;border:1px solid rgba(15,31,53,.08)!important;box-shadow:0 12px 34px rgba(15,31,53,.08)!important;overflow:hidden!important;}
    body.woocommerce-account .woocommerce-MyAccount-navigation:before{content:'Личный кабинет';display:block;background:#0f1f35;color:#fff;font-size:16px;font-weight:900;padding:18px 20px;}
    body.woocommerce-account .woocommerce-MyAccount-navigation ul{display:block!important;margin:0!important;padding:0!important;list-style:none!important;}
    body.woocommerce-account .woocommerce-MyAccount-navigation li{display:block!important;margin:0!important;padding:0!important;border-bottom:1px solid rgba(15,31,53,.08)!important;}
    body.woocommerce-account .woocommerce-MyAccount-navigation a{height:58px!important;display:flex!important;align-items:center!important;gap:12px!important;padding:0 20px!important;border:0!important;border-radius:0!important;background:#fff!important;color:#13233a!important;text-decoration:none!important;font-size:15px!important;font-weight:800!important;line-height:1.2!important;}
    body.woocommerce-account .woocommerce-MyAccount-navigation li.is-active a,
    body.woocommerce-account .woocommerce-MyAccount-navigation a:hover{background:#ff8a00!important;color:#fff!important;}
    body.woocommerce-account .woocommerce>.dpt-account-help-card{grid-column:1!important;grid-row:2!important;margin:18px 0 0!important;padding:22px!important;background:#0f1f35!important;color:#fff!important;border-radius:12px!important;border:0!important;box-shadow:0 14px 34px rgba(15,31,53,.22)!important;}
    body.woocommerce-account .dpt-account-help-card h3{margin:0 0 8px!important;color:#fff!important;font-size:20px!important;}
    body.woocommerce-account .dpt-account-help-card p{margin:0 0 14px!important;color:rgba(255,255,255,.78)!important;font-size:14px!important;line-height:1.55!important;}
    body.woocommerce-account .dpt-account-help-card__links{display:grid!important;gap:10px!important;}
    body.woocommerce-account .dpt-account-help-card__links a{display:flex!important;align-items:center!important;height:42px!important;padding:0 14px!important;border-radius:9px!important;background:rgba(255,255,255,.08)!important;color:#fff!important;text-decoration:none!important;font-weight:800!important;}
    body.woocommerce-account .woocommerce>.woocommerce-MyAccount-content{grid-column:2!important;grid-row:1 / span 2!important;width:100%!important;max-width:100%!important;min-width:0!important;margin:0!important;padding:0!important;background:transparent!important;border:0!important;box-shadow:none!important;overflow:visible!important;}
    body.woocommerce-account .woocommerce-MyAccount-content>.woocommerce-notices-wrapper,
    body.woocommerce-account .woocommerce-MyAccount-content>p{display:none!important;}
    body.woocommerce-account .dpt-console{width:100%!important;max-width:none!important;display:grid!important;gap:22px!important;color:#13233a!important;}
    body.woocommerce-account .dpt-console *{box-sizing:border-box!important;word-break:normal!important;overflow-wrap:normal!important;hyphens:none!important;letter-spacing:0!important;}
    body.woocommerce-account .dpt-console__top{display:grid!important;grid-template-columns:minmax(0,1fr) auto!important;align-items:start!important;gap:22px!important;padding:28px 32px!important;background:#fff!important;border:1px solid rgba(15,31,53,.08)!important;border-radius:12px!important;box-shadow:0 12px 34px rgba(15,31,53,.07)!important;}
    body.woocommerce-account .dpt-console__top h2{margin:0!important;color:#13233a!important;font-size:34px!important;line-height:1.1!important;font-weight:900!important;white-space:normal!important;}
    body.woocommerce-account .dpt-console__top p{margin:8px 0 0!important;color:#53647b!important;font-size:16px!important;line-height:1.5!important;}
    body.woocommerce-account .dpt-console__cta{display:inline-flex!important;align-items:center!important;justify-content:center!important;height:48px!important;min-width:166px!important;padding:0 22px!important;border-radius:8px!important;background:#ff8a00!important;color:#fff!important;text-decoration:none!important;font-size:14px!important;font-weight:900!important;box-shadow:0 10px 20px rgba(255,138,0,.22)!important;white-space:nowrap!important;}
    body.woocommerce-account .dpt-console__kpi{display:grid!important;grid-template-columns:repeat(4,minmax(190px,1fr))!important;gap:18px!important;width:100%!important;}
    body.woocommerce-account .dpt-kpi{min-height:110px!important;display:grid!important;grid-template-columns:58px minmax(0,1fr)!important;grid-template-areas:'icon title' 'icon value' 'icon link'!important;column-gap:16px!important;align-items:center!important;padding:18px!important;background:#fff!important;border:1px solid rgba(15,31,53,.09)!important;border-radius:12px!important;box-shadow:0 10px 26px rgba(15,31,53,.05)!important;overflow:hidden!important;}
    body.woocommerce-account .dpt-kpi:before{content:'';grid-area:icon;width:58px!important;height:58px!important;border-radius:10px!important;background:#e8f2ff!important;display:block!important;}
    body.woocommerce-account .dpt-kpi:nth-child(2):before{background:#fff0d9!important;}body.woocommerce-account .dpt-kpi:nth-child(3):before{background:#e2f8e9!important;}body.woocommerce-account .dpt-kpi:nth-child(4):before{background:#f4e7ff!important;}
    body.woocommerce-account .dpt-kpi__label{grid-area:title;display:block!important;margin:0!important;color:#53647b!important;font-size:13px!important;font-weight:800!important;line-height:1.2!important;white-space:normal!important;}
    body.woocommerce-account .dpt-kpi__value{grid-area:value;display:block!important;margin:2px 0!important;color:#13233a!important;font-size:28px!important;font-weight:900!important;line-height:1!important;white-space:nowrap!important;}
    body.woocommerce-account .dpt-kpi__link{grid-area:link;display:block!important;color:#53647b!important;text-decoration:none!important;font-size:13px!important;font-weight:700!important;line-height:1.2!important;white-space:normal!important;}
    body.woocommerce-account .dpt-console__main{display:grid!important;grid-template-columns:minmax(0,1.6fr) minmax(300px,.8fr)!important;gap:22px!important;align-items:start!important;}
    body.woocommerce-account .dpt-console-card{background:#fff!important;border:1px solid rgba(15,31,53,.08)!important;border-radius:12px!important;padding:24px!important;box-shadow:0 10px 28px rgba(15,31,53,.055)!important;overflow:hidden!important;}
    body.woocommerce-account .dpt-console-card__head{display:flex!important;align-items:center!important;justify-content:space-between!important;gap:16px!important;margin-bottom:16px!important;}
    body.woocommerce-account .dpt-console-card h3{margin:0!important;color:#13233a!important;font-size:20px!important;line-height:1.2!important;font-weight:900!important;}
    body.woocommerce-account .dpt-console-card__all{color:#ff8a00!important;text-decoration:none!important;font-size:13px!important;font-weight:900!important;white-space:nowrap!important;}
    body.woocommerce-account .dpt-orders-table{width:100%!important;border-collapse:separate!important;border-spacing:0!important;border:1px solid rgba(15,31,53,.08)!important;border-radius:10px!important;overflow:hidden!important;font-size:14px!important;}
    body.woocommerce-account .dpt-orders-table th,body.woocommerce-account .dpt-orders-table td{padding:16px!important;border-bottom:1px solid rgba(15,31,53,.07)!important;text-align:left!important;color:#13233a!important;white-space:nowrap!important;}
    body.woocommerce-account .dpt-orders-table th{background:#fbfcfe!important;color:#53647b!important;font-size:12px!important;font-weight:900!important;}
    body.woocommerce-account .dpt-status{display:inline-flex!important;align-items:center!important;justify-content:center!important;min-width:92px!important;height:28px!important;border-radius:7px!important;background:#fff4d7!important;color:#9a6a00!important;font-size:12px!important;font-weight:800!important;}
    body.woocommerce-account .dpt-order-view{display:inline-flex!important;align-items:center!important;justify-content:center!important;height:34px!important;padding:0 16px!important;border:1px solid rgba(255,138,0,.35)!important;border-radius:7px!important;color:#ff8a00!important;text-decoration:none!important;font-size:12px!important;font-weight:900!important;}
    body.woocommerce-account .dpt-empty{padding:24px!important;background:#fbfcfe!important;border:1px dashed rgba(15,31,53,.14)!important;border-radius:10px!important;}
    body.woocommerce-account .dpt-empty strong{display:block!important;color:#13233a!important;font-size:18px!important;margin-bottom:6px!important;}
    body.woocommerce-account .dpt-empty p{margin:0 0 14px!important;color:#53647b!important;}
    body.woocommerce-account .dpt-orange-btn{display:inline-flex!important;align-items:center!important;justify-content:center!important;height:42px!important;padding:0 18px!important;border-radius:8px!important;background:#ff8a00!important;color:#fff!important;text-decoration:none!important;font-size:14px!important;font-weight:900!important;}
    body.woocommerce-account .dpt-console-side{display:grid!important;gap:18px!important;}
    body.woocommerce-account .dpt-actions{display:grid!important;grid-template-columns:1fr 1fr!important;gap:12px!important;}
    body.woocommerce-account .dpt-action{min-height:72px!important;display:flex!important;align-items:center!important;justify-content:center!important;text-align:center!important;padding:12px!important;background:#fff!important;border:1px solid rgba(15,31,53,.09)!important;border-radius:10px!important;color:#13233a!important;text-decoration:none!important;font-size:13px!important;font-weight:900!important;line-height:1.25!important;}
    body.woocommerce-account .dpt-manager{display:grid!important;grid-template-columns:56px 1fr auto!important;gap:12px!important;align-items:center!important;}
    body.woocommerce-account .dpt-manager__avatar{width:56px!important;height:56px!important;border-radius:50%!important;background:linear-gradient(135deg,#eaf2ff,#fff3dc)!important;}
    body.woocommerce-account .dpt-manager strong{display:block!important;color:#13233a!important;font-size:15px!important;}.dpt-manager span{display:block!important;color:#53647b!important;font-size:12px!important;margin:2px 0 6px!important;}.dpt-manager a{color:#13233a!important;text-decoration:none!important;font-size:12px!important;}
    body.woocommerce-account .dpt-manager__social{display:flex!important;gap:8px!important;}.dpt-manager__social a{width:38px!important;height:38px!important;border-radius:50%!important;background:#10c86e!important;color:#fff!important;display:flex!important;align-items:center!important;justify-content:center!important;text-decoration:none!important;font-weight:900!important;}.dpt-manager__social a:last-child{background:#229ed9!important;}
    body.woocommerce-account .dpt-console__bottom{display:grid!important;grid-template-columns:minmax(0,.85fr) minmax(0,1.15fr)!important;gap:22px!important;}
    body.woocommerce-account .dpt-fav-row{display:grid!important;grid-template-columns:repeat(6,minmax(78px,1fr))!important;gap:12px!important;}.dpt-fav{height:82px!important;border:1px solid rgba(15,31,53,.08)!important;border-radius:10px!important;background:#fbfcfe!important;display:flex!important;align-items:center!important;justify-content:center!important;overflow:hidden!important;}.dpt-fav img{max-width:74px!important;max-height:64px!important;object-fit:contain!important;}
    @media(max-width:1100px){body.woocommerce-account .dpt-wc-container>.woocommerce{grid-template-columns:1fr!important}body.woocommerce-account .woocommerce>.woocommerce-MyAccount-content,body.woocommerce-account .woocommerce>.woocommerce-MyAccount-navigation,body.woocommerce-account .woocommerce>.dpt-account-help-card{grid-column:1!important;grid-row:auto!important}body.woocommerce-account .dpt-console__main,body.woocommerce-account .dpt-console__bottom{grid-template-columns:1fr!important}body.woocommerce-account .dpt-console__kpi{grid-template-columns:repeat(2,minmax(0,1fr))!important}}
    @media(max-width:640px){body.woocommerce-account .wf_posts>.wf-container{width:calc(100% - 24px)!important}body.woocommerce-account .dpt-console__top{grid-template-columns:1fr!important;padding:22px!important}body.woocommerce-account .dpt-console__top h2{font-size:28px!important}body.woocommerce-account .dpt-console__kpi{grid-template-columns:1fr!important}.dpt-actions{grid-template-columns:1fr!important}.dpt-fav-row{grid-template-columns:repeat(3,1fr)!important}.dpt-orders-table{display:block!important;overflow-x:auto!important}.dpt-manager{grid-template-columns:48px 1fr!important}.dpt-manager__social{grid-column:1 / -1!important}}
    </style>
    <?php
}, 99999);


/* DPT_ACCOUNT_OPACITY_FIX_20260602 */
add_action('wp_head', function () {
    if (!function_exists('is_account_page') || !is_account_page() || !is_user_logged_in()) {
        return;
    }
    ?>
    <style id="dpt-account-opacity-fix">
    body.woocommerce-account #wf-main,
    body.woocommerce-account #wf-main.wow,
    body.woocommerce-account #wf-main.fadeInUp,
    body.woocommerce-account #wf-main .dpt-wc-shell,
    body.woocommerce-account #wf-main .dpt-wc-container,
    body.woocommerce-account #wf-main .woocommerce,
    body.woocommerce-account #wf-main .woocommerce-MyAccount-content,
    body.woocommerce-account #wf-main .dpt-console,
    body.woocommerce-account #wf-main .dpt-console *{
        opacity:1!important;visibility:visible!important;filter:none!important;transform:none!important;animation:none!important;
    }
    body.woocommerce-account .wf_posts.wf-py-default{padding-top:36px!important;}
    body.woocommerce-account .wf_pagetitle{padding-top:4.5rem!important;padding-bottom:4.2rem!important;}
    </style>
    <?php
}, 100000);


/* DPT_CONSOLE_MANAGER_CARD_FIX_20260602 */
add_action('wp_head', function () {
    if (!function_exists('is_account_page') || !is_account_page() || !is_user_logged_in()) { return; }
    ?>
    <style id="dpt-console-manager-card-fix">
    body.woocommerce-account .dpt-console .dpt-manager{display:grid!important;grid-template-columns:52px minmax(0,1fr)!important;gap:10px 14px!important;align-items:center!important;padding:18px!important;background:#fff!important;border:1px solid rgba(15,31,53,.08)!important;border-radius:12px!important;}
    body.woocommerce-account .dpt-console .dpt-manager:before{content:''!important;width:52px!important;height:52px!important;border-radius:50%!important;background:linear-gradient(135deg,#dff0ff,#fff0d9)!important;grid-row:1 / span 2!important;}
    body.woocommerce-account .dpt-console .dpt-manager h4{grid-column:1 / -1!important;margin:0 0 4px!important;color:#13233a!important;font-size:16px!important;line-height:1.2!important;font-weight:900!important;}
    body.woocommerce-account .dpt-console .dpt-manager p{margin:0!important;color:#53647b!important;font-size:12px!important;line-height:1.45!important;}
    body.woocommerce-account .dpt-console .dpt-manager p:first-of-type{grid-column:2!important;grid-row:2!important;}
    body.woocommerce-account .dpt-console .dpt-manager p:last-of-type{grid-column:2!important;grid-row:3!important;}
    body.woocommerce-account .dpt-console .dpt-manager strong{font-size:14px!important;color:#13233a!important;}
    body.woocommerce-account .dpt-console .dpt-manager a{display:inline-block!important;color:#13233a!important;text-decoration:none!important;font-size:12px!important;font-weight:800!important;}
    body.woocommerce-account .dpt-console__bottom{margin-bottom:20px!important;}
    body.woocommerce-account .dpt-console .dpt-panel{background:#fff!important;border:1px solid rgba(15,31,53,.08)!important;border-radius:12px!important;padding:24px!important;box-shadow:0 10px 28px rgba(15,31,53,.055)!important;}
    body.woocommerce-account .dpt-console .dpt-panel h3{margin:0 0 8px!important;color:#13233a!important;font-size:20px!important;font-weight:900!important;}
    body.woocommerce-account .dpt-console .dpt-panel p{margin:0 0 18px!important;color:#53647b!important;font-size:14px!important;}
    body.woocommerce-account .dpt-console .dpt-panel .button{display:inline-flex!important;height:42px!important;align-items:center!important;justify-content:center!important;padding:0 18px!important;border-radius:8px!important;background:#ff8a00!important;color:#fff!important;text-decoration:none!important;font-weight:900!important;}
    body.woocommerce-account .dpt-console .dpt-fav-grid{display:grid!important;grid-template-columns:repeat(5,1fr)!important;gap:12px!important;}
    body.woocommerce-account .dpt-console .dpt-fav-grid span{height:82px!important;border:1px solid rgba(15,31,53,.08)!important;border-radius:10px!important;background:#fbfcfe!important;display:block!important;}
    </style>
    <?php
}, 100001);


/* DPT_CONSOLE_MANAGER_ORDER_FIX_20260602 */
add_action('wp_head', function () {
    if (!function_exists('is_account_page') || !is_account_page() || !is_user_logged_in()) { return; }
    ?>
    <style id="dpt-console-manager-order-fix">
    body.woocommerce-account .dpt-console .dpt-manager h4{grid-column:1 / -1!important;grid-row:1!important;margin:0 0 8px!important;}
    body.woocommerce-account .dpt-console .dpt-manager:before{grid-column:1!important;grid-row:2 / span 2!important;}
    body.woocommerce-account .dpt-console .dpt-manager p:first-of-type{grid-column:2!important;grid-row:2!important;}
    body.woocommerce-account .dpt-console .dpt-manager p:last-of-type{grid-column:2!important;grid-row:3!important;}
    </style>
    <?php
}, 100002);


/* DPT_ACCOUNT_ORDERS_REF_20260602 */
add_action('wp', function () {
    if (function_exists('is_account_page') && is_account_page()) {
        remove_action('woocommerce_account_orders_endpoint', 'woocommerce_account_orders');
    }
}, 999);

add_action('woocommerce_account_orders_endpoint', function($raw_current_page) {
    if (!is_user_logged_in()) {
        return;
    }

    $customer_id = get_current_user_id();
    $statuses = array(
        'all' => 'Все заказы',
        'pending' => 'В обработке',
        'processing' => 'В обработке',
        'on-hold' => 'В обработке',
        'completed' => 'Завершенные',
        'cancelled' => 'Отмененные',
        'refunded' => 'Отмененные',
        'failed' => 'Отмененные',
    );

    $status_filter = isset($_GET['st']) ? sanitize_key(wp_unslash($_GET['st'])) : 'all';
    if (!isset($statuses[$status_filter])) {
        $status_filter = 'all';
    }

    $per_page = 7;
    $current_page = max(1, absint($raw_current_page ? $raw_current_page : get_query_var('orders')));

    $query_args = array(
        'customer_id' => $customer_id,
        'paginate' => true,
        'page' => $current_page,
        'limit' => $per_page,
        'orderby' => 'date',
        'order' => 'DESC',
        'return' => 'objects',
    );

    if ($status_filter !== 'all') {
        $query_args['status'] = array($status_filter);
    }

    $customer_orders = wc_get_orders($query_args);
    $orders = !empty($customer_orders->orders) ? $customer_orders->orders : array();
    $total = !empty($customer_orders->total) ? (int) $customer_orders->total : 0;
    $max_pages = !empty($customer_orders->max_num_pages) ? (int) $customer_orders->max_num_pages : 1;

    $base_url = wc_get_account_endpoint_url('orders');
    $page_url = function($st, $p = 1) use ($base_url) {
        $args = array();
        if ($st !== 'all') $args['st'] = $st;
        if ($p > 1) $args['orders'] = $p;
        return esc_url(add_query_arg($args, $base_url));
    };

    $status_badge_map = array(
        'pending' => 'dpt-status--progress',
        'processing' => 'dpt-status--progress',
        'on-hold' => 'dpt-status--progress',
        'completed' => 'dpt-status--done',
        'cancelled' => 'dpt-status--cancel',
        'refunded' => 'dpt-status--cancel',
        'failed' => 'dpt-status--cancel',
    );

    echo '<section class="dpt-orders-ref">';
    echo '<header class="dpt-orders-ref__head">';
    echo '<h2>Заказы</h2>';
    echo '<p>Здесь вы можете просмотреть и отслеживать все ваши заказы</p>';
    echo '</header>';

    echo '<div class="dpt-orders-ref__tabs">';
    $tabs = array('all','processing','completed','cancelled');
    foreach ($tabs as $tab) {
        $active = $status_filter === $tab ? ' is-active' : '';
        echo '<a class="dpt-tab'.$active.'" href="'.$page_url($tab,1).'">'.esc_html($statuses[$tab]).'</a>';
    }
    echo '</div>';

    echo '<div class="dpt-orders-ref__grid">';
    echo '<div class="dpt-orders-ref__main">';

    echo '<div class="dpt-orders-table-wrap">';
    if (!empty($orders)) {
        echo '<table class="dpt-orders-table-ref">';
        echo '<thead><tr><th>Заказ</th><th>Дата</th><th>Статус</th><th>Сумма</th><th>Способ оплаты</th><th>Действия</th></tr></thead><tbody>';
        foreach ($orders as $order) {
            $order_id = $order->get_id();
            $status = $order->get_status();
            $badge = isset($status_badge_map[$status]) ? $status_badge_map[$status] : 'dpt-status--progress';
            $status_name = wc_get_order_status_name($status);
            $date_created = $order->get_date_created();
            $date_text = $date_created ? wc_format_datetime($date_created, 'd.m.Y') : '&mdash;';
            $total_text = wp_kses_post($order->get_formatted_order_total());
            $payment = $order->get_payment_method_title() ? $order->get_payment_method_title() : 'Счет для юр. лиц';
            $view_url = $order->get_view_order_url();

            echo '<tr>';
            echo '<td>#'.esc_html($order->get_order_number()).'</td>';
            echo '<td>'.esc_html($date_text).'</td>';
            echo '<td><span class="dpt-status-pill '.$badge.'">'.esc_html($status_name).'</span></td>';
            echo '<td>'.$total_text.'</td>';
            echo '<td>'.esc_html($payment).'</td>';
            echo '<td><a class="dpt-view-btn" href="'.esc_url($view_url).'">Просмотреть</a></td>';
            echo '</tr>';
        }
        echo '</tbody></table>';

        $from = (($current_page - 1) * $per_page) + 1;
        $to = min($current_page * $per_page, $total);
        echo '<div class="dpt-orders-table-foot">';
        echo '<span>Показано '.esc_html($from).'–'.esc_html($to).' из '.esc_html($total).'</span>';
        echo '<div class="dpt-orders-pagination">';
        for ($i=1; $i<=$max_pages; $i++) {
            $active = $i === $current_page ? ' is-active' : '';
            echo '<a class="dpt-page'.$active.'" href="'.$page_url($status_filter,$i).'">'.esc_html($i).'</a>';
        }
        echo '</div></div>';
    } else {
        echo '<div class="dpt-orders-empty"><strong>Заказов пока нет</strong><p>Оформите первый заказ, и он появится в этом разделе.</p><a href="'.esc_url(home_url('/catalog/')).'" class="dpt-orange-btn">Перейти в каталог</a></div>';
    }
    echo '</div>';

    echo '<div class="dpt-orders-ref__bottom">';
    echo '<div class="dpt-orders-note"><div><strong>Не нашли нужный заказ?</strong><p>Если у вас возникли вопросы по заказу, свяжитесь с вашим менеджером.</p></div><a class="dpt-orange-btn" href="tel:+79630844786">Связаться с менеджером</a></div>';
    echo '</div>';

    echo '</div>';

    echo '<aside class="dpt-orders-ref__aside">';
    echo '<section class="dpt-filter-card"><h3>Фильтры</h3><label>Период</label><div class="dpt-select">Выберите период</div><label>Статус</label><div class="dpt-select">Все статусы</div><button type="button" class="dpt-orange-btn dpt-orange-btn--full" disabled>Применить</button></section>';
    echo '<section class="dpt-filter-card"><h3>Нужен повтор заказа?</h3><p>Вы можете быстро оформить повтор заказа из истории.</p><a class="dpt-ghost-btn" href="'.esc_url(home_url('/catalog/')).'">Повторить заказ</a></section>';
    echo '<section class="dpt-filter-card"><h3>Экспорт заказов</h3><p>Скачайте список заказов в формате Excel.</p><button type="button" class="dpt-ghost-btn" disabled>Экспорт в Excel</button></section>';
    echo '</aside>';

    echo '</div>';
    echo '</section>';
}, 20);

add_action('wp_head', function() {
    if (!function_exists('is_account_page') || !is_account_page() || !is_user_logged_in()) return;
    if (!function_exists('is_wc_endpoint_url') || !is_wc_endpoint_url('orders')) return;
    ?>
    <style id="dpt-orders-ref-css">
    .woocommerce-account .dpt-orders-ref{display:grid;gap:18px}
    .woocommerce-account .dpt-orders-ref__head{background:#fff;border:1px solid rgba(15,31,53,.08);border-radius:12px;padding:22px 24px}
    .woocommerce-account .dpt-orders-ref__head h2{margin:0;color:#13233a;font-size:42px;line-height:1;font-weight:900}
    .woocommerce-account .dpt-orders-ref__head p{margin:8px 0 0;color:#5b6d86;font-size:15px}
    .woocommerce-account .dpt-orders-ref__tabs{display:flex;gap:10px;flex-wrap:wrap}
    .woocommerce-account .dpt-tab{height:38px;padding:0 14px;border-radius:10px;display:inline-flex;align-items:center;background:#fff;border:1px solid rgba(15,31,53,.08);color:#4f6078;text-decoration:none;font-size:13px;font-weight:800}
    .woocommerce-account .dpt-tab.is-active{background:#fff3df;color:#ff8a00;border-color:#ffd59d}
    .woocommerce-account .dpt-orders-ref__grid{display:grid;grid-template-columns:minmax(0,1fr) 280px;gap:16px;align-items:start}
    .woocommerce-account .dpt-orders-table-wrap{background:#fff;border:1px solid rgba(15,31,53,.08);border-radius:12px;padding:14px;box-shadow:0 10px 24px rgba(15,31,53,.05)}
    .woocommerce-account .dpt-orders-table-ref{width:100%;border-collapse:collapse}
    .woocommerce-account .dpt-orders-table-ref th,.woocommerce-account .dpt-orders-table-ref td{padding:13px 10px;border-bottom:1px solid rgba(15,31,53,.07);text-align:left;font-size:14px;color:#13233a;white-space:nowrap}
    .woocommerce-account .dpt-orders-table-ref th{font-size:12px;color:#5d6e87;font-weight:800}
    .woocommerce-account .dpt-status-pill{display:inline-flex;align-items:center;justify-content:center;height:26px;padding:0 12px;border-radius:999px;font-size:12px;font-weight:800}
    .woocommerce-account .dpt-status--progress{background:#fff1cf;color:#9a6a00}.woocommerce-account .dpt-status--done{background:#daf6e4;color:#0d8a4b}.woocommerce-account .dpt-status--cancel{background:#ffe3e6;color:#cb3348}
    .woocommerce-account .dpt-view-btn{display:inline-flex;align-items:center;justify-content:center;height:32px;padding:0 12px;border:1px solid #ffd39f;border-radius:8px;color:#ff8a00;text-decoration:none;font-size:12px;font-weight:800}
    .woocommerce-account .dpt-orders-table-foot{display:flex;justify-content:space-between;align-items:center;padding:12px 6px 4px;color:#74849b;font-size:12px}
    .woocommerce-account .dpt-orders-pagination{display:flex;gap:6px}
    .woocommerce-account .dpt-page{width:28px;height:28px;border-radius:6px;border:1px solid rgba(15,31,53,.12);display:inline-flex;align-items:center;justify-content:center;text-decoration:none;color:#3f536f;font-size:12px;font-weight:700;background:#fff}
    .woocommerce-account .dpt-page.is-active{background:#ff8a00;color:#fff;border-color:#ff8a00}
    .woocommerce-account .dpt-orders-empty{padding:30px;text-align:center;background:#fbfcfe;border:1px dashed rgba(15,31,53,.18);border-radius:10px}
    .woocommerce-account .dpt-orders-empty strong{display:block;font-size:26px;color:#13233a}.woocommerce-account .dpt-orders-empty p{margin:8px 0 16px;color:#5c6f87}
    .woocommerce-account .dpt-orders-note{display:flex;justify-content:space-between;align-items:center;gap:16px;background:#fff;border:1px solid rgba(15,31,53,.08);border-radius:12px;padding:16px 18px;box-shadow:0 8px 18px rgba(15,31,53,.05)}
    .woocommerce-account .dpt-orders-note strong{font-size:18px;color:#13233a}.woocommerce-account .dpt-orders-note p{margin:4px 0 0;color:#5e7088}
    .woocommerce-account .dpt-orders-ref__aside{display:grid;gap:12px}
    .woocommerce-account .dpt-filter-card{background:#fff;border:1px solid rgba(15,31,53,.08);border-radius:12px;padding:16px;box-shadow:0 8px 20px rgba(15,31,53,.04)}
    .woocommerce-account .dpt-filter-card h3{margin:0 0 10px;color:#13233a;font-size:20px;line-height:1.2;font-weight:900}
    .woocommerce-account .dpt-filter-card p{margin:0 0 12px;color:#5e7088;font-size:13px;line-height:1.45}
    .woocommerce-account .dpt-filter-card label{display:block;margin:8px 0 6px;color:#5d6e87;font-size:12px;font-weight:700}
    .woocommerce-account .dpt-select{height:38px;border:1px solid rgba(15,31,53,.12);border-radius:8px;padding:0 12px;display:flex;align-items:center;color:#7a8ca2;font-size:13px;background:#fbfcff}
    .woocommerce-account .dpt-orange-btn{height:38px;padding:0 16px;display:inline-flex;align-items:center;justify-content:center;border-radius:8px;background:#ff8a00;color:#fff;text-decoration:none;border:0;font-weight:800;font-size:13px}
    .woocommerce-account .dpt-orange-btn--full{width:100%}
    .woocommerce-account .dpt-ghost-btn{height:36px;padding:0 14px;display:inline-flex;align-items:center;justify-content:center;border-radius:8px;background:#fff;border:1px solid rgba(15,31,53,.12);color:#2f4562;text-decoration:none;font-size:13px;font-weight:700}
    @media (max-width:1200px){.woocommerce-account .dpt-orders-ref__grid{grid-template-columns:1fr}.woocommerce-account .dpt-orders-ref__aside{grid-template-columns:repeat(3,minmax(0,1fr))}}
    @media (max-width:900px){.woocommerce-account .dpt-orders-ref__aside{grid-template-columns:1fr}.woocommerce-account .dpt-orders-note{flex-direction:column;align-items:flex-start}.woocommerce-account .dpt-orders-table-wrap{overflow:auto}.woocommerce-account .dpt-orders-table-ref{min-width:760px}}
    </style>
    <?php
}, 100100);


/* DPT_ACCOUNT_DOWNLOADS_REF_20260602 */
add_action('wp', function () {
    if (function_exists('is_account_page') && is_account_page()) {
        remove_action('woocommerce_account_downloads_endpoint', 'woocommerce_account_downloads');
    }
}, 999);

add_action('woocommerce_account_downloads_endpoint', function () {
    if (!is_user_logged_in()) {
        return;
    }

    $downloads = function_exists('wc_get_customer_available_downloads') ? wc_get_customer_available_downloads(get_current_user_id()) : array();
    $downloads = is_array($downloads) ? $downloads : array();

    $cat_map = array(
        'catalogs' => 'Каталоги',
        'docs' => 'Техническая документация',
        'certs' => 'Сертификаты',
        'manuals' => 'Инструкции',
    );

    $selected = isset($_GET['dcat']) ? sanitize_key(wp_unslash($_GET['dcat'])) : 'all';
    if ($selected !== 'all' && !isset($cat_map[$selected])) {
        $selected = 'all';
    }

    $items = array();
    foreach ($downloads as $d) {
        $name = !empty($d['download_name']) ? $d['download_name'] : (!empty($d['product_name']) ? $d['product_name'] : 'Файл');
        $url = !empty($d['download_url']) ? $d['download_url'] : '';
        $date_raw = !empty($d['access_expires']) ? $d['access_expires'] : '';
        $date = $date_raw ? date_i18n('d.m.Y', strtotime($date_raw)) : date_i18n('d.m.Y');

        $lc = strtolower($name);
        $category = 'catalogs';
        if (strpos($lc, 'сертифик') !== false) $category = 'certs';
        elseif (strpos($lc, 'инструк') !== false) $category = 'manuals';
        elseif (strpos($lc, 'документ') !== false || strpos($lc, 'паспорт') !== false) $category = 'docs';

        if ($selected !== 'all' && $selected !== $category) {
            continue;
        }

        $size = '—';
        $ext = 'FILE';
        if (!empty($d['file']['file'])) {
            $path = $d['file']['file'];
            $ext = strtoupper(pathinfo(parse_url($path, PHP_URL_PATH), PATHINFO_EXTENSION));
        } else {
            $ext = strtoupper(pathinfo(parse_url($url, PHP_URL_PATH), PATHINFO_EXTENSION));
        }
        if (!$ext) $ext = 'FILE';

        $items[] = array(
            'name' => $name,
            'category_key' => $category,
            'category' => $cat_map[$category],
            'size' => $size,
            'date' => $date,
            'url' => $url,
            'ext' => $ext,
        );
    }

    $total_files = count($downloads);
    $catalogs_count = 0;
    $docs_count = 0;
    foreach ($downloads as $d) {
        $n = strtolower(!empty($d['download_name']) ? $d['download_name'] : (!empty($d['product_name']) ? $d['product_name'] : ''));
        if (strpos($n, 'каталог') !== false) $catalogs_count++;
        if (strpos($n, 'документ') !== false || strpos($n, 'сертифик') !== false || strpos($n, 'инструк') !== false) $docs_count++;
    }

    $base_url = wc_get_account_endpoint_url('downloads');
    $cat_url = function($cat) use ($base_url){
        $args = array();
        if ($cat !== 'all') $args['dcat'] = $cat;
        return esc_url(add_query_arg($args, $base_url));
    };

    echo '<section class="dpt-downloads-ref">';
    echo '<header class="dpt-downloads-ref__head"><h2>Загрузки</h2><p>Здесь вы можете скачать каталоги, документацию и другие файлы</p></header>';

    echo '<div class="dpt-downloads-kpi">';
    echo '<article class="dpt-dkpi"><span class="dpt-dkpi__ico"></span><div><small>Всего файлов</small><strong>'.esc_html((string)$total_files).'</strong><em>Доступно для скачивания</em></div></article>';
    echo '<article class="dpt-dkpi"><span class="dpt-dkpi__ico dpt-dkpi__ico--green"></span><div><small>Каталоги</small><strong>'.esc_html((string)$catalogs_count).'</strong><em>Каталогов инструментов</em></div></article>';
    echo '<article class="dpt-dkpi"><span class="dpt-dkpi__ico dpt-dkpi__ico--violet"></span><div><small>Документация</small><strong>'.esc_html((string)$docs_count).'</strong><em>Тех. документаций</em></div></article>';
    echo '</div>';

    echo '<div class="dpt-downloads-ref__tabs">';
    $tabs = array('all'=>'Все файлы','catalogs'=>'Каталоги','docs'=>'Техническая документация','certs'=>'Сертификаты','manuals'=>'Инструкции');
    foreach ($tabs as $k=>$label) {
        $active = $selected === $k ? ' is-active' : '';
        echo '<a class="dpt-tab'.$active.'" href="'.$cat_url($k).'">'.esc_html($label).'</a>';
    }
    echo '</div>';

    echo '<div class="dpt-downloads-ref__grid">';
    echo '<div class="dpt-downloads-ref__main">';
    echo '<div class="dpt-downloads-table-wrap">';
    if (!empty($items)) {
        echo '<table class="dpt-downloads-table"><thead><tr><th></th><th>Название файла</th><th>Категория</th><th>Размер</th><th>Дата добавления</th><th>Действие</th></tr></thead><tbody>';
        foreach ($items as $it) {
            $icon_class = 'dpt-file-ico';
            if ($it['ext'] === 'PDF') $icon_class .= ' is-pdf';
            elseif (in_array($it['ext'], array('XLS','XLSX','CSV'), true)) $icon_class .= ' is-xls';
            elseif ($it['ext'] === 'ZIP') $icon_class .= ' is-zip';
            echo '<tr>';
            echo '<td><span class="'.esc_attr($icon_class).'">'.esc_html($it['ext']).'</span></td>';
            echo '<td>'.esc_html($it['name']).'</td>';
            echo '<td>'.esc_html($it['category']).'</td>';
            echo '<td>'.esc_html($it['size']).'</td>';
            echo '<td>'.esc_html($it['date']).'</td>';
            if (!empty($it['url'])) {
                echo '<td><a class="dpt-view-btn" href="'.esc_url($it['url']).'" download>Скачать</a></td>';
            } else {
                echo '<td><span class="dpt-view-btn is-disabled">Недоступно</span></td>';
            }
            echo '</tr>';
        }
        echo '</tbody></table>';
        echo '<div class="dpt-orders-table-foot"><span>Показано 1–'.esc_html((string)count($items)).' из '.esc_html((string)$total_files).'</span></div>';
    } else {
        echo '<div class="dpt-orders-empty"><strong>Пока нечего скачивать</strong><p>Файлы появятся после покупки товаров с доступом к загрузкам.</p><a href="'.esc_url(home_url('/catalog/')).'" class="dpt-orange-btn">Перейти в каталог</a></div>';
    }
    echo '</div>';
    echo '</div>';

    echo '<aside class="dpt-downloads-ref__aside">';
    echo '<section class="dpt-filter-card"><h3>Полезная информация</h3><ul class="dpt-side-list"><li><strong>Где найти нужный файл?</strong><span>Все файлы отсортированы по категориям.</span></li><li><strong>Не нашли файл?</strong><span>Свяжитесь с вашим менеджером.</span></li><li><strong>Доступ к скачиванию</strong><span>Файлы доступны только зарегистрированным пользователям.</span></li></ul></section>';
    echo '<section class="dpt-filter-card"><h3>Быстрые действия</h3><div class="dpt-side-actions"><a href="'.esc_url(home_url('/catalog/')).'">Перейти в каталог</a><a href="'.esc_url(home_url('/my-account/orders/')).'">Запросить КП</a><a href="tel:+79630844786">Связаться с менеджером</a></div></section>';
    echo '</aside>';

    echo '</div>';
    echo '</section>';
}, 20);

add_action('wp_head', function(){
    if (!function_exists('is_account_page') || !is_account_page() || !is_user_logged_in()) return;
    if (!function_exists('is_wc_endpoint_url') || !is_wc_endpoint_url('downloads')) return;
    ?>
    <style id="dpt-downloads-ref-css">
    .woocommerce-account .dpt-downloads-ref{display:grid;gap:16px}
    .woocommerce-account .dpt-downloads-ref__head{background:#fff;border:1px solid rgba(15,31,53,.08);border-radius:12px;padding:22px 24px}
    .woocommerce-account .dpt-downloads-ref__head h2{margin:0;color:#13233a;font-size:44px;line-height:1;font-weight:900}
    .woocommerce-account .dpt-downloads-ref__head p{margin:8px 0 0;color:#5b6d86;font-size:15px}
    .woocommerce-account .dpt-downloads-kpi{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}
    .woocommerce-account .dpt-dkpi{display:grid;grid-template-columns:52px minmax(0,1fr);gap:14px;align-items:center;background:#fff;border:1px solid rgba(15,31,53,.08);border-radius:12px;padding:14px 16px}
    .woocommerce-account .dpt-dkpi__ico{width:52px;height:52px;border-radius:11px;background:#e8f2ff;display:block}
    .woocommerce-account .dpt-dkpi__ico--green{background:#ddf6e5}.woocommerce-account .dpt-dkpi__ico--violet{background:#f2e6ff}
    .woocommerce-account .dpt-dkpi small{display:block;color:#5d6e87;font-size:13px;font-weight:700}.woocommerce-account .dpt-dkpi strong{display:block;color:#13233a;font-size:34px;line-height:1;font-weight:900;margin:3px 0}.woocommerce-account .dpt-dkpi em{display:block;color:#5d6e87;font-style:normal;font-size:12px}
    .woocommerce-account .dpt-downloads-ref__tabs{display:flex;gap:10px;flex-wrap:wrap}
    .woocommerce-account .dpt-tab{height:38px;padding:0 14px;border-radius:10px;display:inline-flex;align-items:center;background:#fff;border:1px solid rgba(15,31,53,.08);color:#4f6078;text-decoration:none;font-size:13px;font-weight:800}
    .woocommerce-account .dpt-tab.is-active{background:#ff8a00;color:#fff;border-color:#ff8a00}
    .woocommerce-account .dpt-downloads-ref__grid{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:16px;align-items:start}
    .woocommerce-account .dpt-downloads-table-wrap{background:#fff;border:1px solid rgba(15,31,53,.08);border-radius:12px;padding:14px;box-shadow:0 10px 24px rgba(15,31,53,.05)}
    .woocommerce-account .dpt-downloads-table{width:100%;border-collapse:collapse}
    .woocommerce-account .dpt-downloads-table th,.woocommerce-account .dpt-downloads-table td{padding:12px 8px;border-bottom:1px solid rgba(15,31,53,.07);text-align:left;font-size:13px;color:#13233a;vertical-align:middle}
    .woocommerce-account .dpt-downloads-table th{font-size:12px;color:#5d6e87;font-weight:800}
    .woocommerce-account .dpt-file-ico{min-width:34px;height:34px;border-radius:8px;display:inline-flex;align-items:center;justify-content:center;font-size:10px;font-weight:900;background:#eef3fb;color:#3f587c}
    .woocommerce-account .dpt-file-ico.is-pdf{background:#ffe5e8;color:#d5344b}.woocommerce-account .dpt-file-ico.is-xls{background:#dcf5e5;color:#0b8b48}.woocommerce-account .dpt-file-ico.is-zip{background:#fff0d8;color:#aa6c00}
    .woocommerce-account .dpt-side-list{list-style:none;margin:0;padding:0;display:grid;gap:12px}.woocommerce-account .dpt-side-list li{display:grid;gap:4px}.woocommerce-account .dpt-side-list strong{font-size:14px;color:#13233a}.woocommerce-account .dpt-side-list span{font-size:12px;color:#5d6f88;line-height:1.4}
    .woocommerce-account .dpt-side-actions{display:grid;gap:8px}.woocommerce-account .dpt-side-actions a{height:40px;border:1px solid rgba(15,31,53,.12);border-radius:8px;padding:0 12px;display:flex;align-items:center;justify-content:space-between;text-decoration:none;color:#223954;font-size:13px;font-weight:700}
    @media(max-width:1200px){.woocommerce-account .dpt-downloads-ref__grid{grid-template-columns:1fr}.woocommerce-account .dpt-downloads-ref__aside{display:grid;grid-template-columns:1fr 1fr;gap:12px}}
    @media(max-width:900px){.woocommerce-account .dpt-downloads-kpi{grid-template-columns:1fr}.woocommerce-account .dpt-downloads-ref__aside{grid-template-columns:1fr}.woocommerce-account .dpt-downloads-table-wrap{overflow:auto}.woocommerce-account .dpt-downloads-table{min-width:760px}}
    </style>
    <?php
}, 100110);


/* DPT_ACCOUNT_ADDRESSES_REF_20260602 */
add_action('wp', function () {
    if (function_exists('is_account_page') && is_account_page()) {
        remove_action('woocommerce_account_edit-address_endpoint', 'woocommerce_account_edit_address');
    }
}, 999);

add_action('woocommerce_account_edit-address_endpoint', function () {
    if (!is_user_logged_in()) return;

    $customer_id = get_current_user_id();
    $mode = isset($_GET['amode']) ? sanitize_key(wp_unslash($_GET['amode'])) : 'shipping';
    if (!in_array($mode, array('shipping','billing'), true)) $mode = 'shipping';

    $shipping_address = wc_get_account_formatted_address('shipping');
    $billing_address = wc_get_account_formatted_address('billing');

    $shipping_lines = $shipping_address ? array_map('trim', preg_split('/<br\s*\/?\s*>/i', wp_strip_all_tags($shipping_address))) : array();
    $billing_lines = $billing_address ? array_map('trim', preg_split('/<br\s*\/?\s*>/i', wp_strip_all_tags($billing_address))) : array();

    $base = wc_get_account_endpoint_url('edit-address');
    $mode_url = function($m) use ($base){ return esc_url(add_query_arg(array('amode'=>$m), $base)); };
    $edit_shipping = wc_get_endpoint_url('edit-address/shipping', '', wc_get_page_permalink('myaccount'));
    $edit_billing = wc_get_endpoint_url('edit-address/billing', '', wc_get_page_permalink('myaccount'));

    echo '<section class="dpt-addresses-ref">';
    echo '<div class="dpt-addresses-ref__main">';
    echo '<header class="dpt-addresses-ref__head"><h2>Адреса</h2><p>Управляйте своими адресами доставки и платежными реквизитами</p></header>';

    echo '<div class="dpt-addresses-switch">';
    echo '<a class="dpt-switch'.($mode==='shipping'?' is-active':'').'" href="'.$mode_url('shipping').'">Адреса доставки</a>';
    echo '<a class="dpt-switch'.($mode==='billing'?' is-active':'').'" href="'.$mode_url('billing').'">Платежные реквизиты</a>';
    echo '</div>';

    echo '<div class="dpt-addresses-cards">';

    if ($mode === 'shipping') {
        $has = !empty(array_filter($shipping_lines));
        echo '<article class="dpt-addr-card">';
        echo '<div class="dpt-addr-card__top"><span class="dpt-tag">Основной</span><small>Адрес доставки</small></div>';
        echo '<h3>Офис / Склад</h3>';
        if ($has) {
            echo '<div class="dpt-addr-lines">';
            foreach ($shipping_lines as $ln) if ($ln!=='') echo '<p>'.esc_html($ln).'</p>';
            echo '</div>';
        } else {
            echo '<div class="dpt-addr-lines"><p>Адрес доставки еще не заполнен.</p></div>';
        }
        echo '<div class="dpt-addr-actions"><a class="dpt-ghost-btn" href="'.esc_url($edit_shipping).'">Редактировать</a></div>';
        echo '</article>';

        echo '<article class="dpt-addr-card dpt-addr-card--empty">';
        echo '<div class="dpt-plus">+</div><h3>Добавить адрес</h3><p>Добавьте новый адрес доставки для более удобного оформления заказов.</p>';
        echo '<a class="dpt-orange-btn" href="'.esc_url($edit_shipping).'">Добавить адрес</a>';
        echo '</article>';
    } else {
        $has = !empty(array_filter($billing_lines));
        echo '<article class="dpt-addr-card">';
        echo '<div class="dpt-addr-card__top"><span class="dpt-tag dpt-tag--blue">Юр. данные</span><small>Платежные реквизиты</small></div>';
        echo '<h3>Реквизиты</h3>';
        if ($has) {
            echo '<div class="dpt-addr-lines">';
            foreach ($billing_lines as $ln) if ($ln!=='') echo '<p>'.esc_html($ln).'</p>';
            echo '</div>';
        } else {
            echo '<div class="dpt-addr-lines"><p>Платежные реквизиты еще не заполнены.</p></div>';
        }
        echo '<div class="dpt-addr-actions"><a class="dpt-ghost-btn" href="'.esc_url($edit_billing).'">Редактировать</a></div>';
        echo '</article>';

        echo '<article class="dpt-addr-card dpt-addr-card--empty">';
        echo '<div class="dpt-plus">+</div><h3>Добавить реквизиты</h3><p>Укажите реквизиты для счета и удобного оформления документов.</p>';
        echo '<a class="dpt-orange-btn" href="'.esc_url($edit_billing).'">Добавить реквизиты</a>';
        echo '</article>';
    }

    echo '</div>';

    echo '<section class="dpt-addr-note"><strong>Как используется адрес?</strong><p>Адреса доступны при оформлении заказа. Вы можете добавить несколько адресов и выбрать нужный при оформлении.</p></section>';

    echo '</div>';

    echo '<aside class="dpt-addresses-ref__aside">';
    echo '<section class="dpt-filter-card"><h3>Полезная информация</h3><ul class="dpt-side-list"><li><strong>Как изменить адрес?</strong><span>Нажмите «Редактировать», чтобы обновить данные.</span></li><li><strong>Как удалить адрес?</strong><span>Адрес можно заменить, если он больше не используется.</span></li><li><strong>Платежные реквизиты</strong><span>Реквизиты нужны для счетов и оформления документов.</span></li></ul></section>';
    echo '<section class="dpt-filter-card"><h3>Быстрые действия</h3><div class="dpt-side-actions"><a href="'.esc_url(home_url('/catalog/')).'">Перейти в каталог</a><a href="'.esc_url(home_url('/my-account/orders/')).'">Мои заказы</a><a href="'.esc_url(home_url('/my-account/downloads/')).'">Запросить КП</a><a href="tel:+79630844786">Связаться с менеджером</a></div></section>';
    echo '</aside>';

    echo '</section>';
}, 20);

add_action('wp_head', function(){
    if (!function_exists('is_account_page') || !is_account_page() || !is_user_logged_in()) return;
    if (!function_exists('is_wc_endpoint_url') || !is_wc_endpoint_url('edit-address')) return;
    ?>
    <style id="dpt-addresses-ref-css">
    .woocommerce-account .dpt-addresses-ref{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:16px;align-items:start}
    .woocommerce-account .dpt-addresses-ref__head{background:#fff;border:1px solid rgba(15,31,53,.08);border-radius:12px;padding:22px 24px}
    .woocommerce-account .dpt-addresses-ref__head h2{margin:0;color:#13233a;font-size:44px;line-height:1;font-weight:900}
    .woocommerce-account .dpt-addresses-ref__head p{margin:8px 0 0;color:#5b6d86;font-size:15px}
    .woocommerce-account .dpt-addresses-switch{display:flex;gap:10px;margin-top:12px;flex-wrap:wrap}
    .woocommerce-account .dpt-switch{height:38px;padding:0 14px;border-radius:10px;display:inline-flex;align-items:center;background:#fff;border:1px solid rgba(15,31,53,.08);color:#4f6078;text-decoration:none;font-size:13px;font-weight:800}
    .woocommerce-account .dpt-switch.is-active{background:#ff8a00;color:#fff;border-color:#ff8a00}
    .woocommerce-account .dpt-addresses-cards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin-top:12px}
    .woocommerce-account .dpt-addr-card{background:#fff;border:1px solid rgba(15,31,53,.08);border-radius:12px;padding:18px;box-shadow:0 8px 20px rgba(15,31,53,.04);display:grid;gap:12px;align-content:start;min-height:310px}
    .woocommerce-account .dpt-addr-card__top{display:flex;justify-content:space-between;align-items:center;gap:10px}.woocommerce-account .dpt-addr-card__top small{color:#62728a;font-size:12px}
    .woocommerce-account .dpt-tag{display:inline-flex;height:24px;padding:0 10px;border-radius:999px;background:#dcf6e7;color:#0f8e4a;font-size:11px;font-weight:800;align-items:center}
    .woocommerce-account .dpt-tag--blue{background:#e8efff;color:#3b5fb4}
    .woocommerce-account .dpt-addr-card h3{margin:0;color:#13233a;font-size:30px;line-height:1.1;font-weight:900}
    .woocommerce-account .dpt-addr-lines p{margin:0 0 6px;color:#223954;font-size:14px;line-height:1.45}
    .woocommerce-account .dpt-addr-actions{margin-top:auto;display:flex;gap:8px}
    .woocommerce-account .dpt-addr-card--empty{place-items:center;text-align:center}.woocommerce-account .dpt-plus{width:54px;height:54px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:#edf3ff;color:#4566af;font-size:30px;font-weight:700}
    .woocommerce-account .dpt-addr-card--empty h3{font-size:30px}.woocommerce-account .dpt-addr-card--empty p{margin:0;color:#5d6f88;font-size:13px;max-width:280px}
    .woocommerce-account .dpt-addr-note{margin-top:12px;background:#eef3ff;border:1px solid #d8e2ff;border-radius:12px;padding:14px 16px;display:grid;gap:6px}
    .woocommerce-account .dpt-addr-note strong{font-size:16px;color:#203b69}.woocommerce-account .dpt-addr-note p{margin:0;color:#3f567a;font-size:13px;line-height:1.45}
    @media(max-width:1200px){.woocommerce-account .dpt-addresses-ref{grid-template-columns:1fr}.woocommerce-account .dpt-addresses-ref__aside{display:grid;grid-template-columns:1fr 1fr;gap:12px}}
    @media(max-width:900px){.woocommerce-account .dpt-addresses-cards{grid-template-columns:1fr}.woocommerce-account .dpt-addresses-ref__aside{grid-template-columns:1fr}.woocommerce-account .dpt-addr-card h3{font-size:24px}}
    </style>
    <?php
}, 100120);


/* DPT_ACCOUNT_ADDRESSES_ASIDE_FIX_20260602 */
add_action('wp_head', function(){
    if (!function_exists('is_account_page') || !is_account_page() || !is_user_logged_in()) return;
    if (!function_exists('is_wc_endpoint_url') || !is_wc_endpoint_url('edit-address')) return;
    ?>
    <style id="dpt-addresses-aside-fix-css">
    .woocommerce-account .dpt-addresses-ref__aside{display:grid;gap:12px;align-content:start}
    .woocommerce-account .dpt-addresses-ref__aside .dpt-filter-card{background:#fff;border:1px solid rgba(15,31,53,.08);border-radius:12px;padding:16px;box-shadow:0 8px 20px rgba(15,31,53,.04)}
    .woocommerce-account .dpt-addresses-ref__aside .dpt-filter-card h3{margin:0 0 10px;color:#13233a;font-size:20px;line-height:1.2;font-weight:900}
    .woocommerce-account .dpt-addresses-ref__aside .dpt-side-list{list-style:none;margin:0;padding:0;display:grid;gap:14px}
    .woocommerce-account .dpt-addresses-ref__aside .dpt-side-list li{display:grid;gap:4px}
    .woocommerce-account .dpt-addresses-ref__aside .dpt-side-list strong{display:block;color:#13233a;font-size:15px;line-height:1.25}
    .woocommerce-account .dpt-addresses-ref__aside .dpt-side-list span{display:block;color:#5d6f88;font-size:13px;line-height:1.45}
    .woocommerce-account .dpt-addresses-ref__aside .dpt-side-actions{display:grid;gap:8px}
    .woocommerce-account .dpt-addresses-ref__aside .dpt-side-actions a{height:40px;border:1px solid rgba(15,31,53,.12);border-radius:8px;padding:0 12px;display:flex;align-items:center;justify-content:space-between;text-decoration:none!important;color:#223954!important;font-size:13px;font-weight:700;background:#fff}
    .woocommerce-account .dpt-addresses-ref__aside .dpt-side-actions a:after{content:'→';color:#5d6f88}
    </style>
    <?php
}, 100121);


/* DPT_ACCOUNT_PROFILE_REF_20260602 */
add_action('wp', function () {
    if (function_exists('is_account_page') && is_account_page()) {
        remove_action('woocommerce_account_edit-account_endpoint', 'woocommerce_account_edit_account');
    }
}, 999);

add_action('woocommerce_save_account_details', function($user_id){
    $fields = array('dpt_phone','dpt_company','dpt_position','dpt_inn','dpt_note','dpt_newsletter');
    foreach ($fields as $f) {
        if ($f === 'dpt_newsletter') {
            update_user_meta($user_id, $f, isset($_POST[$f]) ? '1' : '0');
            continue;
        }
        if (isset($_POST[$f])) {
            update_user_meta($user_id, $f, sanitize_text_field(wp_unslash($_POST[$f])));
        }
    }
}, 20);

add_action('woocommerce_account_edit-account_endpoint', function(){
    if (!is_user_logged_in()) return;
    $u = wp_get_current_user();
    $uid = $u->ID;

    $phone = get_user_meta($uid, 'dpt_phone', true);
    if (!$phone) $phone = get_user_meta($uid, 'billing_phone', true);
    $company = get_user_meta($uid, 'dpt_company', true);
    if (!$company) $company = get_user_meta($uid, 'billing_company', true);
    $position = get_user_meta($uid, 'dpt_position', true);
    $inn = get_user_meta($uid, 'dpt_inn', true);
    $note = get_user_meta($uid, 'dpt_note', true);
    $newsletter = get_user_meta($uid, 'dpt_newsletter', true) === '1';

    echo '<section class="dpt-profile-ref">';
    echo '<div class="dpt-profile-ref__main">';

    echo '<header class="dpt-profile-ref__head"><h2>Анкета</h2><p>Управляйте своими личными данными и настройками аккаунта</p></header>';

    echo '<div class="dpt-profile-tabs">';
    echo '<a class="dpt-switch is-active" href="#">Личные данные</a>';
    echo '<a class="dpt-switch" href="#pwd">Сменить пароль</a>';
    echo '<a class="dpt-switch" href="#notify">Настройки уведомлений</a>';
    echo '</div>';

    echo '<form class="dpt-profile-form" method="post">';
    echo '<div class="dpt-form-grid">';

    echo '<label>Имя *<input type="text" name="account_first_name" value="'.esc_attr($u->first_name).'" required></label>';
    echo '<label>Фамилия<input type="text" name="account_last_name" value="'.esc_attr($u->last_name).'"></label>';

    echo '<label>Отображаемое имя *<input type="text" name="account_display_name" value="'.esc_attr($u->display_name).'" required></label>';
    echo '<label>Email *<input type="email" name="account_email" value="'.esc_attr($u->user_email).'" required></label>';

    echo '<label>Телефон<input type="text" name="dpt_phone" value="'.esc_attr($phone).'"></label>';
    echo '<label>Компания<input type="text" name="dpt_company" value="'.esc_attr($company).'"></label>';

    echo '<label>Должность<input type="text" name="dpt_position" value="'.esc_attr($position).'"></label>';
    echo '<label>ИНН<input type="text" name="dpt_inn" value="'.esc_attr($inn).'"></label>';

    echo '<label class="dpt-form-full">О себе / комментарий<textarea name="dpt_note" rows="4" placeholder="Укажите дополнительную информацию о вашей компании или пожелания к заказам...">'.esc_textarea($note).'</textarea></label>';

    echo '<fieldset id="pwd" class="dpt-password-box dpt-form-full"><legend>Смена пароля</legend>';
    echo '<label>Текущий пароль<input type="password" name="password_current" autocomplete="off"></label>';
    echo '<label>Новый пароль<input type="password" name="password_1" autocomplete="off"></label>';
    echo '<label>Повторите новый пароль<input type="password" name="password_2" autocomplete="off"></label>';
    echo '</fieldset>';

    echo '<label id="notify" class="dpt-check dpt-form-full"><input type="checkbox" name="dpt_newsletter" value="1" '.checked($newsletter, true, false).'> Получать новости и специальные предложения</label>';

    echo '</div>';

    wp_nonce_field('save_account_details', 'save-account-details-nonce');
    echo '<input type="hidden" name="action" value="save_account_details">';
    echo '<div class="dpt-form-actions"><button type="submit" class="dpt-orange-btn">Сохранить изменения</button><button type="reset" class="dpt-ghost-btn">Сбросить</button></div>';
    echo '</form>';

    echo '</div>';

    echo '<aside class="dpt-profile-ref__aside">';
    echo '<section class="dpt-filter-card"><h3>Информация об аккаунте</h3>';
    echo '<div class="dpt-user-badge">'.esc_html(strtoupper(mb_substr($u->display_name ?: $u->user_login,0,1))).'</div>';
    echo '<ul class="dpt-side-list"><li><strong>Логин</strong><span>'.esc_html($u->user_login).'</span></li><li><strong>Email</strong><span>'.esc_html($u->user_email).'</span></li><li><strong>Статус</strong><span><span class="dpt-status-pill dpt-status--done">Активен</span></span></li><li><strong>Дата регистрации</strong><span>'.esc_html(date_i18n('d.m.Y', strtotime($u->user_registered))).'</span></li><li><strong>Последний вход</strong><span>Сегодня</span></li></ul></section>';
    echo '<section class="dpt-filter-card"><h3>Подсказка</h3><p>Обновляйте информацию в анкете, чтобы мы могли делать для вас более точные предложения и рекомендации.</p></section>';
    echo '</aside>';

    echo '</section>';
}, 20);

add_action('wp_head', function(){
    if (!function_exists('is_account_page') || !is_account_page() || !is_user_logged_in()) return;
    if (!function_exists('is_wc_endpoint_url') || !is_wc_endpoint_url('edit-account')) return;
    ?>
    <style id="dpt-profile-ref-css">
    .woocommerce-account .dpt-profile-ref{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:16px;align-items:start}
    .woocommerce-account .dpt-profile-ref__head{background:#fff;border:1px solid rgba(15,31,53,.08);border-radius:12px;padding:22px 24px}
    .woocommerce-account .dpt-profile-ref__head h2{margin:0;color:#13233a;font-size:44px;line-height:1;font-weight:900}
    .woocommerce-account .dpt-profile-ref__head p{margin:8px 0 0;color:#5b6d86;font-size:15px}
    .woocommerce-account .dpt-profile-tabs{display:flex;gap:10px;margin-top:12px;flex-wrap:wrap}
    .woocommerce-account .dpt-profile-form{margin-top:12px;background:#fff;border:1px solid rgba(15,31,53,.08);border-radius:12px;padding:18px;box-shadow:0 8px 20px rgba(15,31,53,.04)}
    .woocommerce-account .dpt-form-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px 14px}
    .woocommerce-account .dpt-profile-form label{display:grid;gap:6px;color:#314864;font-size:13px;font-weight:700}
    .woocommerce-account .dpt-profile-form input,.woocommerce-account .dpt-profile-form textarea{width:100%;height:42px;border:1px solid rgba(15,31,53,.14);border-radius:8px;padding:0 12px;background:#fff;color:#13233a;font-size:14px}
    .woocommerce-account .dpt-profile-form textarea{height:auto;padding:10px 12px;resize:vertical;min-height:92px}
    .woocommerce-account .dpt-form-full{grid-column:1 / -1}
    .woocommerce-account .dpt-password-box{display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px;border:1px dashed rgba(15,31,53,.16);border-radius:10px;padding:12px}
    .woocommerce-account .dpt-password-box legend{padding:0 6px;font-weight:800;color:#233a58}
    .woocommerce-account .dpt-check{display:flex;align-items:center;gap:10px;font-size:13px;font-weight:700;color:#233a58}.woocommerce-account .dpt-check input{width:16px;height:16px}
    .woocommerce-account .dpt-form-actions{display:flex;gap:10px;margin-top:10px}
    .woocommerce-account .dpt-user-badge{width:56px;height:56px;border-radius:50%;background:#f2e6ff;color:#7f43d8;display:flex;align-items:center;justify-content:center;font-size:26px;font-weight:900;margin-bottom:10px}
    @media(max-width:1200px){.woocommerce-account .dpt-profile-ref{grid-template-columns:1fr}.woocommerce-account .dpt-profile-ref__aside{display:grid;grid-template-columns:1fr 1fr;gap:12px}}
    @media(max-width:900px){.woocommerce-account .dpt-form-grid{grid-template-columns:1fr}.woocommerce-account .dpt-password-box{grid-template-columns:1fr}.woocommerce-account .dpt-profile-ref__aside{grid-template-columns:1fr}}
    </style>
    <?php
}, 100130);

add_action('wp_head', function(){
    if (!function_exists('is_account_page') || !is_account_page() || !is_user_logged_in()) return;
    if (!function_exists('is_wc_endpoint_url') || !is_wc_endpoint_url('rekvizity')) return;
    ?>
    <style id="dpt-rekvizity-ref-css">
    .woocommerce-account .dpt-rekvizity-ref{display:grid;grid-template-columns:minmax(0,1fr) 320px;gap:24px;align-items:start}
    .woocommerce-account .dpt-rekvizity-ref__main{display:grid;gap:20px}
    .woocommerce-account .dpt-rekvizity-ref__head{display:flex;justify-content:space-between;gap:20px;align-items:flex-start;background:#fff;border:1px solid rgba(15,31,53,.08);border-radius:24px;padding:28px 30px;box-shadow:0 18px 40px rgba(15,31,53,.05)}
    .woocommerce-account .dpt-rekvizity-ref__head h2{margin:0;color:#13233a;font-size:54px;line-height:1;font-weight:900}
    .woocommerce-account .dpt-rekvizity-ref__head p{margin:12px 0 0;color:#5d6f88;font-size:16px;line-height:1.6;max-width:760px}
    .woocommerce-account .dpt-rekvizity-ref__head-actions{display:flex;gap:12px;flex-wrap:wrap;justify-content:flex-end}
    .woocommerce-account .dpt-rekvizity-ref__head-actions .dpt-orange-btn,
    .woocommerce-account .dpt-rekvizity-ref__head-actions .dpt-ghost-btn{min-height:48px;padding:0 18px;border-radius:14px;display:inline-flex;align-items:center;gap:10px;font-size:14px;font-weight:800}
    .woocommerce-account .dpt-rekvizity-ref__head-actions .dpt-ghost-btn{border:1px solid rgba(19,35,58,.12);background:#fff;color:#13233a}
    .woocommerce-account .dpt-rekv-section{background:#fff;border:1px solid rgba(15,31,53,.08);border-radius:24px;padding:26px;box-shadow:0 18px 40px rgba(15,31,53,.05);display:grid;gap:18px}
    .woocommerce-account .dpt-rekv-section__title{display:flex;align-items:flex-start;gap:14px}
    .woocommerce-account .dpt-rekv-section__title h3{margin:0;color:#13233a;font-size:30px;line-height:1.15;font-weight:900}
    .woocommerce-account .dpt-rekv-section__title p{margin:6px 0 0;color:#6d7f98;font-size:14px;line-height:1.5}
    .woocommerce-account .dpt-rekv-section__icon{width:42px;height:42px;border-radius:14px;background:#fff3df;color:#ff8a00;display:inline-flex;align-items:center;justify-content:center;font-size:18px;flex:0 0 42px}
    .woocommerce-account .dpt-rekv-cols{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
    .woocommerce-account .dpt-rekv-cols--3{grid-template-columns:repeat(3,minmax(0,1fr))}
    .woocommerce-account .dpt-rekv-field,
    .woocommerce-account .dpt-rekv-action-card{background:#fbfcff;border:1px solid rgba(19,35,58,.08);border-radius:16px;padding:16px 18px;min-height:98px;display:grid;align-content:start}
    .woocommerce-account .dpt-rekv-field__label{display:block;margin:0 0 10px;color:#5d6f88;font-size:12px;font-weight:800;line-height:1.4;text-transform:uppercase;letter-spacing:.04em}
    .woocommerce-account .dpt-rekv-field__value-wrap{display:flex;align-items:flex-start;justify-content:space-between;gap:12px}
    .woocommerce-account .dpt-rekv-field__value{display:block;color:#13233a;font-size:20px;line-height:1.35;font-weight:800;word-break:break-word}
    .woocommerce-account .dpt-rekv-copy{width:34px;height:34px;border-radius:12px;border:1px solid rgba(19,35,58,.1);background:#fff;color:#13233a;display:inline-flex;align-items:center;justify-content:center;flex:0 0 34px}
    .woocommerce-account .dpt-ghost-btn--wide{width:100%;justify-content:center;min-height:52px;padding:0 18px;border-radius:14px;border:1px solid rgba(19,35,58,.12);background:#fff;color:#13233a;font-size:15px;font-weight:800;display:inline-flex;align-items:center;gap:10px}
    .woocommerce-account .dpt-rekv-two-col{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px}
    .woocommerce-account .dpt-rekv-docs{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:14px}
    .woocommerce-account .dpt-rekv-doc{background:#fbfcff;border:1px solid rgba(19,35,58,.08);border-radius:16px;padding:18px 16px;display:grid;gap:12px;align-content:start}
    .woocommerce-account .dpt-rekv-doc__icon{width:40px;height:40px;border-radius:14px;background:#fff;color:#13233a;border:1px solid rgba(19,35,58,.08);display:inline-flex;align-items:center;justify-content:center}
    .woocommerce-account .dpt-rekv-doc h4{margin:0;color:#13233a;font-size:18px;line-height:1.25;font-weight:800}
    .woocommerce-account .dpt-rekv-doc__link{padding:0;border:0;background:transparent;color:#ff8a00;font-size:14px;font-weight:800;display:inline-flex;align-items:center;gap:8px}
    .woocommerce-account .dpt-rekv-quick{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}
    .woocommerce-account .dpt-rekv-quick a,
    .woocommerce-account .dpt-rekv-quick button{min-height:82px;padding:16px;border-radius:16px;border:1px solid rgba(19,35,58,.08);background:#fff;color:#13233a;display:grid;justify-items:center;align-content:center;gap:10px;text-decoration:none;font-size:15px;font-weight:800;text-align:center}
    .woocommerce-account .dpt-rekv-quick i{color:#ff8a00;font-size:20px}
    .woocommerce-account .dpt-rekvizity-ref__aside{display:grid;gap:16px}
    .woocommerce-account .dpt-rekv-help-card{padding:24px 22px;border-radius:22px;background:linear-gradient(180deg,#13233a 0%,#0f1f35 100%);color:#fff;box-shadow:0 18px 40px rgba(15,31,53,.15);display:grid;gap:14px;min-height:280px}
    .woocommerce-account .dpt-rekv-help-card h3{margin:0;font-size:34px;line-height:1.05;font-weight:900;color:#fff}
    .woocommerce-account .dpt-rekv-help-card p{margin:0;color:rgba(255,255,255,.82);font-size:15px;line-height:1.55}
    .woocommerce-account .dpt-rekv-help-card__links{display:grid;gap:10px;margin-top:auto}
    .woocommerce-account .dpt-rekv-help-card__links a{display:inline-flex;align-items:center;gap:10px;color:#fff;text-decoration:none;font-size:16px;font-weight:700}
    .woocommerce-account .dpt-rekv-help-card__links i{color:#ff8a00}
    @media (max-width:1200px){
        .woocommerce-account .dpt-rekvizity-ref{grid-template-columns:1fr}
        .woocommerce-account .dpt-rekvizity-ref__head{flex-direction:column}
        .woocommerce-account .dpt-rekvizity-ref__head-actions{justify-content:flex-start}
    }
    @media (max-width:900px){
        .woocommerce-account .dpt-rekv-cols--3,
        .woocommerce-account .dpt-rekv-two-col,
        .woocommerce-account .dpt-rekv-quick{grid-template-columns:1fr}
        .woocommerce-account .dpt-rekv-docs{grid-template-columns:repeat(2,minmax(0,1fr))}
        .woocommerce-account .dpt-rekvizity-ref__head h2{font-size:40px}
    }
    @media (max-width:640px){
        .woocommerce-account .dpt-rekv-section,
        .woocommerce-account .dpt-rekvizity-ref__head{padding:20px 18px;border-radius:18px}
        .woocommerce-account .dpt-rekv-cols,
        .woocommerce-account .dpt-rekv-docs{grid-template-columns:1fr}
        .woocommerce-account .dpt-rekv-field__value{font-size:18px}
        .woocommerce-account .dpt-rekv-help-card h3{font-size:28px}
    }
    </style>
    <?php
}, 100131);

add_action('wp_footer', function(){
    if (!function_exists('is_account_page') || !is_account_page() || !is_user_logged_in()) return;
    if (!function_exists('is_wc_endpoint_url') || !is_wc_endpoint_url('rekvizity')) return;
    ?>
    <script id="dpt-rekvizity-ref-js">
    (function(){
      function copyText(value){
        if(!value) return;
        if(navigator.clipboard && navigator.clipboard.writeText){
          navigator.clipboard.writeText(value);
          return;
        }
        var area=document.createElement('textarea');
        area.value=value;
        document.body.appendChild(area);
        area.select();
        try{document.execCommand('copy');}catch(e){}
        area.remove();
      }
      document.querySelectorAll('[data-copy]').forEach(function(btn){
        btn.addEventListener('click', function(){
          copyText(btn.getAttribute('data-copy') || '');
        });
      });
      document.querySelectorAll('[data-dpt-download-card]').forEach(function(btn){
        btn.addEventListener('click', function(){
          var content=btn.getAttribute('data-content') || '';
          var filename=btn.getAttribute('data-filename') || 'rekvizity.txt';
          var blob=new Blob([content], {type:'text/plain;charset=utf-8'});
          var url=URL.createObjectURL(blob);
          var link=document.createElement('a');
          link.href=url;
          link.download=filename;
          document.body.appendChild(link);
          link.click();
          link.remove();
          setTimeout(function(){ URL.revokeObjectURL(url); }, 1000);
        });
      });
    })();
    </script>
    <?php
}, 100132);


/* DPT_ACCOUNT_PROFILE_VISUAL_FIX_20260602 */
add_action('wp_head', function(){
    if (!function_exists('is_account_page') || !is_account_page() || !is_user_logged_in()) return;
    if (!function_exists('is_wc_endpoint_url') || !is_wc_endpoint_url('edit-account')) return;
    ?>
    <style id="dpt-profile-visual-fix-css">
    .woocommerce-account .dpt-profile-tabs{display:flex!important;gap:10px!important;flex-wrap:wrap!important;margin-top:12px!important}
    .woocommerce-account .dpt-profile-tabs .dpt-switch{height:38px!important;padding:0 14px!important;border-radius:10px!important;display:inline-flex!important;align-items:center!important;background:#fff!important;border:1px solid rgba(15,31,53,.08)!important;color:#4f6078!important;text-decoration:none!important;font-size:13px!important;font-weight:800!important}
    .woocommerce-account .dpt-profile-tabs .dpt-switch.is-active{background:#ff8a00!important;color:#fff!important;border-color:#ff8a00!important}
    .woocommerce-account .dpt-profile-ref__aside{display:grid!important;gap:12px!important;align-content:start!important}
    .woocommerce-account .dpt-profile-ref__aside .dpt-filter-card{background:#fff!important;border:1px solid rgba(15,31,53,.08)!important;border-radius:12px!important;padding:16px!important;box-shadow:0 8px 20px rgba(15,31,53,.04)!important}
    .woocommerce-account .dpt-profile-ref__aside .dpt-filter-card h3{margin:0 0 10px!important;color:#13233a!important;font-size:20px!important;line-height:1.2!important;font-weight:900!important}
    .woocommerce-account .dpt-profile-ref__aside .dpt-side-list{list-style:none!important;margin:0!important;padding:0!important;display:grid!important;gap:11px!important}
    .woocommerce-account .dpt-profile-ref__aside .dpt-side-list li{display:grid!important;gap:3px!important}
    .woocommerce-account .dpt-profile-ref__aside .dpt-side-list strong{display:block!important;color:#13233a!important;font-size:13px!important;line-height:1.2!important;font-weight:800!important}
    .woocommerce-account .dpt-profile-ref__aside .dpt-side-list span{display:block!important;color:#5d6f88!important;font-size:13px!important;line-height:1.35!important;word-break:break-word!important}
    .woocommerce-account .dpt-profile-ref__aside .dpt-user-badge{width:56px!important;height:56px!important;border-radius:50%!important;background:#f2e6ff!important;color:#7f43d8!important;display:flex!important;align-items:center!important;justify-content:center!important;font-size:26px!important;font-weight:900!important;margin-bottom:10px!important}
    .woocommerce-account .dpt-profile-form .dpt-password-box{margin-top:8px!important}
    .woocommerce-account .dpt-form-actions{display:flex!important;gap:10px!important;flex-wrap:wrap!important;margin-top:10px!important}
    </style>
    <?php
}, 100131);


/* DPT_CART_REF_20260602 */
add_action('woocommerce_before_cart', function(){
    if (!function_exists('is_cart') || !is_cart()) return;
    $count = WC()->cart ? WC()->cart->get_cart_contents_count() : 0;
    $subtotal = WC()->cart ? WC()->cart->get_cart_subtotal() : wc_price(0);
    $free_from = 13600;
    $current = WC()->cart ? (float) WC()->cart->get_subtotal() : 0;
    $progress = min(100, $free_from > 0 ? ($current / $free_from) * 100 : 0);
    $left = max(0, $free_from - $current);

    echo '<section class="dpt-cart-ref-head">';
    echo '<h1>Корзина</h1>';
    echo '<p>В вашей корзине '.esc_html((string)$count).' товаров на сумму '.$subtotal.'</p>';
    echo '<div class="dpt-cart-progress"><div class="dpt-cart-progress__line"><span style="width:'.esc_attr(number_format($progress,2,'.','')).'%"></span></div>';
    if ($left > 0) {
        echo '<small>Добавьте товаров на '.wc_price($left).', чтобы получить бесплатную доставку</small>';
    } else {
        echo '<small>До бесплатной доставки: <strong>достигнуто</strong></small>';
    }
    echo '</div>';
    echo '</section>';
    echo '<section class="dpt-cart-ref-shell">';
    echo '<div class="dpt-cart-ref-main">';
}, 5);

add_action('woocommerce_after_cart', function(){
    if (!function_exists('is_cart') || !is_cart()) return;
    $checkout_url = function_exists('wc_get_checkout_url') ? wc_get_checkout_url() : home_url('/checkout/');
    $account_url = function_exists('wc_get_page_permalink') ? wc_get_page_permalink('myaccount') : home_url('/my-account/');
    $quote_url = add_query_arg('request', 'invoice', $account_url);
    echo '</div>';
    echo '<aside class="dpt-cart-ref-side">';
    echo '<section class="dpt-filter-card dpt-filter-card--request"><h3>Запросить счет</h3><p>Нужен счет или коммерческое предложение? Отправим документы за 5-10 минут.</p><div class="dpt-filter-card__actions"><a class="dpt-filter-card__btn dpt-filter-card__btn--primary" href="'.esc_url($checkout_url).'">Перейти к оформлению</a><a class="dpt-filter-card__btn" href="'.esc_url($quote_url).'">Запросить КП / счет</a></div></section>';
    echo '<section class="dpt-filter-card"><h3>Быстрое оформление</h3><p>Оформите заказ в 1 клик или создайте КП для согласования с менеджером.</p></section>';
    echo '<section class="dpt-filter-card"><h3>Безопасная оплата</h3><p>Мы работаем с юридическими и физическими лицами. Все платежи защищены.</p></section>';
    echo '<section class="dpt-filter-card"><h3>Помощь специалиста</h3><p>Если у вас возникли вопросы, менеджер с радостью вам поможет.</p><a href="tel:+79630844786">Связаться с менеджером</a></section>';
    echo '</aside>';
    echo '</section>';
}, 100);

add_action('wp_head', function(){
    if (!function_exists('is_cart') || !is_cart()) return;
    ?>
    <style id="dpt-cart-ref-css">
    body.woocommerce-cart .dpt-wc-shell{padding-top:34px!important}
    body.woocommerce-cart .dpt-wc-head{display:none!important}
    body.woocommerce-cart .dpt-cart-ref-head{display:grid;gap:10px;margin-bottom:14px}
    body.woocommerce-cart .dpt-cart-ref-head h1{margin:0;color:#13233a;font-size:48px;line-height:1;font-weight:900}
    body.woocommerce-cart .dpt-cart-ref-head p{margin:0;color:#4f6078;font-size:15px}
    body.woocommerce-cart .dpt-cart-progress{display:grid;gap:8px;background:#fff;border:1px solid rgba(15,31,53,.08);border-radius:12px;padding:10px 14px}
    body.woocommerce-cart .dpt-cart-progress__line{height:8px;border-radius:999px;background:#edf1f8;overflow:hidden}
    body.woocommerce-cart .dpt-cart-progress__line span{display:block;height:100%;background:#ff8a00}
    body.woocommerce-cart .dpt-cart-progress small{font-size:12px;color:#4f6078}

    body.woocommerce-cart .dpt-cart-ref-shell{display:grid;grid-template-columns:minmax(0,1fr) 280px;gap:16px;align-items:start}
    body.woocommerce-cart .dpt-cart-ref-main{min-width:0}
    body.woocommerce-cart .woocommerce-cart-form{background:#fff;border:1px solid rgba(15,31,53,.08);border-radius:12px;padding:10px 14px;box-shadow:0 8px 24px rgba(15,31,53,.05)}
    body.woocommerce-cart table.shop_table{border:0!important;margin:0!important}
    body.woocommerce-cart table.shop_table thead th{font-size:12px;color:#5d6e87;font-weight:800;border-bottom:1px solid rgba(15,31,53,.08)!important}
    body.woocommerce-cart table.shop_table td{border-bottom:1px solid rgba(15,31,53,.07)!important;padding:14px 8px!important;color:#13233a}
    body.woocommerce-cart .product-name a{color:#13233a!important;text-decoration:none!important;font-weight:700!important}
    body.woocommerce-cart .product-remove a{width:30px!important;height:30px!important;border:1px solid rgba(15,31,53,.12)!important;border-radius:8px!important;color:#7c8ba0!important;display:flex!important;align-items:center!important;justify-content:center!important}
    body.woocommerce-cart .quantity .qty{height:36px;border-radius:8px;border:1px solid rgba(15,31,53,.14)!important}
    body.woocommerce-cart .actions{padding-top:12px!important}
    body.woocommerce-cart .actions .button,
    body.woocommerce-cart .wc-proceed-to-checkout a.checkout-button,
    body.woocommerce-cart .coupon .button{height:40px!important;border-radius:8px!important;font-size:13px!important;font-weight:800!important}
    body.woocommerce-cart .wc-proceed-to-checkout a.checkout-button{background:#ff8a00!important;color:#fff!important}
    body.woocommerce-cart .actions .button:not(.checkout-button){background:#fff!important;color:#223954!important;border:1px solid rgba(15,31,53,.12)!important}

    body.woocommerce-cart .cart-collaterals{margin-top:14px!important}
    body.woocommerce-cart .cart_totals{width:100%!important;float:none!important;background:#fff;border:1px solid rgba(15,31,53,.08);border-radius:12px;padding:14px;box-shadow:0 8px 20px rgba(15,31,53,.04)}
    body.woocommerce-cart .cart_totals h2{margin:0 0 10px;color:#13233a;font-size:28px;font-weight:900}
    body.woocommerce-cart .cart_totals table{margin:0 0 14px!important}
    body.woocommerce-cart .cart_totals th,body.woocommerce-cart .cart_totals td{padding:10px 0!important;border-bottom:1px solid rgba(15,31,53,.08)!important}
    body.woocommerce-cart .cart_totals .order-total th,body.woocommerce-cart .cart_totals .order-total td{font-size:34px;font-weight:900;color:#13233a}

    body.woocommerce-cart .dpt-cart-ref-side{display:grid;gap:12px;position:sticky;top:16px}
    body.woocommerce-cart .dpt-cart-ref-side .dpt-filter-card{background:#fff;border:1px solid rgba(15,31,53,.08);border-radius:12px;padding:16px;box-shadow:0 8px 20px rgba(15,31,53,.04)}
    body.woocommerce-cart .dpt-cart-ref-side .dpt-filter-card h3{margin:0 0 8px;color:#13233a;font-size:20px;font-weight:900;line-height:1.2}
    body.woocommerce-cart .dpt-cart-ref-side .dpt-filter-card p{margin:0;color:#5d6f88;font-size:13px;line-height:1.45}
    body.woocommerce-cart .dpt-cart-ref-side .dpt-filter-card a{display:inline-flex;margin-top:10px;color:#ff8a00;text-decoration:none;font-size:13px;font-weight:800}
    body.woocommerce-cart .dpt-cart-ref-side .dpt-filter-card__actions{display:grid;gap:8px;margin-top:12px}
    body.woocommerce-cart .dpt-cart-ref-side .dpt-filter-card__btn{display:flex!important;align-items:center!important;justify-content:center!important;min-height:42px!important;padding:0 14px!important;border-radius:10px!important;border:1px solid rgba(15,31,53,.12)!important;background:#fff!important;color:#223954!important;font-size:13px!important;font-weight:800!important;text-decoration:none!important;margin:0!important}
    body.woocommerce-cart .dpt-cart-ref-side .dpt-filter-card__btn--primary{background:#ff8a00!important;border-color:#ff8a00!important;color:#fff!important;box-shadow:0 12px 22px rgba(255,138,0,.22)!important}

    @media(max-width:1200px){
      body.woocommerce-cart .dpt-cart-ref-shell{grid-template-columns:1fr}
      body.woocommerce-cart .dpt-cart-ref-side{position:static;grid-template-columns:repeat(3,minmax(0,1fr))}
    }
    @media(max-width:900px){
      body.woocommerce-cart .dpt-cart-ref-head h1{font-size:38px}
      body.woocommerce-cart .dpt-cart-ref-side{grid-template-columns:1fr}
      body.woocommerce-cart .woocommerce-cart-form{overflow:auto}
      body.woocommerce-cart table.shop_table{min-width:760px}
    }
    </style>
    <?php
}, 100200);


/* DPT_CART_OPACITY_FIX_20260602 */
add_action('wp_head', function(){
    if (!function_exists('is_cart') || !is_cart()) return;
    ?>
    <style id="dpt-cart-opacity-fix-css">
    body.woocommerce-cart #wf-main,
    body.woocommerce-cart #wf-main.wow,
    body.woocommerce-cart #wf-main.fadeInUp,
    body.woocommerce-cart #wf-main .post,
    body.woocommerce-cart #wf-main .post *{
        opacity:1!important; visibility:visible!important; filter:none!important; transform:none!important; animation:none!important;
    }
    </style>
    <?php
}, 100201);


/* DPT_CART_TOTALS_IN_SIDEBAR_20260602 */
add_action('woocommerce_after_cart', function(){
    if (!function_exists('is_cart') || !is_cart()) return;
    if (function_exists('woocommerce_cart_totals')) {
        echo '<section class="dpt-cart-side-totals">';
        woocommerce_cart_totals();
        echo '</section>';
    }
}, 95);

add_action('wp_head', function(){
    if (!function_exists('is_cart') || !is_cart()) return;
    ?>
    <style id="dpt-cart-totals-side-css">
    body.woocommerce-cart .dpt-cart-side-totals .cart_totals{margin:0!important;width:100%!important;float:none!important}
    body.woocommerce-cart .dpt-cart-side-totals .cart_totals h2{font-size:26px!important}
    body.woocommerce-cart .dpt-cart-side-totals .wc-proceed-to-checkout{margin:12px 0 0!important;padding:0!important}
    body.woocommerce-cart .dpt-cart-side-totals .checkout-button{width:100%!important;min-height:42px!important}
    body.woocommerce-cart .dpt-cart-ref-main .cart-collaterals{display:none!important}

    body.woocommerce-cart .woocommerce-cart-form .actions{display:flex!important;align-items:center!important;justify-content:space-between!important;gap:10px!important;flex-wrap:wrap!important}
    body.woocommerce-cart .woocommerce-cart-form .coupon{display:flex!important;gap:8px!important;align-items:center!important;flex-wrap:wrap!important}
    body.woocommerce-cart .woocommerce-cart-form .coupon #coupon_code{min-width:220px!important;height:40px!important;border-radius:8px!important}
    body.woocommerce-cart .woocommerce-cart-form .coupon .button{white-space:nowrap!important;padding:0 14px!important;min-width:150px!important}
    body.woocommerce-cart .woocommerce-cart-form .actions > .button{white-space:nowrap!important;padding:0 14px!important;min-width:170px!important}
    </style>
    <?php
}, 100202);


/* DPT_CART_GRID_ORDER_FIX_20260602 */
add_action('wp_head', function(){
    if (!function_exists('is_cart') || !is_cart()) return;
    ?>
    <style id="dpt-cart-grid-order-fix-css">
    body.woocommerce-cart .dpt-cart-ref-shell{display:grid!important;grid-template-columns:minmax(0,1fr) 280px!important;gap:16px!important;align-items:start!important}
    body.woocommerce-cart .dpt-cart-ref-main{grid-column:1!important;grid-row:1 / span 2!important}
    body.woocommerce-cart .dpt-cart-side-totals{grid-column:2!important;grid-row:1!important}
    body.woocommerce-cart .dpt-cart-ref-side{grid-column:2!important;grid-row:2!important;position:sticky!important;top:12px!important}
    body.woocommerce-cart .dpt-cart-side-totals .cart_totals{background:#fff!important;border:1px solid rgba(15,31,53,.08)!important;border-radius:12px!important;padding:14px!important;box-shadow:0 8px 20px rgba(15,31,53,.04)!important}
    body.woocommerce-cart .dpt-cart-side-totals .cart_totals h2{margin:0 0 10px!important;font-size:24px!important;color:#13233a!important;font-weight:900!important}
    @media(max-width:1200px){
      body.woocommerce-cart .dpt-cart-ref-shell{grid-template-columns:1fr!important}
      body.woocommerce-cart .dpt-cart-ref-main,body.woocommerce-cart .dpt-cart-side-totals,body.woocommerce-cart .dpt-cart-ref-side{grid-column:1!important;grid-row:auto!important}
      body.woocommerce-cart .dpt-cart-ref-side{position:static!important}
    }
    </style>
    <?php
}, 100203);


/* DPT_CART_MOVE_TOTALS_JS_20260602 */
add_action('wp_footer', function(){
    if (!function_exists('is_cart') || !is_cart()) return;
    ?>
    <script id="dpt-cart-move-totals-js">
    document.addEventListener('DOMContentLoaded', function () {
      var side = document.querySelector('.dpt-cart-ref-side');
      var totals = document.querySelector('.dpt-cart-side-totals');
      if (side && totals) {
        side.parentNode.insertBefore(side, totals.nextSibling);
        side.insertAdjacentElement('afterbegin', totals);
      }
    });
    </script>
    <style id="dpt-cart-move-totals-css">
    body.woocommerce-cart .dpt-cart-ref-side .dpt-cart-side-totals{margin-bottom:12px}
    body.woocommerce-cart .dpt-cart-ref-side .dpt-cart-side-totals .cart_totals{margin:0!important}
    </style>
    <?php
}, 99999);


/* DPT_HIDE_PAGE_TITLE_AND_FULLWIDTH_20260602 */
add_action('wp_head', function(){
    ?>
    <style id="dpt-hide-pagetitle-fullwidth-css">
    body.woocommerce-account #wf_pagetitle,
    body.woocommerce-cart #wf_pagetitle{display:none!important;}

    body.woocommerce-account .wf_posts.wf-py-default,
    body.woocommerce-cart .wf_posts.wf-py-default{padding-top:24px!important;}

    body.woocommerce-account .wf_posts>.wf-container,
    body.woocommerce-cart .wf_posts>.wf-container{width:calc(100% - 48px)!important;max-width:1640px!important;}

    body.woocommerce-account #wf-main,
    body.woocommerce-account #wf-main.wf-col-lg-8,
    body.woocommerce-cart #wf-main,
    body.woocommerce-cart #wf-main.wf-col-lg-8{width:100%!important;max-width:100%!important;flex:0 0 100%!important;padding:0!important;}

    body.woocommerce-cart .dpt-wc-container,
    body.woocommerce-account .dpt-wc-container{width:100%!important;max-width:1640px!important;}

    body.woocommerce-cart .dpt-cart-ref-shell{grid-template-columns:minmax(0,1fr) 320px!important;}
    body.woocommerce-cart .dpt-cart-ref-main .woocommerce-cart-form{width:100%!important;}

    @media(max-width:1200px){
      body.woocommerce-account .wf_posts>.wf-container,
      body.woocommerce-cart .wf_posts>.wf-container{width:calc(100% - 24px)!important;}
      body.woocommerce-cart .dpt-cart-ref-shell{grid-template-columns:1fr!important;}
    }
    </style>
    <?php
}, 100300);


/* DPT_CART_RIGHT_COLUMN_READABLE_20260602 */
add_action('wp_head', function(){
    if (!function_exists('is_cart') || !is_cart()) return;
    ?>
    <style id="dpt-cart-right-column-readable-css">
    body.woocommerce-cart .dpt-cart-ref-shell{
        grid-template-columns:minmax(0,1fr) 420px!important;
        gap:18px!important;
    }
    body.woocommerce-cart .dpt-cart-side-totals,
    body.woocommerce-cart .dpt-cart-ref-side{
        width:100%!important;
        min-width:0!important;
    }
    body.woocommerce-cart .dpt-cart-ref-side{
        display:grid!important;
        grid-template-columns:1fr!important;
        gap:12px!important;
        align-content:start!important;
    }
    body.woocommerce-cart .dpt-cart-ref-side .dpt-filter-card,
    body.woocommerce-cart .dpt-cart-side-totals .cart_totals{
        width:100%!important;
        max-width:none!important;
        box-sizing:border-box!important;
    }
    body.woocommerce-cart .dpt-cart-ref-side h3,
    body.woocommerce-cart .dpt-cart-side-totals h2{
        word-break:normal!important;
        overflow-wrap:normal!important;
        hyphens:none!important;
        line-height:1.25!important;
    }
    body.woocommerce-cart .dpt-cart-ref-side p,
    body.woocommerce-cart .dpt-cart-side-totals td,
    body.woocommerce-cart .dpt-cart-side-totals th{
        word-break:normal!important;
        overflow-wrap:anywhere!important;
    }
    body.woocommerce-cart .dpt-cart-side-totals .order-total th,
    body.woocommerce-cart .dpt-cart-side-totals .order-total td{
        font-size:44px!important;
        line-height:1.05!important;
        white-space:nowrap!important;
    }
    body.woocommerce-cart .dpt-cart-side-totals .checkout-button{
        font-size:16px!important;
        min-height:46px!important;
    }
    @media (max-width:1500px){
        body.woocommerce-cart .dpt-cart-ref-shell{grid-template-columns:minmax(0,1fr) 360px!important;}
    }
    @media (max-width:1200px){
        body.woocommerce-cart .dpt-cart-ref-shell{grid-template-columns:1fr!important;}
    }
    </style>
    <?php
}, 100350);


/* DPT_CART_RIGHT_STACK_FIX_20260602 */
add_action('wp_head', function(){
    if (!function_exists('is_cart') || !is_cart()) return;
    ?>
    <style id="dpt-cart-right-stack-fix-css">
    body.woocommerce-cart .dpt-cart-ref-shell{grid-template-columns:minmax(0,1fr) 360px!important;}
    body.woocommerce-cart .dpt-cart-side-totals,
    body.woocommerce-cart .dpt-cart-ref-side{grid-column:2!important;width:100%!important;max-width:360px!important;justify-self:stretch!important}
    body.woocommerce-cart .dpt-cart-ref-side{display:flex!important;flex-direction:column!important;gap:12px!important}
    body.woocommerce-cart .dpt-cart-ref-side > *{width:100%!important}
    body.woocommerce-cart .dpt-cart-side-totals .cart_totals{width:100%!important}
    body.woocommerce-cart .dpt-cart-side-totals .cart_totals table{table-layout:fixed!important;width:100%!important}
    body.woocommerce-cart .dpt-cart-side-totals .cart_totals th,
    body.woocommerce-cart .dpt-cart-side-totals .cart_totals td{white-space:normal!important;word-break:normal!important;overflow-wrap:anywhere!important}
    body.woocommerce-cart .dpt-cart-side-totals .order-total th,
    body.woocommerce-cart .dpt-cart-side-totals .order-total td{font-size:24px!important;line-height:1.15!important;white-space:normal!important}
    body.woocommerce-cart .dpt-cart-side-totals .order-total td strong{display:block!important;max-width:100%!important}
    body.woocommerce-cart .dpt-cart-ref-side .dpt-filter-card h3{font-size:34px!important;line-height:1.1!important;word-break:normal!important}
    body.woocommerce-cart .dpt-cart-ref-side .dpt-filter-card p{font-size:15px!important;line-height:1.45!important}
    @media(max-width:1500px){body.woocommerce-cart .dpt-cart-ref-shell{grid-template-columns:minmax(0,1fr) 330px!important;}body.woocommerce-cart .dpt-cart-side-totals,body.woocommerce-cart .dpt-cart-ref-side{max-width:330px!important}}
    @media(max-width:1200px){body.woocommerce-cart .dpt-cart-ref-shell{grid-template-columns:1fr!important;}body.woocommerce-cart .dpt-cart-side-totals,body.woocommerce-cart .dpt-cart-ref-side{grid-column:1!important;max-width:none!important}}
    </style>
    <?php
}, 100351);


/* DPT_CART_HIDE_SUBTOTAL_ROW_20260602 */
add_action('wp_head', function(){
    if (!function_exists('is_cart') || !is_cart()) return;
    ?>
    <style id="dpt-cart-hide-subtotal-row-css">
    body.woocommerce-cart .dpt-cart-side-totals .cart-subtotal{display:none!important;}
    body.woocommerce-cart .dpt-cart-side-totals .cart_totals .order-total th,
    body.woocommerce-cart .dpt-cart-side-totals .cart_totals .order-total td{border-top:0!important;}
    </style>
    <?php
}, 100352);

/* DPT_CART_ALSO_BUY_BLOCK_20260602 */
add_action('woocommerce_after_cart', function(){
    if (!function_exists('is_cart') || !is_cart() || !WC()->cart) return;

    $ids = array();
    foreach (WC()->cart->get_cart() as $item) {
        if (empty($item['product_id'])) continue;
        $related = wc_get_related_products((int)$item['product_id'], 6);
        if (!empty($related)) $ids = array_merge($ids, $related);
    }
    $ids = array_values(array_unique(array_filter(array_map('absint', $ids))));

    if (empty($ids)) {
        $q = new WP_Query(array(
            'post_type' => 'product',
            'post_status' => 'publish',
            'posts_per_page' => 8,
            'orderby' => 'date',
            'order' => 'DESC',
            'fields' => 'ids',
        ));
        $ids = $q->posts;
        wp_reset_postdata();
    }

    if (empty($ids)) return;

    $ids = array_slice($ids, 0, 6);

    echo '<section class="dpt-cart-also">';
    echo '<div class="dpt-cart-also__head"><h3>С этим товаром покупают</h3><div class="dpt-cart-also__nav"><button type="button" aria-label="Назад">‹</button><button type="button" aria-label="Вперед">›</button></div></div>';
    echo '<div class="dpt-cart-also__row">';

    foreach ($ids as $pid) {
        $product = wc_get_product($pid);
        if (!$product || !$product->is_visible()) continue;
        $thumb = $product->get_image('woocommerce_thumbnail');
        $name = wp_trim_words($product->get_name(), 4, '...');
        $price = $product->get_price_html();
        $add_url = esc_url($product->add_to_cart_url());

        echo '<article class="dpt-also-card">';
        echo '<a class="dpt-also-card__img" href="'.esc_url(get_permalink($pid)).'">'.$thumb.'</a>';
        echo '<a class="dpt-also-card__name" href="'.esc_url(get_permalink($pid)).'">'.esc_html($name).'</a>';
        echo '<div class="dpt-also-card__foot"><span class="dpt-also-card__price">'.$price.'</span><a class="dpt-also-card__buy" href="'.$add_url.'" data-quantity="1">🛒</a></div>';
        echo '</article>';
    }

    echo '</div>';
    echo '<div class="dpt-cart-also__dots"><span class="is-active"></span><span></span><span></span><span></span><span></span></div>';
    echo '</section>';
}, 60);

add_action('wp_head', function(){
    if (!function_exists('is_cart') || !is_cart()) return;
    ?>
    <style id="dpt-cart-also-css">
    body.woocommerce-cart .dpt-cart-also{margin-top:14px;background:#fff;border:1px solid rgba(15,31,53,.08);border-radius:12px;padding:14px;box-shadow:0 8px 20px rgba(15,31,53,.04)}
    body.woocommerce-cart .dpt-cart-also__head{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:10px}
    body.woocommerce-cart .dpt-cart-also__head h3{margin:0;color:#13233a;font-size:18px;line-height:1.2;font-weight:900}
    body.woocommerce-cart .dpt-cart-also__nav{display:flex;gap:6px}
    body.woocommerce-cart .dpt-cart-also__nav button{width:28px;height:28px;border-radius:8px;border:1px solid rgba(15,31,53,.14);background:#fff;color:#4f6078;font-weight:900;cursor:default}
    body.woocommerce-cart .dpt-cart-also__row{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px}
    body.woocommerce-cart .dpt-also-card{border:1px solid rgba(15,31,53,.1);border-radius:10px;padding:10px;background:#fff;display:grid;gap:8px}
    body.woocommerce-cart .dpt-also-card__img{display:flex;align-items:center;justify-content:center;height:58px;text-decoration:none}
    body.woocommerce-cart .dpt-also-card__img img{max-width:56px;max-height:56px;object-fit:contain}
    body.woocommerce-cart .dpt-also-card__name{display:block;text-decoration:none;color:#263d5b;font-size:12px;line-height:1.3;min-height:30px}
    body.woocommerce-cart .dpt-also-card__foot{display:flex;align-items:center;justify-content:space-between;gap:8px}
    body.woocommerce-cart .dpt-also-card__price{color:#13233a;font-size:18px;font-weight:900;line-height:1}
    body.woocommerce-cart .dpt-also-card__buy{width:28px;height:28px;border-radius:8px;border:1px solid #ffd39f;background:#fff;color:#ff8a00;display:flex;align-items:center;justify-content:center;text-decoration:none;font-size:14px}
    body.woocommerce-cart .dpt-cart-also__dots{display:flex;justify-content:center;gap:6px;margin-top:10px}
    body.woocommerce-cart .dpt-cart-also__dots span{width:7px;height:7px;border-radius:50%;background:#d7deea;display:block}
    body.woocommerce-cart .dpt-cart-also__dots span.is-active{background:#ff8a00}
    @media(max-width:1300px){body.woocommerce-cart .dpt-cart-also__row{grid-template-columns:repeat(4,minmax(0,1fr));}}
    @media(max-width:900px){body.woocommerce-cart .dpt-cart-also__row{grid-template-columns:repeat(2,minmax(0,1fr));}}
    </style>
    <?php
}, 100360);


/* DPT_CART_ALSO_SIZE_AND_AUTO_UPDATE_20260602 */
add_action('wp_head', function(){
    if (!function_exists('is_cart') || !is_cart()) return;
    ?>
    <style id="dpt-cart-also-size-fix-css">
    body.woocommerce-cart .dpt-cart-also__row{grid-template-columns:repeat(5,minmax(0,1fr))!important;gap:8px!important}
    body.woocommerce-cart .dpt-also-card{padding:8px!important;border-radius:9px!important}
    body.woocommerce-cart .dpt-also-card__img{height:48px!important}
    body.woocommerce-cart .dpt-also-card__img img{max-width:48px!important;max-height:48px!important}
    body.woocommerce-cart .dpt-also-card__name{font-size:11px!important;min-height:28px!important;line-height:1.25!important}
    body.woocommerce-cart .dpt-also-card__price{font-size:14px!important;line-height:1.1!important}
    body.woocommerce-cart .dpt-also-card__buy{width:24px!important;height:24px!important;font-size:12px!important}
    @media(max-width:1300px){body.woocommerce-cart .dpt-cart-also__row{grid-template-columns:repeat(4,minmax(0,1fr))!important}}
    @media(max-width:900px){body.woocommerce-cart .dpt-cart-also__row{grid-template-columns:repeat(2,minmax(0,1fr))!important}}
    </style>
    <?php
}, 100361);

add_action('wp_footer', function(){
    if (!function_exists('is_cart') || !is_cart()) return;
    ?>
    <script id="dpt-cart-auto-update-js">
    (function(){
      function bindAutoUpdate(){
        var form = document.querySelector('form.woocommerce-cart-form');
        if(!form) return;
        var qty = form.querySelectorAll('input.qty');
        qty.forEach(function(input){
          if(input.dataset.dptBound==='1') return;
          input.dataset.dptBound='1';
          input.addEventListener('change', function(){
            var btn = form.querySelector('button[name="update_cart"], input[name="update_cart"]');
            if(btn){
              if(btn.tagName==='BUTTON') btn.disabled=false;
              btn.click();
            }
          });
        });
      }
      document.addEventListener('DOMContentLoaded', bindAutoUpdate);
      document.body.addEventListener('updated_wc_div', bindAutoUpdate);
      document.body.addEventListener('updated_cart_totals', bindAutoUpdate);
    })();
    </script>
    <?php
}, 100362);


/* DPT_ACCOUNT_CONSOLE_BIGGER_READABLE_20260602 */
add_action('wp_head', function(){
    if (!function_exists('is_account_page') || !is_account_page() || !is_user_logged_in()) return;
    if (function_exists('is_wc_endpoint_url') && (is_wc_endpoint_url('orders') || is_wc_endpoint_url('downloads') || is_wc_endpoint_url('edit-address') || is_wc_endpoint_url('edit-account'))) return;
    ?>
    <style id="dpt-account-console-bigger-readable-css">
    body.woocommerce-account .dpt-wc-container{max-width:1720px!important;}
    body.woocommerce-account .dpt-wc-container>.woocommerce{grid-template-columns:330px minmax(0,1fr)!important;gap:26px!important;}
    body.woocommerce-account .woocommerce>.woocommerce-MyAccount-content{padding:0!important;}

    body.woocommerce-account .dpt-console{gap:24px!important;}
    body.woocommerce-account .dpt-console__top{padding:34px 36px!important;}
    body.woocommerce-account .dpt-console__top h2{font-size:48px!important;line-height:1.05!important;}
    body.woocommerce-account .dpt-console__top p{font-size:24px!important;line-height:1.4!important;}
    body.woocommerce-account .dpt-console__cta{height:52px!important;padding:0 24px!important;font-size:16px!important;}

    body.woocommerce-account .dpt-console__kpi{gap:16px!important;}
    body.woocommerce-account .dpt-kpi{min-height:128px!important;padding:20px!important;}
    body.woocommerce-account .dpt-kpi__label{font-size:15px!important;}
    body.woocommerce-account .dpt-kpi__value{font-size:42px!important;}
    body.woocommerce-account .dpt-kpi__link{font-size:14px!important;}

    body.woocommerce-account .dpt-console-card{padding:26px!important;}
    body.woocommerce-account .dpt-console-card h3{font-size:36px!important;line-height:1.15!important;}
    body.woocommerce-account .dpt-console-card__all{font-size:16px!important;}

    body.woocommerce-account .dpt-orders-table th,
    body.woocommerce-account .dpt-orders-table td{font-size:18px!important;padding:16px!important;}
    body.woocommerce-account .dpt-orders-table th{font-size:16px!important;}
    body.woocommerce-account .dpt-status{font-size:14px!important;height:30px!important;}
    body.woocommerce-account .dpt-order-view{font-size:14px!important;height:38px!important;padding:0 18px!important;}

    body.woocommerce-account .dpt-actions{gap:12px!important;}
    body.woocommerce-account .dpt-action{min-height:82px!important;font-size:16px!important;line-height:1.3!important;}

    body.woocommerce-account .dpt-manager h4{font-size:26px!important;}
    body.woocommerce-account .dpt-manager strong{font-size:20px!important;}
    body.woocommerce-account .dpt-manager p,
    body.woocommerce-account .dpt-manager a{font-size:15px!important;line-height:1.35!important;}

    body.woocommerce-account .woocommerce-MyAccount-navigation:before{font-size:20px!important;padding:20px!important;}
    body.woocommerce-account .woocommerce-MyAccount-navigation a{height:62px!important;font-size:19px!important;padding:0 22px!important;}

    @media(max-width:1400px){
      body.woocommerce-account .dpt-wc-container>.woocommerce{grid-template-columns:300px minmax(0,1fr)!important;}
      body.woocommerce-account .dpt-console__top h2{font-size:40px!important;}
      body.woocommerce-account .dpt-console-card h3{font-size:30px!important;}
      body.woocommerce-account .dpt-orders-table th,body.woocommerce-account .dpt-orders-table td{font-size:16px!important;}
    }
    @media(max-width:1100px){
      body.woocommerce-account .dpt-wc-container>.woocommerce{grid-template-columns:1fr!important;}
      body.woocommerce-account .woocommerce-MyAccount-navigation a{font-size:17px!important;}
      body.woocommerce-account .dpt-console__top h2{font-size:34px!important;}
      body.woocommerce-account .dpt-console__top p{font-size:18px!important;}
    }
    </style>
    <?php
}, 100400);


/* DPT_HOME_CTA_DARK_20260602 */
add_action('wp_head', function(){
    if (!is_front_page()) return;
    ?>
    <style id="dpt-home-cta-dark-css">
    .dpt-section--cta{background:linear-gradient(120deg,#081327 0%,#13233a 55%,#273754 100%)!important;padding:56px 0!important;}
    .dpt-section--cta .dpt-shell{max-width:1460px!important;}
    .dpt-section--cta .dpt-cta-band{background:rgba(255,255,255,.05)!important;border:1px solid rgba(255,255,255,.12)!important;border-radius:22px!important;box-shadow:none!important;padding:36px 34px!important;display:grid!important;grid-template-columns:minmax(0,1fr) auto!important;gap:28px!important;align-items:center!important;}
    .dpt-section--cta .dpt-eyebrow{color:#ff9f17!important;letter-spacing:.12em!important;font-weight:900!important;}
    .dpt-section--cta .dpt-section-head__title{color:#f5f8ff!important;font-size:64px!important;line-height:1.08!important;max-width:920px!important;margin:8px 0 0!important;}
    .dpt-section--cta .dpt-cta-band__actions{display:flex!important;gap:12px!important;align-items:center!important;flex-wrap:wrap!important;justify-content:flex-end!important;}
    .dpt-section--cta .dpt-cta-band__actions .dpt-button{min-height:48px!important;padding:0 24px!important;font-size:16px!important;font-weight:800!important;border-radius:12px!important;}
    .dpt-section--cta .dpt-button--ghost-dark{background:transparent!important;border:1px solid rgba(255,255,255,.3)!important;color:#f3f7ff!important;}
    .dpt-section--cta .dpt-button--surface{background:#0f1f35!important;border:1px solid rgba(255,255,255,.25)!important;color:#f3f7ff!important;}
    @media(max-width:1100px){
      .dpt-section--cta .dpt-cta-band{grid-template-columns:1fr!important;}
      .dpt-section--cta .dpt-section-head__title{font-size:44px!important;}
      .dpt-section--cta .dpt-cta-band__actions{justify-content:flex-start!important;}
    }
    @media(max-width:700px){
      .dpt-section--cta{padding:36px 0!important;}
      .dpt-section--cta .dpt-cta-band{padding:24px 18px!important;border-radius:16px!important;}
      .dpt-section--cta .dpt-section-head__title{font-size:34px!important;}
      .dpt-section--cta .dpt-cta-band__actions{display:grid!important;grid-template-columns:1fr!important;width:100%!important;}
      .dpt-section--cta .dpt-cta-band__actions .dpt-button{width:100%!important;justify-content:center!important;}
    }
    </style>
    <?php
}, 100500);


/* DPT_HOME_CTA_COMPACT_20260602 */
add_action('wp_head', function(){
    if (!is_front_page()) return;
    ?>
    <style id="dpt-home-cta-compact-css">
    .dpt-section--cta{padding:16px 0 22px!important;}
    .dpt-section--cta .dpt-cta-band{padding:22px 28px!important;gap:14px!important;grid-template-columns:minmax(0,1fr) auto!important;border-radius:20px!important;}
    .dpt-section--cta .dpt-section-head__title{font-size:clamp(30px,2.6vw,48px)!important;line-height:1.08!important;max-width:11ch!important;margin:0!important;}
    .dpt-section--cta .dpt-cta-band__actions{gap:10px!important;}
    .dpt-section--cta .dpt-cta-band__actions .dpt-button{min-height:46px!important;padding:10px 20px!important;font-size:16px!important;border-radius:12px!important;}
    @media(max-width:1100px){
      .dpt-section--cta .dpt-section-head__title{font-size:clamp(30px,5.4vw,44px)!important;max-width:none!important;}
      .dpt-section--cta .dpt-cta-band{padding:18px 18px!important;}
    }
    @media(max-width:768px){
      .dpt-section--cta .dpt-cta-band{padding:16px 14px!important;}
      .dpt-section--cta .dpt-section-head__title{font-size:32px!important;}
      .dpt-section--cta .dpt-cta-band__actions .dpt-button{width:100%!important;}
    }
    </style>
    <?php
}, 100501);



/* DPT_PROMOTIONS_PAGE_20260604 */
function dpt_render_promotions_page() {
    $catalog_url = home_url('/catalog/');
    $whatsapp_url = 'https://wa.me/79630844786?text=%D0%9D%D1%83%D0%B6%D0%BD%D0%B0%20%D0%B8%D0%BD%D1%84%D0%BE%D1%80%D0%BC%D0%B0%D1%86%D0%B8%D1%8F%20%D0%BF%D0%BE%20%D0%B0%D0%BA%D1%86%D0%B8%D1%8F%D0%BC';
    $telegram_url = 'https://t.me/share/url?url=https://dpt-chel.ru/sample-page/&text=%D0%98%D0%BD%D1%82%D0%B5%D1%80%D0%B5%D1%81%D1%83%D1%8E%D1%82%20%D0%B0%D0%BA%D1%86%D0%B8%D0%B8';
    $hero_image = 'https://dpt-chel.ru/wp-content/uploads/2026/04/GSK1.jpg';
    $product_1 = 'https://dpt-chel.ru/wp-content/uploads/2026/06/%D0%A1%D0%BD%D0%B8%D0%BC%D0%BE%D0%BA-%D1%8D%D0%BA%D1%80%D0%B0%D0%BD%D0%B0-2026-06-02-004051-300x300.jpg';
    $product_2 = 'https://dpt-chel.ru/wp-content/uploads/2026/06/%D0%A1%D0%BD%D0%B8%D0%BC%D0%BE%D0%BA-%D1%8D%D0%BA%D1%80%D0%B0%D0%BD%D0%B0-2026-06-01-200452-300x300.jpg';
    $product_3 = 'https://dpt-chel.ru/wp-content/uploads/2026/05/%D0%A1%D0%BD%D0%B8%D0%BC%D0%BE%D0%BA-%D1%8D%D0%BA%D1%80%D0%B0%D0%BD%D0%B0-2026-05-31-230019-300x300.jpg';
    $product_4 = 'https://dpt-chel.ru/wp-content/uploads/2026/05/%D0%A1%D0%BD%D0%B8%D0%BC%D0%BE%D0%BA-%D1%8D%D0%BA%D1%80%D0%B0%D0%BD%D0%B0-2026-05-31-221602-300x300.jpg';
    $product_5 = 'https://dpt-chel.ru/wp-content/uploads/2026/04/%D0%A1%D0%BD%D0%B8%D0%BC%D0%BE%D0%BA-%D1%8D%D0%BA%D1%80%D0%B0%D0%BD%D0%B0-%D0%BE%D1%82-2026-04-26-18-47-06.png';

    $promo_cards = array(
        array(
            'badge' => '-15%',
            'title' => 'Скидка 15% на твердосплавные фрезы',
            'text'  => 'На всю линейку производительных фрез для серийной обработки.',
            'date'  => 'Действует до 31.07.2026',
            'image' => $product_1,
        ),
        array(
            'badge' => 'Набор',
            'title' => 'Комплект корпус + пластина по выгодной цене',
            'text'  => 'При покупке корпуса и пластин вместе вы получаете дополнительную скидку.',
            'date'  => 'Действует до 17.07.2026',
            'image' => $product_2,
        ),
        array(
            'badge' => 'Доставка',
            'title' => 'Бесплатная доставка по России',
            'text'  => 'При заказе от 30 000 ₽ доставка до терминала включена.',
            'date'  => 'Постоянная акция',
            'image' => $product_3,
        ),
        array(
            'badge' => '-5%',
            'title' => 'Скидка 5% на фрезерный инструмент',
            'text'  => 'Фрезы и державки для производственных задач и складских закупок.',
            'date'  => 'Действует до 31.07.2026',
            'image' => $product_4,
        ),
    );

    $brand_cards = array('TaeguTec', 'KORLOY', 'ZCC-CT', 'Sandvik Coromant', 'ISCAR', 'Mitsubishi');

    $benefits = array(
        array('icon' => 'far fa-shield-check', 'title' => 'Оригинальная продукция', 'text' => 'Работаем только с проверенными производителями'),
        array('icon' => 'far fa-truck-fast', 'title' => 'Быстрая доставка', 'text' => 'Доставка по всей России и странам СНГ'),
        array('icon' => 'far fa-headset', 'title' => 'Профессиональная поддержка', 'text' => 'Опытные специалисты всегда на связи'),
        array('icon' => 'far fa-arrow-right-arrow-left', 'title' => 'Возврат и обмен', 'text' => 'Упрощённые условия возврата и замены'),
    );

    ob_start();
    ?>
    <section class="dpt-sale-page">
        <div class="dpt-sale-shell">
            <div class="dpt-sale-breadcrumbs">Главная <span>/</span> Акции</div>

            <div class="dpt-sale-top">
                <div class="dpt-sale-top__intro">
                    <h1>Акции и специальные предложения</h1>
                    <p>Следите за актуальными предложениями на твердосплавный инструмент и металлорежущую оснастку.</p>
                </div>
            </div>

            <article class="dpt-sale-hero-card">
                <button type="button" class="dpt-sale-hero-card__arrow dpt-sale-hero-card__arrow--prev" aria-label="Предыдущая акция"><i class="far fa-angle-left"></i></button>
                <div class="dpt-sale-hero-card__copy">
                    <span class="dpt-sale-chip dpt-sale-chip--accent">Главная акция</span>
                    <h2>Скидки на инструмент до 15%</h2>
                    <p>Только до конца месяца на выбранные группы товаров и производственные позиции.</p>
                    <a href="<?php echo esc_url($catalog_url); ?>">Перейти в каталог</a>
                </div>
                <div class="dpt-sale-hero-card__visual">
                    <img src="<?php echo esc_url($hero_image); ?>" alt="Акции на инструмент">
                </div>
                <button type="button" class="dpt-sale-hero-card__arrow dpt-sale-hero-card__arrow--next" aria-label="Следующая акция"><i class="far fa-angle-right"></i></button>
                <div class="dpt-sale-hero-card__dots"><span class="is-active"></span><span></span><span></span><span></span><span></span></div>
            </article>

            <div class="dpt-sale-section-head">
                <h2>Действующие акции</h2>
            </div>

            <div class="dpt-sale-tabs">
                <span class="is-active">Все акции</span>
                <span>Фрезерование</span>
                <span>Точение</span>
                <span>Сверление</span>
                <span>Оснастка</span>
                <span>Измерительный инструмент</span>
                <span>Расходные материалы</span>
            </div>

            <div class="dpt-sale-cards">
                <?php foreach ($promo_cards as $card) : ?>
                    <article class="dpt-sale-promo-card">
                        <span class="dpt-sale-promo-card__badge"><?php echo esc_html($card['badge']); ?></span>
                        <div class="dpt-sale-promo-card__body">
                            <div class="dpt-sale-promo-card__copy">
                                <h3><?php echo esc_html($card['title']); ?></h3>
                                <p><?php echo esc_html($card['text']); ?></p>
                                <span class="dpt-sale-promo-card__date"><i class="far fa-calendar"></i><?php echo esc_html($card['date']); ?></span>
                                <a href="<?php echo esc_url($catalog_url); ?>">Подробнее <span>&rarr;</span></a>
                            </div>
                            <img src="<?php echo esc_url($card['image']); ?>" alt="<?php echo esc_attr($card['title']); ?>">
                        </div>
                    </article>
                <?php endforeach; ?>
            </div>

            <div class="dpt-sale-section-head dpt-sale-section-head--brands">
                <h2>Акции брендов</h2>
            </div>
            <div class="dpt-sale-brands">
                <?php foreach ($brand_cards as $brand) : ?>
                    <article class="dpt-sale-brand-card"><span><?php echo esc_html($brand); ?></span></article>
                <?php endforeach; ?>
            </div>
            <div class="dpt-sale-brand-actions">
                <a href="<?php echo esc_url($catalog_url); ?>">Все бренды</a>
            </div>

            <div class="dpt-sale-bottom">
                <section class="dpt-sale-contact">
                    <h2>Не нашли нужную акцию?</h2>
                    <p>Оставьте заявку, и мы подберём для вас выгодное предложение по фрезам, пластинам, державкам или оснастке.</p>
                    <form class="dpt-sale-contact__form" action="<?php echo esc_url($whatsapp_url); ?>" method="get" target="_blank">
                        <input type="text" name="text" value="Нужна информация по акциям и спецпредложениям" hidden>
                        <div class="dpt-sale-contact__grid">
                            <input type="text" placeholder="Ваше имя">
                            <input type="text" placeholder="Телефон">
                            <input type="email" placeholder="E-mail">
                            <textarea placeholder="Комментарий"></textarea>
                        </div>
                        <button type="submit">Получить предложение</button>
                    </form>
                </section>

                <section class="dpt-sale-bottom-benefits">
                    <?php foreach ($benefits as $benefit) : ?>
                        <article class="dpt-sale-bottom-benefit">
                            <div class="dpt-sale-bottom-benefit__icon"><i class="<?php echo esc_attr($benefit['icon']); ?>"></i></div>
                            <div class="dpt-sale-bottom-benefit__copy">
                                <h3><?php echo esc_html($benefit['title']); ?></h3>
                                <p><?php echo esc_html($benefit['text']); ?></p>
                            </div>
                        </article>
                    <?php endforeach; ?>
                </section>
            </div>

            <div class="dpt-sale-note">
                <p>Акционные предложения обновляются еженедельно. Если нужной позиции нет в блоке, напишите в WhatsApp или Telegram — быстро проверим индивидуальные условия по вашему заказу.</p>
                <div class="dpt-sale-note__links">
                    <a href="<?php echo esc_url($whatsapp_url); ?>" target="_blank" rel="noopener">WhatsApp</a>
                    <a href="<?php echo esc_url($telegram_url); ?>" target="_blank" rel="noopener">Telegram</a>
                </div>
            </div>
        </div>
    </section>
    <?php
    return ob_get_clean();
}

function dpt_render_order_terms_page() {
    $catalog_url = home_url('/catalog/');
    $contacts_url = home_url('/kontakty/');
    $whatsapp_url = 'https://wa.me/79630844786?text=%D0%9D%D1%83%D0%B6%D0%BD%D0%B0%20%D0%BA%D0%BE%D0%BD%D1%81%D1%83%D0%BB%D1%8C%D1%82%D0%B0%D1%86%D0%B8%D1%8F%20%D0%BF%D0%BE%20%D1%83%D1%81%D0%BB%D0%BE%D0%B2%D0%B8%D1%8F%D0%BC%20%D0%B7%D0%B0%D0%BA%D0%B0%D0%B7%D0%B0';
    $telegram_url = 'https://t.me/share/url?url=https://dpt-chel.ru/blog/&text=%D0%9D%D1%83%D0%B6%D0%BD%D0%B0%20%D0%B8%D0%BD%D1%84%D0%BE%D1%80%D0%BC%D0%B0%D1%86%D0%B8%D1%8F%20%D0%BF%D0%BE%20%D1%83%D1%81%D0%BB%D0%BE%D0%B2%D0%B8%D1%8F%D0%BC%20%D0%B7%D0%B0%D0%BA%D0%B0%D0%B7%D0%B0';
    $hero_image = 'https://dpt-chel.ru/wp-content/uploads/2026/05/4158c20cab4adf6f508f74ddf8295488.jpg';
    $nav_items = array(
        'general' => 'Общие положения',
        'checkout' => 'Оформление заказа',
        'confirmation' => 'Подтверждение заказа',
        'prices' => 'Цены и оплата',
        'delivery' => 'Отгрузка и получение',
        'returns' => 'Возврат и обмен',
        'responsibility' => 'Ответственность',
        'contacts' => 'Контакты',
    );
    $cards = array(
        'general' => array(
            'num' => '1',
            'title' => 'Общие положения',
            'icon' => 'far fa-file-lines',
            'items' => array(
                'Настоящие условия описывают порядок оформления, оплаты, отгрузки и возврата товаров, реализуемых на сайте.',
                'Мы работаем с юридическими и физическими лицами, поддерживаем поставки по всей России и СНГ.',
            ),
        ),
        'checkout' => array(
            'num' => '2',
            'title' => 'Оформление заказа',
            'icon' => 'far fa-cart-shopping',
            'items' => array(
                'Заказ можно оформить через сайт, по телефону или через менеджера в WhatsApp / Telegram.',
                'Для оформления нужны наименование товара, количество, реквизиты компании и контактные данные.',
                'Если товара нет на складе, менеджер предложит аналог или согласует срок поставки.',
            ),
        ),
        'confirmation' => array(
            'num' => '3',
            'title' => 'Подтверждение заказа',
            'icon' => 'far fa-circle-check',
            'items' => array(
                'После получения заявки менеджер связывается с вами для подтверждения наличия, цены и сроков.',
                'При необходимости мы отправляем коммерческое предложение, счет или подбор инструмента под задачу.',
            ),
        ),
        'prices' => array(
            'num' => '4',
            'title' => 'Цены и оплата',
            'icon' => 'far fa-circle-dollar',
            'items' => array(
                'Цены на сайте указаны в рублях. Для B2B-клиентов возможна работа по счету и договору поставки.',
                'Оплата осуществляется по безналичному расчету, банковской картой или иным согласованным способом.',
                'Минимальная сумма заказа и условия скидок обсуждаются индивидуально с менеджером.',
            ),
        ),
        'delivery' => array(
            'num' => '5',
            'title' => 'Отгрузка и получение',
            'icon' => 'far fa-truck-fast',
            'items' => array(
                'Отгрузка осуществляется после поступления оплаты или по условиям согласованного договора.',
                'Доставка возможна транспортными компаниями по всей России, самовывоз — по согласованию.',
                'Менеджер заранее сообщает сроки, трек-номер и комплект сопроводительных документов.',
            ),
        ),
        'returns' => array(
            'num' => '6',
            'title' => 'Возврат и обмен',
            'icon' => 'far fa-rotate-left',
            'items' => array(
                'Возврат или обмен товара возможен в случае заводского брака либо ошибки в комплектации.',
                'Заявка на возврат рассматривается индивидуально, с учетом состояния товара и документации.',
            ),
        ),
        'responsibility' => array(
            'num' => '7',
            'title' => 'Ответственность',
            'icon' => 'far fa-shield-check',
            'items' => array(
                'Мы несем ответственность за качество товара, соответствие спецификации и полноту поставки.',
                'Покупатель отвечает за корректность реквизитов, выбранных позиций и условий эксплуатации инструмента.',
            ),
        ),
        'contacts' => array(
            'num' => '8',
            'title' => 'Контакты',
            'icon' => 'far fa-phone',
            'items' => array(
                '+7 (963) 084-47-86',
                'info@dpt-chel.ru',
                'г. Челябинск, ул. Линейная, д. 96, офис 305',
            ),
        ),
    );

    ob_start();
    ?>
    <section class="dpt-terms-page">
        <div class="dpt-terms-shell">
            <aside class="dpt-terms-sidebar">
                <div class="dpt-terms-nav">
                    <strong>Условия заказа</strong>
                    <ol>
                        <?php $index = 0; foreach ($nav_items as $key => $label) : $index++; ?>
                            <li class="<?php echo 1 === $index ? 'is-active' : ''; ?>"><a href="#<?php echo esc_attr($key); ?>"><?php echo esc_html($label); ?></a></li>
                        <?php endforeach; ?>
                    </ol>
                </div>
                <div class="dpt-terms-help">
                    <h3>Нужна помощь?</h3>
                    <p>Наши менеджеры всегда на связи и помогут с заказом, подбором инструмента и документами.</p>
                    <div class="dpt-terms-help__links">
                        <a href="<?php echo esc_url($whatsapp_url); ?>" target="_blank" rel="noopener"><i class="fab fa-whatsapp"></i>WhatsApp</a>
                        <a href="<?php echo esc_url($telegram_url); ?>" target="_blank" rel="noopener"><i class="fab fa-telegram-plane"></i>Telegram</a>
                        <a href="tel:+79630844786"><i class="far fa-phone"></i>+7 (963) 084-47-86</a>
                        <a href="mailto:info@dpt-chel.ru"><i class="far fa-envelope"></i>info@dpt-chel.ru</a>
                    </div>
                </div>
            </aside>

            <div class="dpt-terms-main">
                <div class="dpt-terms-hero">
                    <div class="dpt-terms-hero__copy">
                        <div class="dpt-terms-breadcrumbs">Главная <span>/</span> Условия заказа</div>
                        <h1>Условия заказа</h1>
                        <p>Ознакомьтесь с основными условиями оформления и выполнения заказов в компании D&amp;P Tools.</p>
                    </div>
                    <div class="dpt-terms-hero__visual">
                        <img src="<?php echo esc_url($hero_image); ?>" alt="Инструмент и оснастка D&P Tools">
                    </div>
                </div>

                <div class="dpt-terms-cards">
                    <?php foreach ($cards as $key => $card) : ?>
                        <article id="<?php echo esc_attr($key); ?>" class="dpt-terms-card">
                            <div class="dpt-terms-card__icon">
                                <i class="<?php echo esc_attr($card['icon']); ?>"></i>
                            </div>
                            <div class="dpt-terms-card__body">
                                <div class="dpt-terms-card__head"><span><?php echo esc_html($card['num']); ?>.</span> <?php echo esc_html($card['title']); ?></div>
                                <ul>
                                    <?php foreach ($card['items'] as $item) : ?>
                                        <li><?php echo esc_html($item); ?></li>
                                    <?php endforeach; ?>
                                </ul>
                            </div>
                        </article>
                    <?php endforeach; ?>
                </div>

                <div class="dpt-terms-contact-bar">
                    <a href="tel:+79630844786"><i class="far fa-phone"></i>+7 (963) 084-47-86</a>
                    <a href="mailto:info@dpt-chel.ru"><i class="far fa-envelope"></i>info@dpt-chel.ru</a>
                    <a href="<?php echo esc_url($contacts_url); ?>"><i class="far fa-location-dot"></i>г. Челябинск, ул. Линейная, д. 96, офис 305</a>
                </div>
            </div>
        </div>
    </section>
    <?php
    return ob_get_clean();
}

function dpt_render_brands_page() {
    $catalog_url   = home_url('/catalog/');
    $contacts_url  = home_url('/kontakty/');
    $hero_image    = 'https://dpt-chel.ru/wp-content/uploads/2026/05/4158c20cab4adf6f508f74ddf8295488.jpg';
    $brands = array(
        array('name' => 'TaeguTec', 'slug' => 'taegutec', 'desc' => 'Корейский производитель твердосплавных пластин, фрез и токарной оснастки.', 'color' => '#00a6c7'),
        array('name' => 'KORLOY', 'slug' => 'korloy', 'desc' => 'Инструмент для точения, фрезерования и сверления для серийного производства.', 'color' => '#2448b7'),
        array('name' => 'ZCC-CT', 'slug' => 'zccct', 'desc' => 'Китайский бренд твердосплавного инструмента и оснастки для ЧПУ.', 'color' => '#4c596f'),
        array('name' => 'Sandvik Coromant', 'slug' => 'sandvik', 'desc' => 'Премиальные решения для металлообработки и высокоскоростного резания.', 'color' => '#ff8a00'),
        array('name' => 'ISCAR', 'slug' => 'iscar', 'desc' => 'Израильский производитель пластин, державок и фрезерного инструмента.', 'color' => '#2c4bd3'),
        array('name' => 'Mitsubishi Materials', 'slug' => 'mitsubishi', 'desc' => 'Надёжный японский инструмент для сложных производственных задач.', 'color' => '#2b2b2b'),
        array('name' => 'Kennametal', 'slug' => 'kennametal', 'desc' => 'Оснастка и инструмент для тяжёлой механообработки и универсальных станков.', 'color' => '#f1b800'),
        array('name' => 'Walter', 'slug' => 'walter', 'desc' => 'Немецкие решения для фрезерования, сверления и токарной обработки.', 'color' => '#6e3ce8'),
    );
    $benefits = array(
        array('icon' => 'far fa-badge-check', 'title' => 'Оригинальная продукция', 'text' => 'Поставляем инструмент только от проверенных производителей.'),
        array('icon' => 'far fa-grid-2', 'title' => 'Широкий ассортимент', 'text' => 'Пластины, державки, фрезы, оснастка и расходные материалы.'),
        array('icon' => 'far fa-headset', 'title' => 'Техническая поддержка', 'text' => 'Помогаем подобрать инструмент под задачу и режимы резания.'),
        array('icon' => 'far fa-shield-check', 'title' => 'Гарантия качества', 'text' => 'Вся продукция сертифицирована и идёт с сопровождением.'),
    );

    ob_start();
    ?>
    <section class="dpt-brands-page">
        <div class="dpt-brands-shell">
            <div class="dpt-brands-breadcrumbs">Главная <span>/</span> Бренды</div>
            <div class="dpt-brands-hero">
                <div class="dpt-brands-hero__copy">
                    <h1>Бренды</h1>
                    <p>Мы работаем только с проверенными производителями, чтобы гарантировать высокое качество инструмента и надёжность в работе.</p>
                </div>
            </div>

            <div class="dpt-brands-benefits">
                <?php foreach ($benefits as $benefit) : ?>
                    <article class="dpt-brands-benefit">
                        <div class="dpt-brands-benefit__icon"><i class="<?php echo esc_attr($benefit['icon']); ?>"></i></div>
                        <div class="dpt-brands-benefit__copy">
                            <h3><?php echo esc_html($benefit['title']); ?></h3>
                            <p><?php echo esc_html($benefit['text']); ?></p>
                        </div>
                    </article>
                <?php endforeach; ?>
            </div>

            <div class="dpt-brands-toolbar">
                <div class="dpt-brands-search"><input type="text" placeholder="Поиск бренда..."></div>
                <div class="dpt-brands-tabs">
                    <span class="is-active">Все бренды</span>
                    <span>Твердосплавный инструмент</span>
                    <span>Оснастка</span>
                    <span>Измерительный инструмент</span>
                    <span>Другое</span>
                </div>
            </div>

            <div class="dpt-brands-grid">
                <?php foreach ($brands as $brand) : ?>
                    <article class="dpt-brands-card">
                        <div class="dpt-brands-card__logo dpt-brands-card__logo--<?php echo esc_attr($brand['slug']); ?>" style="--brand-color:<?php echo esc_attr($brand['color']); ?>">
                            <span><?php echo esc_html($brand['name']); ?></span>
                        </div>
                        <div class="dpt-brands-card__copy">
                            <h3><?php echo esc_html($brand['name']); ?></h3>
                            <p><?php echo esc_html($brand['desc']); ?></p>
                            <a href="<?php echo esc_url($catalog_url); ?>">Перейти в каталог <span>&rarr;</span></a>
                        </div>
                    </article>
                <?php endforeach; ?>
            </div>

            <div class="dpt-brands-cta">
                <div class="dpt-brands-cta__copy">
                    <h2>Не нашли нужный бренд?</h2>
                    <p>Оставьте заявку, и мы проверим наличие, подберём аналог или предложим поставку под задачу вашего производства.</p>
                    <a href="<?php echo esc_url($contacts_url); ?>">Оставить заявку</a>
                </div>
                <div class="dpt-brands-cta__visual">
                    <img src="<?php echo esc_url($hero_image); ?>" alt="Инструмент D&P Tools">
                </div>
            </div>
        </div>
    </section>
    <?php
    return ob_get_clean();
}

function dpt_render_about_page() {
    $catalog_url   = home_url('/catalog/');
    $contacts_url  = home_url('/kontakty/');
    $brands_url    = home_url('/brendy/');
    $hero_image    = 'https://dpt-chel.ru/wp-content/uploads/2026/05/4158c20cab4adf6f508f74ddf8295488.jpg';
    $building_image = 'https://dpt-chel.ru/wp-content/uploads/2026/05/4158c20cab4adf6f508f74ddf8295488.jpg';
    $map_url       = 'https://static-maps.yandex.ru/1.x/?lang=ru_RU&ll=61.4372,55.2158&z=15&l=map&size=650,330&pt=61.4372,55.2158,pm2rdm';
    $why_us = array(
        array('icon' => 'far fa-box-check', 'title' => 'Более 5000 товаров', 'text' => 'В наличии и под заказ на складе и у поставщиков.'),
        array('icon' => 'far fa-badge-check', 'title' => 'Оригинальная продукция', 'text' => 'Работаем только с официальными брендами и дистрибьюторами.'),
        array('icon' => 'far fa-truck-fast', 'title' => 'Быстрая доставка', 'text' => 'Отгрузки по России и странам СНГ через надёжные ТК.'),
        array('icon' => 'far fa-headset', 'title' => 'Техническая поддержка', 'text' => 'Подбираем инструмент под материал, станок и режимы резания.'),
    );
    $assortment = array(
        array('title' => 'Токарные пластины', 'image' => 'https://dpt-chel.ru/wp-content/uploads/2026/05/%D1%84%D0%BE%D1%82%D0%BE-%D0%BF%D0%BB%D0%B0%D1%81%D1%82%D0%B8%D0%BD%D1%8B-%D1%81%D0%B0%D0%B9%D1%82.jpg'),
        array('title' => 'Сверлильный инструмент', 'image' => 'https://dpt-chel.ru/wp-content/uploads/2026/04/GSK1.jpg'),
        array('title' => 'Фрезерный инструмент', 'image' => 'https://dpt-chel.ru/wp-content/uploads/2026/05/4158c20cab4adf6f508f74ddf8295488.jpg'),
        array('title' => 'Мерный инструмент', 'image' => 'https://dpt-chel.ru/wp-content/uploads/2026/04/%D0%A1%D0%BD%D0%B8%D0%BC%D0%BE%D0%BA-%D1%8D%D0%BA%D1%80%D0%B0%D0%BD%D0%B0-%D0%BE%D1%82-2026-04-26-18-47-06.png'),
        array('title' => 'Оснастка для станков', 'image' => 'https://dpt-chel.ru/wp-content/uploads/2026/04/GSK1.jpg'),
        array('title' => 'Резьбонарезной инструмент', 'image' => 'https://dpt-chel.ru/wp-content/uploads/2026/05/%D1%84%D0%BE%D1%82%D0%BE-%D0%BF%D0%BB%D0%B0%D1%81%D1%82%D0%B8%D0%BD%D1%8B-%D1%81%D0%B0%D0%B9%D1%82.jpg'),
        array('title' => 'Измерительный инструмент', 'image' => 'https://dpt-chel.ru/wp-content/uploads/2026/04/%D0%A1%D0%BD%D0%B8%D0%BC%D0%BE%D0%BA-%D1%8D%D0%BA%D1%80%D0%B0%D0%BD%D0%B0-%D0%BE%D1%82-2026-04-26-18-47-06.png'),
    );
    $brand_names = array('TaeguTec', 'KORLOY', 'ZCC-CT', 'Sandvik Coromant', 'ISCAR', 'Mitsubishi');
    $workflow = array(
        array('num' => '1', 'title' => 'Получаем заявку', 'text' => 'Вы оставляете заявку на сайте, в WhatsApp или по телефону.'),
        array('num' => '2', 'title' => 'Подбираем инструмент', 'text' => 'Проверяем задачу, станок, материал и рекомендуем оптимальное решение.'),
        array('num' => '3', 'title' => 'Согласовываем поставку', 'text' => 'Уточняем наличие, срок, документы и удобный способ отгрузки.'),
        array('num' => '4', 'title' => 'Отгружаем товар', 'text' => 'Быстро передаём заказ в доставку или готовим самовывоз.'),
        array('num' => '5', 'title' => 'Сопровождаем заказ', 'text' => 'Остаёмся на связи после поставки и помогаем с повторными заказами.'),
    );
    $bottom_benefits = array(
        array('icon' => 'far fa-badge-check', 'title' => 'Оригинальная продукция', 'text' => 'Работаем с проверенными производителями.'),
        array('icon' => 'far fa-truck-fast', 'title' => 'Быстрая доставка', 'text' => 'Доставка по всей России и странам СНГ.'),
        array('icon' => 'far fa-headset', 'title' => 'Профессиональная поддержка', 'text' => 'Консультация и подбор под задачу.'),
        array('icon' => 'far fa-arrow-rotate-left', 'title' => 'Возврат и обмен', 'text' => 'Решаем вопросы аккуратно и по регламенту.'),
    );

    ob_start();
    ?>
    <section class="dpt-about-page">
        <div class="dpt-about-shell">
            <div class="dpt-about-breadcrumbs">Главная <span>/</span> О компании</div>
            <div class="dpt-about-hero">
                <div class="dpt-about-hero__copy">
                    <h1>О компании</h1>
                    <p>Компания D&amp;P занимается поставками металлорежущего инструмента, оснастки и измерительных решений для производственных предприятий по всей России и странам СНГ.</p>
                </div>
                <div class="dpt-about-hero__visual">
                    <img src="<?php echo esc_url($hero_image); ?>" alt="О компании D&P Tools">
                </div>
            </div>

            <div class="dpt-about-story">
                <div class="dpt-about-story__image">
                    <img src="<?php echo esc_url($building_image); ?>" alt="Производственная экспертиза D&P Tools">
                </div>
                <div class="dpt-about-story__copy">
                    <h2>О компании DPT</h2>
                    <p>Мы комплектуем производства современным инструментом для токарной, фрезерной, сверлильной и комплексной металлообработки. В фокусе — надёжные поставки, точный подбор и сопровождение клиента на каждом этапе заказа.</p>
                    <p>Работаем с серийными предприятиями, ремонтными подразделениями, инструментальными службами и частными заказчиками. Подбираем решения под материал, режимы резания, совместимость со станком и доступный бюджет.</p>
                </div>
            </div>

            <div class="dpt-about-why">
                <h2>Почему выбирают нас</h2>
                <div class="dpt-about-why__grid">
                    <?php foreach ($why_us as $item) : ?>
                        <article class="dpt-about-why__card">
                            <div class="dpt-about-why__icon"><i class="<?php echo esc_attr($item['icon']); ?>"></i></div>
                            <h3><?php echo esc_html($item['title']); ?></h3>
                            <p><?php echo esc_html($item['text']); ?></p>
                        </article>
                    <?php endforeach; ?>
                </div>
            </div>

            <div class="dpt-about-assortment">
                <h2>Наш ассортимент</h2>
                <div class="dpt-about-assortment__grid">
                    <?php foreach ($assortment as $item) : ?>
                        <article class="dpt-about-assortment__card">
                            <img src="<?php echo esc_url($item['image']); ?>" alt="<?php echo esc_attr($item['title']); ?>">
                            <span><?php echo esc_html($item['title']); ?></span>
                        </article>
                    <?php endforeach; ?>
                </div>
            </div>

            <div class="dpt-about-brands">
                <h2>Работаем с лучшими брендами</h2>
                <div class="dpt-about-brands__grid">
                    <?php foreach ($brand_names as $brand) : ?>
                        <article class="dpt-about-brands__card"><span><?php echo esc_html($brand); ?></span></article>
                    <?php endforeach; ?>
                    <a class="dpt-about-brands__all" href="<?php echo esc_url($brands_url); ?>">Все бренды</a>
                </div>
            </div>

            <div class="dpt-about-workflow">
                <h2>Как мы работаем</h2>
                <div class="dpt-about-workflow__grid">
                    <?php foreach ($workflow as $step) : ?>
                        <article class="dpt-about-workflow__card">
                            <span class="dpt-about-workflow__num"><?php echo esc_html($step['num']); ?></span>
                            <h3><?php echo esc_html($step['title']); ?></h3>
                            <p><?php echo esc_html($step['text']); ?></p>
                        </article>
                    <?php endforeach; ?>
                </div>
            </div>

            <div class="dpt-about-contact">
                <div class="dpt-about-contact__form">
                    <h2>Остались вопросы?</h2>
                    <p>Оставьте заявку, и мы свяжемся с вами для консультации, подбора инструмента и подготовки предложения под задачу вашего производства.</p>
                    <form method="post" action="<?php echo esc_url(home_url('/')); ?>">
                        <?php wp_nonce_field('dpt_contact_form', 'dpt_contact_nonce'); ?>
                        <input type="hidden" name="dpt_contact_form_submit" value="1">
                        <input type="hidden" name="dpt_contact_return" value="<?php echo esc_url(home_url('/o-kompanii/')); ?>">
                        <div class="dpt-about-contact__grid">
                            <input type="text" name="dpt_contact_name" placeholder="Ваше имя" required>
                            <input type="text" name="dpt_contact_phone" placeholder="Телефон" required>
                            <input type="email" name="dpt_contact_email" placeholder="E-mail" required>
                            <textarea name="dpt_contact_message" placeholder="Сообщение" required></textarea>
                        </div>
                        <label class="dpt-about-contact__agree"><input type="checkbox" name="dpt_contact_policy" value="1" required>Я согласен с политикой конфиденциальности</label>
                        <button type="submit">Получить консультацию</button>
                    </form>
                </div>
                <div class="dpt-about-contact__aside">
                    <div class="dpt-about-contact__info">
                        <div class="dpt-about-contact__meta">
                            <h3>Наши контакты</h3>
                            <a href="tel:+79630844786">+7 (963) 084-47-86</a>
                            <a href="mailto:info@dpt-chel.ru">info@dpt-chel.ru</a>
                            <p>г. Челябинск,<br>ул. Линейная, д. 96, офис 305</p>
                        </div>
                        <div class="dpt-about-contact__meta dpt-about-contact__meta--compact">
                            <h3>Мы на связи</h3>
                            <p>Пн–Пт: 9:00–18:00</p>
                            <p>WhatsApp, Telegram, e-mail и телефон</p>
                            <a href="<?php echo esc_url($contacts_url); ?>">Открыть страницу контактов</a>
                        </div>
                    </div>
                    <div class="dpt-about-contact__map">
                        <img src="<?php echo esc_url($map_url); ?>" alt="Карта D&P Tools">
                    </div>
                </div>
            </div>

            <div class="dpt-about-bottom-benefits">
                <?php foreach ($bottom_benefits as $benefit) : ?>
                    <article class="dpt-about-bottom-benefit">
                        <div class="dpt-about-bottom-benefit__icon"><i class="<?php echo esc_attr($benefit['icon']); ?>"></i></div>
                        <div class="dpt-about-bottom-benefit__copy">
                            <h3><?php echo esc_html($benefit['title']); ?></h3>
                            <p><?php echo esc_html($benefit['text']); ?></p>
                        </div>
                    </article>
                <?php endforeach; ?>
            </div>
        </div>
    </section>
    <?php
    return ob_get_clean();
}

function dpt_render_blog_page() {
    $promotions_url = home_url('/sample-page/');
    $brands_url     = home_url('/brendy/');
    $about_url      = home_url('/o-kompanii/');
    $terms_url      = home_url('/blog/');
    $contacts_url   = home_url('/kontakty/');
    $support_url    = home_url('/%D0%BF%D0%BE%D0%BC%D0%BE%D1%89%D1%8C-%D0%B8-%D0%BF%D0%BE%D0%B4%D0%B4%D0%B5%D1%80%D0%B6%D0%BA%D0%B0/');
    $hero_image     = 'https://dpt-chel.ru/wp-content/uploads/2026/05/4158c20cab4adf6f508f74ddf8295488.jpg';

    $highlights = array(
        array('title' => 'О компании DPT', 'text' => 'Кто мы, с какими брендами работаем и чем полезны производству.', 'link' => $about_url, 'cta' => 'Открыть', 'image' => $hero_image, 'badge' => 'Компания'),
        array('title' => 'Условия заказа', 'text' => 'Оформление, оплата, отгрузка, обмен и сопровождение заказа.', 'link' => $terms_url, 'cta' => 'Изучить', 'image' => 'https://dpt-chel.ru/wp-content/uploads/2026/04/GSK1.jpg', 'badge' => 'Важно'),
        array('title' => 'Помощь и поддержка', 'text' => 'Ответы на частые вопросы, поддержка, подбор инструмента.', 'link' => $support_url, 'cta' => 'Перейти', 'image' => 'https://dpt-chel.ru/wp-content/uploads/2026/04/%D0%A1%D0%BD%D0%B8%D0%BC%D0%BE%D0%BA-%D1%8D%D0%BA%D1%80%D0%B0%D0%BD%D0%B0-%D0%BE%D1%82-2026-04-26-18-47-06.png', 'badge' => 'Поддержка'),
    );

    $materials = array(
        array('title' => 'Акции и спецпредложения', 'text' => 'Скидки, подарки и выгодные предложения на инструмент и оснастку.', 'link' => $promotions_url, 'cta' => 'Смотреть акции', 'icon' => 'far fa-badge-percent'),
        array('title' => 'Бренды и производители', 'text' => 'TaeguTec, KORLOY, ZCC-CT, Sandvik Coromant и другие бренды.', 'link' => $brands_url, 'cta' => 'Все бренды', 'icon' => 'far fa-award'),
        array('title' => 'Контакты и карта', 'text' => 'Телефон, e-mail, адрес офиса и форма связи с менеджером.', 'link' => $contacts_url, 'cta' => 'Связаться', 'icon' => 'far fa-map-location-dot'),
        array('title' => 'Подбор инструмента', 'text' => 'Помощь в подборе аналогов, сменных пластин и оснастки под задачу.', 'link' => $support_url, 'cta' => 'Запросить подбор', 'icon' => 'far fa-screwdriver-wrench'),
    );

    $info_blocks = array(
        array('icon' => 'far fa-newspaper', 'title' => 'Полезные материалы', 'text' => 'Собираем на одной странице ключевую информацию по работе с D&P Tools.'),
        array('icon' => 'far fa-file-contract', 'title' => 'Документы и условия', 'text' => 'Условия заказа, оплата, доставка и базовые регламенты для клиентов.'),
        array('icon' => 'far fa-headset', 'title' => 'Поддержка и связь', 'text' => 'Показываем, как быстро связаться с менеджером и получить помощь.'),
    );

    ob_start();
    ?>
    <section class="dpt-info-blog-page">
        <div class="dpt-info-blog-shell">
            <div class="dpt-info-blog-breadcrumbs">Главная <span>/</span> Блог</div>

            <div class="dpt-info-blog-hero">
                <div class="dpt-info-blog-hero__copy">
                    <span class="dpt-info-blog-chip">Информационный центр</span>
                    <h1>Блог D&amp;P Tools</h1>
                    <p>Здесь собрана вся ключевая информация по работе с компанией: бренды, условия заказа, поддержка, акции и полезные материалы для клиентов.</p>
                    <div class="dpt-info-blog-hero__actions">
                        <a href="<?php echo esc_url($about_url); ?>">О компании</a>
                        <a href="<?php echo esc_url($support_url); ?>" class="is-secondary">Поддержка</a>
                    </div>
                </div>
                <div class="dpt-info-blog-hero__visual">
                    <img src="<?php echo esc_url($hero_image); ?>" alt="Блог D&P Tools">
                </div>
            </div>

            <div class="dpt-info-blog-topics">
                <?php foreach ($info_blocks as $block) : ?>
                    <article class="dpt-info-blog-topic">
                        <div class="dpt-info-blog-topic__icon"><i class="<?php echo esc_attr($block['icon']); ?>"></i></div>
                        <div class="dpt-info-blog-topic__copy">
                            <h3><?php echo esc_html($block['title']); ?></h3>
                            <p><?php echo esc_html($block['text']); ?></p>
                        </div>
                    </article>
                <?php endforeach; ?>
            </div>

            <div class="dpt-info-blog-section-head">
                <h2>Главные разделы</h2>
                <p>Быстрый переход к самым важным страницам сайта.</p>
            </div>

            <div class="dpt-info-blog-grid dpt-info-blog-grid--featured">
                <?php foreach ($highlights as $card) : ?>
                    <article class="dpt-info-blog-card dpt-info-blog-card--feature">
                        <div class="dpt-info-blog-card__media">
                            <img src="<?php echo esc_url($card['image']); ?>" alt="<?php echo esc_attr($card['title']); ?>">
                        </div>
                        <div class="dpt-info-blog-card__body">
                            <span class="dpt-info-blog-card__badge"><?php echo esc_html($card['badge']); ?></span>
                            <h3><?php echo esc_html($card['title']); ?></h3>
                            <p><?php echo esc_html($card['text']); ?></p>
                            <a href="<?php echo esc_url($card['link']); ?>"><?php echo esc_html($card['cta']); ?></a>
                        </div>
                    </article>
                <?php endforeach; ?>
            </div>

            <div class="dpt-info-blog-section-head">
                <h2>Полезная информация</h2>
                <p>Все основные направления, документы и сервисные страницы в одном месте.</p>
            </div>

            <div class="dpt-info-blog-grid dpt-info-blog-grid--materials">
                <?php foreach ($materials as $card) : ?>
                    <article class="dpt-info-blog-card dpt-info-blog-card--material">
                        <div class="dpt-info-blog-card__icon"><i class="<?php echo esc_attr($card['icon']); ?>"></i></div>
                        <div class="dpt-info-blog-card__body">
                            <h3><?php echo esc_html($card['title']); ?></h3>
                            <p><?php echo esc_html($card['text']); ?></p>
                            <a href="<?php echo esc_url($card['link']); ?>"><?php echo esc_html($card['cta']); ?></a>
                        </div>
                    </article>
                <?php endforeach; ?>
            </div>

            <div class="dpt-info-blog-note">
                <div class="dpt-info-blog-note__copy">
                    <h2>Нужна конкретная информация?</h2>
                    <p>Если вы ищете данные по заказу, бренду, доставке или подбору инструмента, напишите нам. Подскажем, на какую страницу перейти, или сразу поможем с запросом.</p>
                </div>
                <div class="dpt-info-blog-note__actions">
                    <a href="<?php echo esc_url($contacts_url); ?>">Открыть контакты</a>
                    <a href="<?php echo esc_url($support_url); ?>" class="is-secondary">Помощь и поддержка</a>
                </div>
            </div>
        </div>
    </section>
    <?php
    return ob_get_clean();
}

add_action('init', function () {
    if (empty($_POST['dpt_contact_form_submit'])) {
        return;
    }

    $nonce = isset($_POST['dpt_contact_nonce']) ? sanitize_text_field(wp_unslash($_POST['dpt_contact_nonce'])) : '';
    $return_url = isset($_POST['dpt_contact_return']) ? esc_url_raw(wp_unslash($_POST['dpt_contact_return'])) : home_url('/kontakty/');
    if (!$return_url || strpos($return_url, home_url()) !== 0) {
        $return_url = home_url('/kontakty/');
    }

    if (!wp_verify_nonce($nonce, 'dpt_contact_form')) {
        wp_safe_redirect(add_query_arg('dpt_contact_status', 'error', $return_url));
        exit;
    }

    $name      = isset($_POST['dpt_contact_name']) ? sanitize_text_field(wp_unslash($_POST['dpt_contact_name'])) : '';
    $email     = isset($_POST['dpt_contact_email']) ? sanitize_email(wp_unslash($_POST['dpt_contact_email'])) : '';
    $phone     = isset($_POST['dpt_contact_phone']) ? sanitize_text_field(wp_unslash($_POST['dpt_contact_phone'])) : '';
    $message   = isset($_POST['dpt_contact_message']) ? sanitize_textarea_field(wp_unslash($_POST['dpt_contact_message'])) : '';
    $accepted  = !empty($_POST['dpt_contact_policy']);

    if ($name === '' || $email === '' || $phone === '' || $message === '' || !$accepted || !is_email($email)) {
        wp_safe_redirect(add_query_arg('dpt_contact_status', 'invalid', $return_url));
        exit;
    }

    $subject = 'Новая заявка со страницы контактов dpt-chel.ru';
    $body = "Имя: {$name}\nE-mail: {$email}\nТелефон: {$phone}\n\nСообщение:\n{$message}";
    $headers = array('Content-Type: text/plain; charset=UTF-8', 'Reply-To: ' . $name . ' <' . $email . '>');

    wp_mail(get_option('admin_email'), $subject, $body, $headers);
    wp_safe_redirect(add_query_arg('dpt_contact_status', 'sent', $return_url));
    exit;
}, 30);

function dpt_render_contacts_page() {
    $catalog_url = home_url('/catalog/');
    $whatsapp_url = 'https://wa.me/79630844786?text=%D0%9D%D1%83%D0%B6%D0%BD%D0%B0%20%D0%BA%D0%BE%D0%BD%D1%81%D1%83%D0%BB%D1%8C%D1%82%D0%B0%D1%86%D0%B8%D1%8F%20%D0%BF%D0%BE%20%D0%B8%D0%BD%D1%81%D1%82%D1%80%D1%83%D0%BC%D0%B5%D0%BD%D1%82%D1%83';
    $telegram_url = 'https://t.me/dptchel';
    $status = isset($_GET['dpt_contact_status']) ? sanitize_text_field(wp_unslash($_GET['dpt_contact_status'])) : '';
    $map_url = 'https://static-maps.yandex.ru/1.x/?lang=ru_RU&ll=61.4372,55.2158&z=15&l=map&size=650,330&pt=61.4372,55.2158,pm2rdm';
    $items = array(
        array('icon' => 'far fa-location-dot', 'title' => 'Адрес', 'text' => "454007, г. Челябинск,\nул. Линейная, д. 96,\nофис 305", 'meta' => 'Офис и склад'),
        array('icon' => 'far fa-phone', 'title' => 'Телефон', 'text' => '+7 (963) 084-47-86', 'meta' => 'Пн-Пт: 9:00 - 18:00 (МСК)'),
        array('icon' => 'far fa-envelope', 'title' => 'E-mail', 'text' => 'info@dpt-chel.ru', 'meta' => 'Отвечаем в течение 15 минут'),
        array('icon' => 'fab fa-whatsapp', 'title' => 'WhatsApp', 'text' => 'Напишите нам в WhatsApp для быстрого ответа', 'meta' => 'Перейти в чат', 'url' => $whatsapp_url),
        array('icon' => 'fab fa-telegram-plane', 'title' => 'Telegram', 'text' => 'Свяжитесь с нами в Telegram', 'meta' => 'Перейти в чат', 'url' => $telegram_url),
        array('icon' => 'far fa-clock', 'title' => 'Режим работы', 'text' => "Пн-Пт: 9:00 - 18:00\nСб-Вс: выходной", 'meta' => 'На связи в рабочее время'),
    );
    $benefits = array(
        array('icon' => 'far fa-message-lines', 'title' => 'Быстро отвечаем', 'text' => 'Отвечаем на заявки в течение 15 минут'),
        array('icon' => 'far fa-screwdriver-wrench', 'title' => 'Помогаем с подбором', 'text' => 'Подберём инструмент под ваши задачи'),
        array('icon' => 'far fa-truck-fast', 'title' => 'Доставка по всей России', 'text' => 'Работаем с надёжными службами доставки'),
        array('icon' => 'far fa-shield-check', 'title' => 'Гарантия качества', 'text' => 'Только оригинальная продукция'),
    );

    ob_start();
    ?>
    <section class="dpt-contacts-page">
        <div class="dpt-contacts-shell">
            <div class="dpt-contacts-breadcrumbs">Главная <span>/</span> Контакты</div>
            <div class="dpt-contacts-top">
                <div class="dpt-contacts-top__copy">
                    <h1>Контакты</h1>
                    <p>Мы всегда готовы ответить на ваши вопросы, помочь в подборе инструмента и оформить заказ.</p>
                </div>
                <div class="dpt-contacts-top__map">
                    <img src="<?php echo esc_url($map_url); ?>" alt="Карта проезда D&P Tools">
                </div>
            </div>

            <?php if ($status === 'sent') : ?>
                <div class="dpt-contacts-notice dpt-contacts-notice--success">Сообщение отправлено. Мы свяжемся с вами в ближайшее время.</div>
            <?php elseif ($status === 'invalid') : ?>
                <div class="dpt-contacts-notice dpt-contacts-notice--error">Заполните все поля формы и подтвердите согласие с политикой конфиденциальности.</div>
            <?php elseif ($status === 'error') : ?>
                <div class="dpt-contacts-notice dpt-contacts-notice--error">Не удалось отправить сообщение. Попробуйте ещё раз.</div>
            <?php endif; ?>

            <div class="dpt-contacts-grid">
                <div class="dpt-contacts-cards">
                    <?php foreach ($items as $item) : ?>
                        <article class="dpt-contacts-card">
                            <span class="dpt-contacts-card__icon"><i class="<?php echo esc_attr($item['icon']); ?>"></i></span>
                            <div class="dpt-contacts-card__body">
                                <strong><?php echo esc_html($item['title']); ?></strong>
                                <p><?php echo nl2br(esc_html($item['text'])); ?></p>
                                <?php if (!empty($item['url'])) : ?>
                                    <a href="<?php echo esc_url($item['url']); ?>" target="_blank" rel="noopener"><?php echo esc_html($item['meta']); ?></a>
                                <?php else : ?>
                                    <span><?php echo esc_html($item['meta']); ?></span>
                                <?php endif; ?>
                            </div>
                        </article>
                    <?php endforeach; ?>

                    <section class="dpt-contacts-workflow">
                        <h3>Как с нами удобно работать</h3>
                        <div class="dpt-contacts-workflow__grid">
                            <?php foreach ($benefits as $benefit) : ?>
                                <article>
                                    <i class="<?php echo esc_attr($benefit['icon']); ?>"></i>
                                    <strong><?php echo esc_html($benefit['title']); ?></strong>
                                    <p><?php echo esc_html($benefit['text']); ?></p>
                                </article>
                            <?php endforeach; ?>
                        </div>
                    </section>
                </div>

                <div class="dpt-contacts-form-card">
                    <h2>Напишите нам</h2>
                    <form method="post" class="dpt-contacts-form">
                        <input type="hidden" name="dpt_contact_form_submit" value="1">
                        <?php wp_nonce_field('dpt_contact_form', 'dpt_contact_nonce'); ?>
                        <div class="dpt-contacts-form__row dpt-contacts-form__row--split">
                            <input type="text" name="dpt_contact_name" placeholder="Ваше имя *" required>
                            <input type="email" name="dpt_contact_email" placeholder="E-mail *" required>
                        </div>
                        <div class="dpt-contacts-form__row">
                            <input type="text" name="dpt_contact_phone" placeholder="Телефон *" required>
                        </div>
                        <div class="dpt-contacts-form__row">
                            <textarea name="dpt_contact_message" rows="5" placeholder="Сообщение *" required></textarea>
                        </div>
                        <label class="dpt-contacts-form__agree">
                            <input type="checkbox" name="dpt_contact_policy" value="1" required>
                            <span>Я согласен с <a href="<?php echo esc_url(home_url('/privacy-policy/')); ?>">политикой конфиденциальности</a></span>
                        </label>
                        <button type="submit">Отправить сообщение</button>
                    </form>
                    <div class="dpt-contacts-form-card__quick">
                        <a href="<?php echo esc_url($whatsapp_url); ?>" target="_blank" rel="noopener">WhatsApp</a>
                        <a href="<?php echo esc_url($telegram_url); ?>" target="_blank" rel="noopener">Telegram</a>
                        <a href="<?php echo esc_url($catalog_url); ?>">Перейти в каталог</a>
                    </div>
                </div>
            </div>
        </div>
    </section>
    <?php
    return ob_get_clean();
}

function dpt_render_support_page() {
    $catalog_url   = home_url('/catalog/');
    $account_url   = home_url('/my-account/');
    $terms_url     = home_url('/blog/');
    $contacts_url  = home_url('/kontakty/');
    $checkout_url  = function_exists('wc_get_checkout_url') ? wc_get_checkout_url() : home_url('/checkout/');
    $whatsapp_url  = 'https://wa.me/79630844786?text=%D0%9D%D1%83%D0%B6%D0%BD%D0%B0%20%D0%BF%D0%BE%D0%BC%D0%BE%D1%89%D1%8C%20%D0%BF%D0%BE%20%D0%B7%D0%B0%D0%BA%D0%B0%D0%B7%D1%83%20%D0%B8%20%D0%BF%D0%BE%D0%B4%D0%B1%D0%BE%D1%80%D1%83%20%D0%B8%D0%BD%D1%81%D1%82%D1%80%D1%83%D0%BC%D0%B5%D0%BD%D1%82%D0%B0';
    $telegram_url  = 'https://t.me/dptchel';
    $support_email = 'support@dpt-chel.ru';

    $feature_cards = array(
        array(
            'icon'  => 'far fa-file-invoice',
            'title' => 'Как сделать заказ',
            'text'  => 'Пошаговая инструкция по оформлению заказа',
            'link'  => $checkout_url,
        ),
        array(
            'icon'  => 'far fa-truck-fast',
            'title' => 'Доставка и оплата',
            'text'  => 'Способы доставки, оплаты и сроки',
            'link'  => $terms_url,
        ),
        array(
            'icon'  => 'far fa-arrow-rotate-left',
            'title' => 'Возврат и обмен',
            'text'  => 'Условия возврата и обмена товаров',
            'link'  => $terms_url . '#returns',
        ),
        array(
            'icon'  => 'far fa-shield-check',
            'title' => 'Гарантии',
            'text'  => 'Гарантия на инструмент и условия обслуживания',
            'link'  => $terms_url . '#responsibility',
        ),
        array(
            'icon'  => 'far fa-user',
            'title' => 'Личный кабинет',
            'text'  => 'Управление заказами, профилем и настройками',
            'link'  => $account_url,
        ),
    );

    $faqs = array(
        array(
            'question' => 'Как зарегистрироваться на сайте?',
            'answer'   => 'Откройте личный кабинет, заполните email, пароль и данные профиля. После регистрации вы сможете оформлять заказы, отслеживать статусы и запрашивать документы.',
        ),
        array(
            'question' => 'Как оформить заказ?',
            'answer'   => 'Добавьте товары в корзину, перейдите к оформлению заказа и заполните контактные данные. Если нужен счёт или подбор аналога, менеджер поможет в WhatsApp или Telegram.',
        ),
        array(
            'question' => 'Какие способы оплаты доступны?',
            'answer'   => 'Мы работаем с юридическими и физическими лицами. Доступны безналичная оплата по счёту, согласованные B2B-условия и оплата при оформлении заказа на сайте.',
        ),
        array(
            'question' => 'Как узнать статус моего заказа?',
            'answer'   => 'Статус можно посмотреть в личном кабинете во вкладке Заказы. Дополнительно менеджер отправляет подтверждение и обновления по телефону, email или в мессенджере.',
        ),
        array(
            'question' => 'Как вернуть или обменять товар?',
            'answer'   => 'Если есть производственный брак или ошибка в комплектации, свяжитесь с нами любым удобным способом. Мы проверим ситуацию и предложим обмен либо возврат по согласованной процедуре.',
        ),
        array(
            'question' => 'Сколько стоит и сколько занимает доставка?',
            'answer'   => 'Стоимость и срок зависят от региона, наличия товара и выбранной транспортной компании. По Челябинску и по России условия подбираются менеджером сразу после оформления заказа.',
        ),
        array(
            'question' => 'Где посмотреть счёт на оплату?',
            'answer'   => 'Счёт и коммерческое предложение отправляются менеджером на email или в мессенджер. Для постоянных клиентов документы также фиксируются в переписке и личном кабинете.',
        ),
    );

    $benefits = array(
        array('icon' => 'far fa-badge-check', 'title' => 'Оригинальная продукция', 'text' => 'Работаем только с проверенными производителями'),
        array('icon' => 'far fa-truck-fast', 'title' => 'Быстрая доставка', 'text' => 'Доставляем по всей России и странам СНГ'),
        array('icon' => 'far fa-headset', 'title' => 'Профессиональная поддержка', 'text' => 'Опытные специалисты всегда на связи'),
        array('icon' => 'far fa-arrow-right-arrow-left', 'title' => 'Возврат и обмен', 'text' => '14 дней на возврат без лишних вопросов'),
    );

    ob_start();
    ?>
    <section class="dpt-support-page">
        <div class="dpt-support-shell">
            <div class="dpt-support-hero">
                <div class="dpt-support-hero__copy">
                    <div class="dpt-support-breadcrumbs">Главная <span>/</span> Помощь и поддержка</div>
                    <h1>Помощь и поддержка</h1>
                    <p>Мы всегда готовы помочь и ответить на ваши вопросы.</p>
                </div>
            </div>

            <div class="dpt-support-feature-grid">
                <?php foreach ($feature_cards as $card) : ?>
                    <article class="dpt-support-feature-card">
                        <div class="dpt-support-feature-card__icon"><i class="<?php echo esc_attr($card['icon']); ?>"></i></div>
                        <div class="dpt-support-feature-card__body">
                            <h3><?php echo esc_html($card['title']); ?></h3>
                            <p><?php echo esc_html($card['text']); ?></p>
                            <a href="<?php echo esc_url($card['link']); ?>">Подробнее <span>&rarr;</span></a>
                        </div>
                    </article>
                <?php endforeach; ?>
            </div>

            <div class="dpt-support-main">
                <section class="dpt-support-faq">
                    <div class="dpt-support-faq__head">
                        <h2>Часто задаваемые вопросы</h2>
                    </div>
                    <div class="dpt-support-faq__grid">
                        <div class="dpt-support-faq__list">
                            <?php foreach ($faqs as $index => $faq) : ?>
                                <details class="dpt-support-faq__item" <?php echo 0 === $index ? 'open' : ''; ?>>
                                    <summary><?php echo esc_html($faq['question']); ?><i class="far fa-angle-down"></i></summary>
                                    <div class="dpt-support-faq__answer"><?php echo esc_html($faq['answer']); ?></div>
                                </details>
                            <?php endforeach; ?>
                            <a class="dpt-support-faq__button" href="<?php echo esc_url($contacts_url); ?>">Все вопросы и ответы <span>&rarr;</span></a>
                        </div>
                        <div class="dpt-support-faq__aside">
                            <div class="dpt-support-faq__visual">
                                <div class="dpt-support-faq__bubble">?</div>
                                <div class="dpt-support-faq__dots"><span></span><span></span><span></span></div>
                            </div>
                            <h3>Не нашли ответ?</h3>
                            <p>Напишите нам, и мы свяжемся с вами в ближайшее время.</p>
                            <a class="dpt-support-faq__ask" href="<?php echo esc_url($whatsapp_url); ?>" target="_blank" rel="noopener">Задать вопрос</a>
                        </div>
                    </div>
                </section>

                <aside class="dpt-support-contact">
                    <h2>Связаться с нами</h2>
                    <div class="dpt-support-contact__stack">
                        <article class="dpt-support-contact__card">
                            <div class="dpt-support-contact__icon"><i class="far fa-headset"></i></div>
                            <div class="dpt-support-contact__body">
                                <h3>Техническая поддержка</h3>
                                <p>Консультации по подбору инструмента и техническим вопросам</p>
                                <a href="mailto:<?php echo esc_attr($support_email); ?>"><?php echo esc_html($support_email); ?></a>
                            </div>
                            <a class="dpt-support-contact__action" href="mailto:<?php echo esc_attr($support_email); ?>">Написать</a>
                        </article>
                        <article class="dpt-support-contact__card">
                            <div class="dpt-support-contact__icon"><i class="far fa-phone-volume"></i></div>
                            <div class="dpt-support-contact__body">
                                <h3>Отдел продаж</h3>
                                <p>Помощь в оформлении заказа и сотрудничестве</p>
                                <a href="tel:+79630844786">8 800 775-19-82</a>
                            </div>
                            <a class="dpt-support-contact__action" href="<?php echo esc_url($whatsapp_url); ?>" target="_blank" rel="noopener">Написать</a>
                        </article>
                        <article class="dpt-support-contact__card">
                            <div class="dpt-support-contact__icon"><i class="far fa-clock"></i></div>
                            <div class="dpt-support-contact__body">
                                <h3>Часы работы</h3>
                                <p>Пн - Пт: 9:00 - 18:00<br>Сб - Вс: выходной</p>
                            </div>
                            <a class="dpt-support-contact__action" href="<?php echo esc_url($contacts_url); ?>">Все контакты</a>
                        </article>
                    </div>
                </aside>
            </div>

            <div class="dpt-support-benefits">
                <?php foreach ($benefits as $benefit) : ?>
                    <article class="dpt-support-benefit">
                        <div class="dpt-support-benefit__icon"><i class="<?php echo esc_attr($benefit['icon']); ?>"></i></div>
                        <div class="dpt-support-benefit__copy">
                            <h3><?php echo esc_html($benefit['title']); ?></h3>
                            <p><?php echo esc_html($benefit['text']); ?></p>
                        </div>
                    </article>
                <?php endforeach; ?>
            </div>
        </div>
    </section>
    <?php
    return ob_get_clean();
}

add_action('wp_head', function () {
    if (!is_page('kontakty') && !dpt_is_contacts_request()) {
        return;
    }
    ?>
    <style id="dpt-contacts-page-layout-css">
    #wf_pagetitle{display:none!important}
    #wf_header ul,#wf_header li{list-style:none!important;margin:0!important;padding:0!important}
    #wf_header .dpt-site-header__shell{display:block!important;background:#fff!important;border-radius:28px!important;padding:14px 20px!important;box-shadow:0 8px 28px rgba(14,25,44,.12)!important}
    #wf_header .dpt-site-header__row--secondary{display:grid!important;grid-template-columns:auto minmax(0,1fr) auto!important;align-items:center!important;gap:22px!important}
    #wf_header .dpt-site-header__catalog{display:block!important}
    #wf_header .dpt-site-header__catalog .product-categories-btn{display:inline-flex!important;align-items:center!important;gap:10px!important;height:56px!important;padding:0 28px!important;border-radius:18px!important;background:#f6921e!important;color:#fff!important;font-weight:700!important;text-transform:uppercase!important;text-decoration:none!important}
    #wf_header .dpt-site-header__nav{display:block!important}
    #wf_header .dpt-site-header__nav .wf_navbar-mainmenu{display:flex!important;align-items:center!important;gap:28px!important;flex-wrap:nowrap!important}
    #wf_header .dpt-site-header__nav .wf_navbar-mainmenu>li>a{display:inline-flex!important;white-space:nowrap!important;font-size:16px!important;line-height:1.2!important;color:#1e2f69!important;font-weight:700!important}
    #wf_header .dpt-site-header__actions .wf_navbar-list-right{display:inline-flex!important;align-items:center!important;gap:14px!important}
    #wf_header .search-results.woocommerce,#wf_header .search-results,#wf_header .dpt-site-header__catalog .wf_navbar-nav,#wf_header .dpt-site-header__catalog .dropdown-menu,#wf_header .product-categories .wf_mobilenav-dropdown-toggle,#wf_header .product-categories .dpt-product-categories__toggle{display:none!important;visibility:hidden!important;opacity:0!important;max-height:0!important;overflow:hidden!important;pointer-events:none!important}
    .wf_posts.wf-py-default{padding:26px 0 0!important;background:linear-gradient(180deg,#f7faff 0%,#eef4ff 100%)!important}
    .wf_posts>.wf-container{width:min(1440px,calc(100% - 32px))!important;max-width:1440px!important}
    .wf-row.wf-g-5{display:block!important}
    #wf-sidebar,.wf_widget-area,#search-1,#archives-1{display:none!important}
    #wf-main,#wf-main.wf-col-lg-8{width:100%!important;max-width:100%!important;flex:0 0 100%!important;padding:0!important;margin:0!important}
    article.page,#wf-main>.post.single-post{background:transparent!important;box-shadow:none!important;border:0!important}
    .entry-content{margin:0!important}
    .dpt-contacts-page{padding:0 0 30px;color:#13233a}
    .dpt-contacts-shell{display:grid;gap:18px}
    .dpt-contacts-breadcrumbs{display:flex;align-items:center;gap:10px;color:#7a8aa2;font-size:14px;font-weight:600}
    .dpt-contacts-breadcrumbs span{opacity:.5}
    .dpt-contacts-top{display:grid;grid-template-columns:minmax(0,1fr) 420px;gap:22px;align-items:start}
    .dpt-contacts-top__copy{padding:28px;background:#fff;border:1px solid rgba(19,35,58,.08);border-radius:26px;box-shadow:0 18px 44px rgba(19,35,58,.07)}
    .dpt-contacts-top__copy h1{margin:0 0 12px;color:#13233a;font-size:56px;line-height:1.02;font-weight:900}
    .dpt-contacts-top__copy p{margin:0;color:#5c6d86;font-size:18px;line-height:1.65;max-width:760px}
    .dpt-contacts-top__map{overflow:hidden;background:#fff;border:1px solid rgba(19,35,58,.08);border-radius:26px;box-shadow:0 18px 44px rgba(19,35,58,.07)}
    .dpt-contacts-top__map img{width:100%;height:100%;min-height:260px;object-fit:cover;display:block}
    .dpt-contacts-grid{display:grid;grid-template-columns:minmax(0,1fr) 430px;gap:22px;align-items:start}
    .dpt-contacts-cards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px}
    .dpt-contacts-card,.dpt-contacts-form-card,.dpt-contacts-workflow{background:#fff;border:1px solid rgba(19,35,58,.08);border-radius:22px;box-shadow:0 18px 44px rgba(19,35,58,.07)}
    .dpt-contacts-card{padding:22px;display:grid;grid-template-columns:56px minmax(0,1fr);gap:14px;align-items:start}
    .dpt-contacts-card__icon{width:56px;height:56px;border-radius:18px;background:#fff3e6;color:#ff8a00;display:flex;align-items:center;justify-content:center;font-size:24px}
    .dpt-contacts-card__body strong{display:block;margin:2px 0 8px;color:#13233a;font-size:19px;line-height:1.15;font-weight:900}
    .dpt-contacts-card__body p{margin:0 0 8px;color:#53647c;font-size:15px;line-height:1.6}
    .dpt-contacts-card__body span,.dpt-contacts-card__body a{display:inline-flex;align-items:center;color:#ff8a00;text-decoration:none;font-size:14px;font-weight:800}
    .dpt-contacts-workflow{grid-column:1 / -1;padding:24px}
    .dpt-contacts-workflow h3{margin:0 0 18px;color:#13233a;font-size:28px;line-height:1.1;font-weight:900}
    .dpt-contacts-workflow__grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px}
    .dpt-contacts-workflow__grid article{padding:18px;border-radius:18px;background:#f8fbff;border:1px solid rgba(19,35,58,.07)}
    .dpt-contacts-workflow__grid i{display:inline-flex;width:48px;height:48px;border-radius:16px;background:#eef4ff;color:#1e2f69;align-items:center;justify-content:center;font-size:22px;margin-bottom:12px}
    .dpt-contacts-workflow__grid strong{display:block;margin-bottom:8px;color:#13233a;font-size:18px;font-weight:900;line-height:1.2}
    .dpt-contacts-workflow__grid p{margin:0;color:#60708a;font-size:14px;line-height:1.55}
    .dpt-contacts-form-card{padding:24px;display:grid;gap:18px}
    .dpt-contacts-form-card h2{margin:0;color:#13233a;font-size:30px;line-height:1.1;font-weight:900}
    .dpt-contacts-form{display:grid;gap:14px}
    .dpt-contacts-form__row{display:grid;gap:14px}
    .dpt-contacts-form__row--split{grid-template-columns:repeat(2,minmax(0,1fr))}
    .dpt-contacts-form input,.dpt-contacts-form textarea{width:100%;border:1px solid rgba(19,35,58,.12);border-radius:16px;background:#fff;padding:16px 18px;color:#13233a;font-size:15px;line-height:1.4;box-shadow:none}
    .dpt-contacts-form textarea{min-height:138px;resize:vertical}
    .dpt-contacts-form__agree{display:flex;align-items:flex-start;gap:10px;color:#5f6f87;font-size:14px;line-height:1.6}
    .dpt-contacts-form__agree input{width:18px;height:18px;min-width:18px;margin-top:2px}
    .dpt-contacts-form__agree a{color:#ff8a00;text-decoration:none;font-weight:700}
    .dpt-contacts-form button{height:54px;border:0;border-radius:16px;background:linear-gradient(180deg,#ff8f16 0%,#ff6e00 100%);color:#fff;font-size:16px;font-weight:900;box-shadow:0 16px 30px rgba(255,138,0,.22)}
    .dpt-contacts-form-card__quick{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
    .dpt-contacts-form-card__quick a{display:flex;align-items:center;justify-content:center;height:46px;border-radius:14px;border:1px solid rgba(19,35,58,.1);background:#fff;color:#13233a;text-decoration:none;font-size:14px;font-weight:800}
    .dpt-contacts-notice{padding:16px 18px;border-radius:18px;font-size:15px;font-weight:700}
    .dpt-contacts-notice--success{background:#e9fff3;color:#0c8552;border:1px solid rgba(12,133,82,.18)}
    .dpt-contacts-notice--error{background:#fff1f1;color:#cf3f3f;border:1px solid rgba(207,63,63,.18)}
    #colophon.dpt-footer{margin-top:34px!important;background:#071a35!important;color:#dce6f7!important;padding:40px 0 18px!important}
    #colophon.dpt-footer .wf-container{width:min(1440px,calc(100% - 32px))!important;max-width:1440px!important}
    #colophon.dpt-footer .dpt-footer__grid{display:grid!important;grid-template-columns:1.3fr 1fr 1fr 1fr!important;gap:28px!important}
    #colophon.dpt-footer .dpt-footer__col ul{list-style:none!important;margin:0!important;padding:0!important;display:grid!important;gap:10px!important}
    #colophon.dpt-footer h3{color:#fff!important;font-size:24px!important;line-height:1.2!important;margin:0 0 14px!important}
    #colophon.dpt-footer a,#colophon.dpt-footer p,#colophon.dpt-footer li{color:#dce6f7!important;font-size:16px!important;line-height:1.5!important;text-decoration:none!important}
    #colophon.dpt-footer .dpt-footer__brand{color:#f6921e!important;font-size:24px!important;font-weight:700!important}
    #colophon.dpt-footer .dpt-footer__links{display:flex!important;gap:14px!important;flex-wrap:wrap!important}
    #colophon.dpt-footer .dpt-footer__bottom{margin-top:26px!important;border-top:1px solid rgba(255,255,255,.14)!important;padding-top:14px!important;color:#c7d5ee!important}
    @media (max-width:1250px){.dpt-contacts-top,.dpt-contacts-grid{grid-template-columns:1fr}.dpt-contacts-cards{grid-template-columns:repeat(2,minmax(0,1fr))}.dpt-contacts-workflow__grid{grid-template-columns:repeat(2,minmax(0,1fr))}#wf_header .dpt-site-header__row--secondary{grid-template-columns:1fr!important;gap:12px!important}#wf_header .dpt-site-header__nav .wf_navbar-mainmenu{flex-wrap:wrap!important;gap:14px!important}#colophon.dpt-footer .dpt-footer__grid{grid-template-columns:repeat(2,minmax(0,1fr))!important}}
    @media (max-width:767px){.wf_posts>.wf-container{width:calc(100% - 16px)!important}.dpt-contacts-top__copy{padding:20px;border-radius:22px}.dpt-contacts-top__copy h1{font-size:40px}.dpt-contacts-top__copy p{font-size:16px}.dpt-contacts-cards,.dpt-contacts-workflow__grid,.dpt-contacts-form__row--split,.dpt-contacts-form-card__quick,#colophon.dpt-footer .dpt-footer__grid{grid-template-columns:1fr!important}.dpt-contacts-card{grid-template-columns:48px 1fr;padding:18px}.dpt-contacts-card__icon{width:48px;height:48px;border-radius:16px;font-size:20px}.dpt-contacts-workflow{padding:20px}.dpt-contacts-form-card{padding:20px}}
    </style>
    <?php
}, 100007);

add_action('wp_footer', function () {
    if (!is_page('kontakty') && !dpt_is_contacts_request()) {
        return;
    }
    echo '<script id="dpt-contacts-page-cleaner">(function(){function clean(){var header=document.querySelector("#wf_header");if(header){header.querySelectorAll(".search-results.woocommerce,.search-results,.dpt-site-header__catalog .wf_navbar-nav,.dpt-site-header__catalog .dropdown-menu").forEach(function(el){if(el){el.remove();}});header.querySelectorAll(".product-categories").forEach(function(node){node.classList.remove("active");node.classList.remove("is-open");});}document.querySelectorAll("#wf-sidebar,.wf_widget-area,#search-1,#archives-1,.wf_pagetitle").forEach(function(el){if(el){el.remove();}});}document.addEventListener("DOMContentLoaded",clean);window.addEventListener("load",clean);setTimeout(clean,120);setTimeout(clean,700);})();</script>';
}, 100008);

add_action('template_redirect', function () {
    if (!is_page(103) && !dpt_is_support_request()) {
        return;
    }
    ob_start(function ($html) {
        $html = str_replace('<div class="search-results woocommerce"></div>', '', $html);
        $html = preg_replace('#<section id="wf_pagetitle" class="wf_pagetitle wf-text-center">.*?</section>#s', '', $html, 1);
        $html = preg_replace('#<div id="wf-sidebar" class="wf-col-lg-4 wf-col-md-12 wf-col-12">.*?<div id="wf-main"#s', '<div id="wf-main"', $html, 1);
        $html = preg_replace('#<div class="quickview-overlay">.*?</div>\s*</div>#s', '', $html, 1);
        return $html;
    });
}, 100009);

add_action('wp_head', function () {
    if (!is_page(103) && !dpt_is_support_request()) {
        return;
    }
    ?>
    <style id="dpt-support-page-css">
    #wf_pagetitle{display:none!important}
    body.page-id-103 #content.site-content{opacity:1!important}
    body.page-id-103.overlay--enabled::before,body.page-id-103.overlay--enabled::after{content:none!important;display:none!important;opacity:0!important;visibility:hidden!important}
    #wf_header ul,#wf_header li{list-style:none!important;margin:0!important;padding:0!important}
    #wf_header .dpt-site-header__shell{display:block!important;background:#fff!important;border-radius:28px!important;padding:14px 20px!important;box-shadow:0 8px 28px rgba(14,25,44,.12)!important}
    #wf_header .dpt-site-header__row--secondary{display:grid!important;grid-template-columns:auto minmax(0,1fr) auto!important;align-items:center!important;gap:22px!important}
    #wf_header .dpt-site-header__catalog .product-categories-btn{display:inline-flex!important;align-items:center!important;gap:10px!important;height:56px!important;padding:0 28px!important;border-radius:18px!important;background:#f6921e!important;color:#fff!important;font-weight:700!important;text-transform:uppercase!important;text-decoration:none!important}
    #wf_header .dpt-site-header__nav .wf_navbar-mainmenu{display:flex!important;align-items:center!important;gap:28px!important;flex-wrap:nowrap!important}
    #wf_header .dpt-site-header__nav .wf_navbar-mainmenu>li>a{display:inline-flex!important;white-space:nowrap!important;font-size:16px!important;line-height:1.2!important;color:#1e2f69!important;font-weight:700!important}
    #wf_header .dpt-site-header__actions .wf_navbar-list-right{display:inline-flex!important;align-items:center!important;gap:14px!important}
    #wf_header .search-results.woocommerce,#wf_header .search-results,#wf_header .dpt-site-header__catalog .wf_navbar-nav,#wf_header .dpt-site-header__catalog .dropdown-menu,#wf_header .product-categories .wf_mobilenav-dropdown-toggle,#wf_header .product-categories .dpt-product-categories__toggle{display:none!important;visibility:hidden!important;opacity:0!important;max-height:0!important;overflow:hidden!important;pointer-events:none!important}

    body.page-id-103 .wf_posts.wf-py-default{padding:28px 0 36px!important;background:linear-gradient(180deg,#f7faff 0%,#eef4ff 100%)!important}
    body.page-id-103 .wf_posts>.wf-container{width:min(1440px,calc(100% - 32px))!important;max-width:1440px!important}
    body.page-id-103 .wf-row.wf-g-5{display:block!important}
    body.page-id-103 #wf-sidebar,body.page-id-103 .wf_widget-area,body.page-id-103 #search-1,body.page-id-103 #archives-1,body.page-id-103 .quickview-overlay,body.page-id-103 .quickview-model-details{display:none!important}
    body.page-id-103 #wf-main,body.page-id-103 #wf-main.wf-col-lg-8{width:100%!important;max-width:100%!important;flex:0 0 100%!important;padding:0!important;margin:0!important}
    body.page-id-103 #wf-main.wow,body.page-id-103 #wf-main.fadeInUp,body.page-id-103 #wf-main[style]{animation:none!important;-webkit-animation:none!important;opacity:1!important;visibility:visible!important;transform:none!important}
    body.page-id-103 article.page{background:transparent!important;box-shadow:none!important;border:0!important}
    body.page-id-103 .entry-content{margin:0!important}

    .dpt-support-page{color:#13233a;position:relative;z-index:3}
    .dpt-support-shell{display:grid;gap:20px}
    .dpt-support-breadcrumbs{display:flex;align-items:center;gap:10px;color:#7a8aa2;font-size:14px;font-weight:600}
    .dpt-support-breadcrumbs span{opacity:.5}
    .dpt-support-hero{padding:6px 4px 2px}
    .dpt-support-hero h1{margin:0 0 10px;font-size:48px;line-height:1.04;font-weight:900;color:#13233a}
    .dpt-support-hero p{margin:0;max-width:620px;font-size:17px;line-height:1.55;color:#5b6d87}

    .dpt-support-feature-grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:16px}
    .dpt-support-feature-card,.dpt-support-faq,.dpt-support-contact,.dpt-support-benefits{background:#fff;border:1px solid rgba(19,35,58,.08);border-radius:22px;box-shadow:0 18px 42px rgba(19,35,58,.06)}
    .dpt-support-feature-card{display:grid;grid-template-columns:52px minmax(0,1fr);gap:14px;padding:18px;align-items:start}
    .dpt-support-feature-card__icon,.dpt-support-contact__icon,.dpt-support-benefit__icon{width:52px;height:52px;border-radius:16px;background:#fff3e6;color:#ff8a00;display:flex;align-items:center;justify-content:center;font-size:22px}
    .dpt-support-feature-card h3,.dpt-support-contact h2,.dpt-support-faq h2{margin:0 0 8px;font-size:22px;line-height:1.15;font-weight:900;color:#13233a}
    .dpt-support-feature-card p,.dpt-support-contact__body p,.dpt-support-benefit__copy p{margin:0;color:#60708a;font-size:14px;line-height:1.55}
    .dpt-support-feature-card a,.dpt-support-contact__body a{display:inline-flex;align-items:center;gap:6px;margin-top:10px;color:#ff8a00;text-decoration:none;font-size:14px;font-weight:800}

    .dpt-support-main{display:grid;grid-template-columns:minmax(0,1.22fr) minmax(340px,.9fr);gap:18px;align-items:start}
    .dpt-support-faq,.dpt-support-contact{padding:22px}
    .dpt-support-faq__grid{display:grid;grid-template-columns:minmax(0,1fr) 250px;gap:18px;align-items:start}
    .dpt-support-faq__list{display:grid;gap:10px}
    .dpt-support-faq__item{border:1px solid rgba(19,35,58,.09);border-radius:14px;background:#fff;overflow:hidden}
    .dpt-support-faq__item summary{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:16px 18px;list-style:none;cursor:pointer;color:#13233a;font-size:15px;font-weight:800}
    .dpt-support-faq__item summary::-webkit-details-marker{display:none}
    .dpt-support-faq__item[open] summary{border-bottom:1px solid rgba(19,35,58,.08)}
    .dpt-support-faq__item summary i{color:#6d7d95;transition:transform .2s ease}
    .dpt-support-faq__item[open] summary i{transform:rotate(180deg)}
    .dpt-support-faq__answer{padding:0 18px 16px;color:#657792;font-size:14px;line-height:1.65}
    .dpt-support-faq__button,.dpt-support-faq__ask,.dpt-support-contact__action{display:inline-flex;align-items:center;justify-content:center;height:44px;padding:0 18px;border-radius:14px;background:#ff8a00;color:#fff;text-decoration:none;font-size:14px;font-weight:800}
    .dpt-support-faq__aside{display:grid;gap:14px;align-content:start;justify-items:center;text-align:center;padding:12px 4px 0}
    .dpt-support-faq__visual{display:grid;justify-items:center;gap:12px}
    .dpt-support-faq__bubble{display:flex;align-items:center;justify-content:center;width:108px;height:108px;border-radius:32px;background:radial-gradient(circle at top,#ffd38a 0%,#ffb552 42%,#ff8a00 100%);color:#fff;font-size:60px;font-weight:900;box-shadow:0 16px 30px rgba(255,138,0,.2)}
    .dpt-support-faq__dots{display:flex;gap:8px}
    .dpt-support-faq__dots span{width:11px;height:11px;border-radius:999px;background:#e2e8f3}
    .dpt-support-faq__dots span:first-child{background:#ff8a00}
    .dpt-support-faq__aside h3{margin:0;font-size:26px;line-height:1.15;font-weight:900;color:#13233a}
    .dpt-support-faq__aside p{margin:0;color:#60708a;font-size:14px;line-height:1.55}

    .dpt-support-contact__stack{display:grid;gap:14px}
    .dpt-support-contact__card{display:grid;grid-template-columns:52px minmax(0,1fr) auto;gap:14px;align-items:center;padding:18px;border:1px solid rgba(19,35,58,.08);border-radius:18px;background:#fff}
    .dpt-support-contact__body h3,.dpt-support-benefit__copy h3{margin:0 0 6px;font-size:18px;line-height:1.2;font-weight:900;color:#13233a}
    .dpt-support-contact__body a{display:inline-flex;align-items:center;gap:6px;margin-top:6px}

    .dpt-support-benefits{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:0;padding:16px}
    .dpt-support-benefit{display:grid;grid-template-columns:52px minmax(0,1fr);gap:14px;padding:10px 14px;align-items:start}

    #colophon.dpt-footer{margin-top:34px!important;background:#071a35!important;color:#dce6f7!important;padding:40px 0 18px!important}
    #colophon.dpt-footer .wf-container{width:min(1440px,calc(100% - 32px))!important;max-width:1440px!important}
    #colophon.dpt-footer .dpt-footer__grid{display:grid!important;grid-template-columns:1.3fr 1fr 1fr 1fr!important;gap:28px!important}
    #colophon.dpt-footer .dpt-footer__col ul{list-style:none!important;margin:0!important;padding:0!important;display:grid!important;gap:10px!important}
    #colophon.dpt-footer h3{color:#fff!important;font-size:24px!important;line-height:1.2!important;margin:0 0 14px!important}
    #colophon.dpt-footer a,#colophon.dpt-footer p,#colophon.dpt-footer li{color:#dce6f7!important;font-size:16px!important;line-height:1.5!important;text-decoration:none!important}
    #colophon.dpt-footer .dpt-footer__brand{color:#f6921e!important;font-size:24px!important;font-weight:700!important}
    #colophon.dpt-footer .dpt-footer__links{display:flex!important;gap:14px!important;flex-wrap:wrap!important}
    #colophon.dpt-footer .dpt-footer__bottom{margin-top:26px!important;border-top:1px solid rgba(255,255,255,.14)!important;padding-top:14px!important;color:#c7d5ee!important}

    @media (max-width:1280px){.dpt-support-feature-grid{grid-template-columns:repeat(3,minmax(0,1fr))}.dpt-support-main{grid-template-columns:1fr}.dpt-support-faq__grid{grid-template-columns:1fr}#colophon.dpt-footer .dpt-footer__grid{grid-template-columns:repeat(2,minmax(0,1fr))!important}}
    @media (max-width:900px){#wf_header .dpt-site-header__row--secondary{grid-template-columns:1fr!important;gap:12px!important}#wf_header .dpt-site-header__nav .wf_navbar-mainmenu{flex-wrap:wrap!important;gap:14px!important}.dpt-support-feature-grid,.dpt-support-benefits{grid-template-columns:repeat(2,minmax(0,1fr))}.dpt-support-contact__card{grid-template-columns:52px minmax(0,1fr)}.dpt-support-contact__action{grid-column:2;justify-self:start}}
    @media (max-width:767px){body.page-id-103 .wf_posts.wf-py-default{padding:18px 0 28px!important}.wf_posts>.wf-container{width:calc(100% - 16px)!important}.dpt-support-hero h1{font-size:38px}.dpt-support-hero p{font-size:16px}.dpt-support-feature-grid,.dpt-support-benefits,#colophon.dpt-footer .dpt-footer__grid{grid-template-columns:1fr!important}.dpt-support-faq,.dpt-support-contact{padding:16px}.dpt-support-faq__item summary{padding:14px 16px;font-size:14px}.dpt-support-faq__answer{padding:0 16px 14px;font-size:14px}.dpt-support-feature-card{grid-template-columns:48px 1fr;padding:16px}.dpt-support-contact__card{padding:16px}}
    </style>
    <?php
}, 100010);

add_action('wp_footer', function () {
    if (!is_page(103) && !dpt_is_support_request()) {
        return;
    }
    echo '<script id="dpt-support-page-cleaner">(function(){function clean(){var header=document.querySelector("#wf_header");if(header){header.querySelectorAll(".search-results.woocommerce,.search-results,.dpt-site-header__catalog .wf_navbar-nav,.dpt-site-header__catalog .dropdown-menu").forEach(function(el){if(el){el.remove();}});header.querySelectorAll(".product-categories").forEach(function(node){node.classList.remove("active");node.classList.remove("is-open");});}document.querySelectorAll("#wf-sidebar,.wf_widget-area,#search-1,#archives-1,.wf_pagetitle,.quickview-overlay,.quickview-model-details,.fancybox__container,.fancybox__backdrop,.mfp-bg,.mfp-wrap,.ui-widget-overlay").forEach(function(el){if(el){el.remove();}});document.body.classList.remove("modal-open","fancybox-active","overlay--enabled");document.body.style.overflow=\"\";document.body.style.paddingRight=\"\";}document.addEventListener("DOMContentLoaded",clean);window.addEventListener("load",clean);setTimeout(clean,120);setTimeout(clean,700);setTimeout(clean,1400);})();</script>';
}, 100011);

add_action('template_redirect', function () {
    if ((!is_page('brendy') && !dpt_is_brands_request()) && (!is_page('o-kompanii') && !dpt_is_about_request()) && (!is_page('stati') && !dpt_is_blog_page_request())) {
        return;
    }
    ob_start(function ($html) {
        $html = str_replace('<div class="search-results woocommerce"></div>', '', $html);
        $html = preg_replace('#<section id="wf_pagetitle" class="wf_pagetitle wf-text-center">.*?</section>#s', '', $html, 1);
        $html = preg_replace('#<div id="wf-sidebar" class="wf-col-lg-4 wf-col-md-12 wf-col-12">.*?<div id="wf-main"#s', '<div id="wf-main"', $html, 1);
        $html = preg_replace('#<div class="quickview-overlay">.*?</div>\s*</div>#s', '', $html, 1);
        return $html;
    });
}, 100012);

add_action('wp_head', function () {
    if ((!is_page('brendy') && !dpt_is_brands_request()) && (!is_page('o-kompanii') && !dpt_is_about_request()) && (!is_page('stati') && !dpt_is_blog_page_request())) {
        return;
    }
    ?>
    <style id="dpt-brand-about-pages-css">
    #wf_pagetitle{display:none!important}
    #content.site-content{opacity:1!important}
    body.overlay--enabled::before,body.overlay--enabled::after{content:none!important;display:none!important;opacity:0!important;visibility:hidden!important}
    #wf_header ul,#wf_header li{list-style:none!important;margin:0!important;padding:0!important}
    #wf_header .dpt-site-header__shell{display:block!important;background:#fff!important;border-radius:28px!important;padding:14px 20px!important;box-shadow:0 8px 28px rgba(14,25,44,.12)!important}
    #wf_header .dpt-site-header__row--secondary{display:grid!important;grid-template-columns:auto minmax(0,1fr) auto!important;align-items:center!important;gap:22px!important}
    #wf_header .dpt-site-header__catalog .product-categories-btn{display:inline-flex!important;align-items:center!important;gap:10px!important;height:56px!important;padding:0 28px!important;border-radius:18px!important;background:#f6921e!important;color:#fff!important;font-weight:700!important;text-transform:uppercase!important;text-decoration:none!important}
    #wf_header .dpt-site-header__nav .wf_navbar-mainmenu{display:flex!important;align-items:center!important;gap:28px!important;flex-wrap:nowrap!important}
    #wf_header .dpt-site-header__nav .wf_navbar-mainmenu>li>a{display:inline-flex!important;white-space:nowrap!important;font-size:16px!important;line-height:1.2!important;color:#1e2f69!important;font-weight:700!important}
    #wf_header .dpt-site-header__actions .wf_navbar-list-right{display:inline-flex!important;align-items:center!important;gap:14px!important}
    #wf_header .search-results.woocommerce,#wf_header .search-results,#wf_header .dpt-site-header__catalog .wf_navbar-nav,#wf_header .dpt-site-header__catalog .dropdown-menu,#wf_header .product-categories .wf_mobilenav-dropdown-toggle,#wf_header .product-categories .dpt-product-categories__toggle{display:none!important;visibility:hidden!important;opacity:0!important;max-height:0!important;overflow:hidden!important;pointer-events:none!important}

    .wf_posts.wf-py-default{padding:28px 0 36px!important;background:linear-gradient(180deg,#f7faff 0%,#eef4ff 100%)!important}
    .wf_posts>.wf-container{width:min(1440px,calc(100% - 32px))!important;max-width:1440px!important}
    .wf-row.wf-g-5{display:block!important}
    #wf-sidebar,.wf_widget-area,#search-1,#archives-1,.quickview-overlay,.quickview-model-details{display:none!important}
    #wf-main,#wf-main.wf-col-lg-8{width:100%!important;max-width:100%!important;flex:0 0 100%!important;padding:0!important;margin:0!important}
    #wf-main.wow,#wf-main.fadeInUp,#wf-main[style]{animation:none!important;-webkit-animation:none!important;opacity:1!important;visibility:visible!important;transform:none!important}
    article.page,#wf-main>.post.single-post{background:transparent!important;box-shadow:none!important;border:0!important}
    .entry-content{margin:0!important}

    .dpt-brands-page,.dpt-about-page{color:#13233a;position:relative;z-index:3}
    .dpt-brands-shell,.dpt-about-shell{display:grid;gap:18px}
    .dpt-brands-breadcrumbs,.dpt-about-breadcrumbs{display:flex;align-items:center;gap:10px;color:#7a8aa2;font-size:14px;font-weight:600}
    .dpt-brands-breadcrumbs span,.dpt-about-breadcrumbs span{opacity:.5}
    .dpt-brands-hero,.dpt-about-hero,.dpt-about-story,.dpt-brands-cta,.dpt-about-contact{display:grid;gap:18px}
    .dpt-brands-hero h1,.dpt-about-hero h1{margin:0 0 10px;color:#13233a;font-size:52px;line-height:1.04;font-weight:900}
    .dpt-brands-hero p,.dpt-about-hero p,.dpt-about-story__copy p{margin:0;color:#5b6d87;font-size:17px;line-height:1.65}

    .dpt-brands-benefits{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px}
    .dpt-brands-benefit,.dpt-brands-card,.dpt-brands-cta,.dpt-about-story,.dpt-about-why__card,.dpt-about-assortment__card,.dpt-about-brands__card,.dpt-about-brands__all,.dpt-about-workflow__card,.dpt-about-contact__form,.dpt-about-contact__info{background:#fff;border:1px solid rgba(19,35,58,.08);border-radius:22px;box-shadow:0 18px 42px rgba(19,35,58,.06)}
    .dpt-brands-benefit{display:grid;grid-template-columns:52px minmax(0,1fr);gap:14px;padding:18px;align-items:start}
    .dpt-brands-benefit__icon,.dpt-about-why__icon,.dpt-about-workflow__num{width:52px;height:52px;border-radius:16px;background:#fff3e6;color:#ff8a00;display:flex;align-items:center;justify-content:center;font-size:22px;font-weight:900}
    .dpt-brands-benefit__copy h3,.dpt-about-why__card h3,.dpt-about-workflow__card h3,.dpt-about-contact__meta h3{margin:0 0 8px;color:#13233a;font-size:20px;line-height:1.15;font-weight:900}
    .dpt-brands-benefit__copy p,.dpt-about-why__card p,.dpt-about-workflow__card p,.dpt-about-contact__meta p{margin:0;color:#60708a;font-size:14px;line-height:1.6}

    .dpt-brands-toolbar{display:grid;grid-template-columns:280px minmax(0,1fr);gap:16px;align-items:center}
    .dpt-brands-search input{width:100%;height:50px;border:1px solid rgba(19,35,58,.1);border-radius:16px;background:#fff;padding:0 18px;color:#13233a;font-size:15px}
    .dpt-brands-tabs{display:flex;flex-wrap:wrap;gap:10px}
    .dpt-brands-tabs span{display:inline-flex;align-items:center;justify-content:center;min-height:42px;padding:0 16px;border-radius:14px;background:#fff;border:1px solid rgba(19,35,58,.08);color:#50617a;font-size:14px;font-weight:700}
    .dpt-brands-tabs .is-active{background:#ff8a00;color:#fff;border-color:#ff8a00}
    .dpt-brands-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px}
    .dpt-brands-card{padding:20px;display:grid;gap:16px}
    .dpt-brands-card__logo{display:flex;align-items:center;justify-content:center;min-height:92px;border-radius:18px;background:linear-gradient(180deg,#ffffff 0%,#f4f8ff 100%);border:1px solid rgba(19,35,58,.08);padding:14px;text-align:center}
    .dpt-brands-card__logo span{color:var(--brand-color,#13233a);font-size:31px;line-height:1.05;font-weight:900}
    .dpt-brands-card__logo--sandvik span{font-size:26px}
    .dpt-brands-card__logo--mitsubishi span{font-size:25px}
    .dpt-brands-card__copy h3{margin:0 0 8px;color:#13233a;font-size:21px;line-height:1.15;font-weight:900}
    .dpt-brands-card__copy p{margin:0 0 14px;color:#60708a;font-size:14px;line-height:1.65}
    .dpt-brands-card__copy a,.dpt-brands-cta__copy a,.dpt-about-contact__form button{display:inline-flex;align-items:center;justify-content:center;height:46px;padding:0 20px;border-radius:14px;background:#ff8a00;color:#fff;text-decoration:none;font-size:14px;font-weight:800;border:0;box-shadow:0 14px 24px rgba(255,138,0,.2)}
    .dpt-brands-cta{grid-template-columns:minmax(0,1fr) 360px;overflow:hidden}
    .dpt-brands-cta__copy{padding:28px}
    .dpt-brands-cta__copy h2{margin:0 0 12px;color:#fff;font-size:36px;line-height:1.08;font-weight:900}
    .dpt-brands-cta__copy p{margin:0 0 18px;color:#d8e5ff;font-size:16px;line-height:1.6;max-width:620px}
    .dpt-brands-cta{background:linear-gradient(135deg,#0f1f35 0%,#243553 100%)!important;border-color:rgba(255,255,255,.08)!important}
    .dpt-brands-cta__visual img{width:100%;height:100%;min-height:220px;object-fit:cover;display:block}

    .dpt-about-shell{gap:22px}
    .dpt-about-hero{grid-template-columns:minmax(0,1fr) 440px;align-items:stretch;background:#fff;border:1px solid rgba(19,35,58,.08);border-radius:24px;box-shadow:0 18px 42px rgba(19,35,58,.06);overflow:hidden}
    .dpt-about-hero__copy,.dpt-about-story__copy{padding:30px;background:#fff;border:1px solid rgba(19,35,58,.08);border-radius:22px;box-shadow:0 18px 42px rgba(19,35,58,.06)}
    .dpt-about-hero__copy{border:0;box-shadow:none;background:linear-gradient(135deg,#ffffff 0%,#f8fbff 100%);display:flex;flex-direction:column;justify-content:center}
    .dpt-about-hero__copy h1{margin:0 0 14px;color:#13233a;font-size:46px;line-height:1.05;font-weight:900}
    .dpt-about-hero__copy p{max-width:580px}
    .dpt-about-hero__visual,.dpt-about-story__image,.dpt-about-contact__map{overflow:hidden;border-radius:22px;background:#fff;border:1px solid rgba(19,35,58,.08);box-shadow:0 18px 42px rgba(19,35,58,.06)}
    .dpt-about-hero__visual{border:0;border-left:1px solid rgba(19,35,58,.06);border-radius:0;box-shadow:none}
    .dpt-about-hero__visual img,.dpt-about-story__image img,.dpt-about-contact__map img{width:100%;height:100%;object-fit:cover;display:block}
    .dpt-about-hero__visual img{min-height:236px}
    .dpt-about-story{grid-template-columns:400px minmax(0,1fr);align-items:stretch}
    .dpt-about-story__copy h2,.dpt-about-why h2,.dpt-about-assortment h2,.dpt-about-brands h2,.dpt-about-workflow h2,.dpt-about-contact__form h2{margin:0 0 14px;color:#13233a;font-size:32px;line-height:1.08;font-weight:900}
    .dpt-about-why__grid,.dpt-about-assortment__grid,.dpt-about-workflow__grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px}
    .dpt-about-why__card,.dpt-about-workflow__card{padding:20px;display:grid;gap:12px}
    .dpt-about-assortment__grid{grid-template-columns:repeat(7,minmax(0,1fr))}
    .dpt-about-assortment__card{padding:12px;display:grid;gap:10px;justify-items:center;text-align:center;background:#fff;border:1px solid rgba(19,35,58,.08);border-radius:18px;box-shadow:0 14px 30px rgba(19,35,58,.05)}
    .dpt-about-assortment__card img{width:100%;height:72px;object-fit:cover;display:block;border-radius:12px}
    .dpt-about-assortment__card span{display:block;color:#13233a;font-size:12px;line-height:1.35;font-weight:800}
    .dpt-about-brands__grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:14px}
    .dpt-about-brands__card,.dpt-about-brands__all{min-height:76px;display:flex;align-items:center;justify-content:center;padding:14px;text-align:center;background:#fff;border:1px solid rgba(19,35,58,.08);border-radius:16px;box-shadow:0 12px 26px rgba(19,35,58,.04)}
    .dpt-about-brands__card span,.dpt-about-brands__all{color:#13233a;font-size:18px;font-weight:900;text-decoration:none}
    .dpt-about-workflow__num{font-size:20px}
    .dpt-about-contact{grid-template-columns:minmax(0,1.05fr) minmax(0,.95fr);align-items:stretch}
    .dpt-about-contact__form{padding:24px}
    .dpt-about-contact__form p{margin:0 0 16px;color:#60708a;font-size:15px;line-height:1.6}
    .dpt-about-contact__grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
    .dpt-about-contact__grid textarea{grid-column:1 / -1;min-height:116px;resize:vertical}
    .dpt-about-contact__grid input,.dpt-about-contact__grid textarea{width:100%;border:1px solid rgba(19,35,58,.12);border-radius:16px;background:#fff;padding:15px 16px;color:#13233a;font-size:15px;line-height:1.4}
    .dpt-about-contact__agree{display:flex;align-items:flex-start;gap:10px;margin:14px 0;color:#60708a;font-size:14px;line-height:1.55}
    .dpt-about-contact__aside{display:grid;grid-template-columns:320px minmax(0,1fr);gap:16px}
    .dpt-about-contact__info{padding:22px;display:grid;gap:16px;align-content:start;background:#fff;border:1px solid rgba(19,35,58,.08);border-radius:22px;box-shadow:0 18px 42px rgba(19,35,58,.06)}
    .dpt-about-contact__meta{display:grid;gap:10px}
    .dpt-about-contact__meta a{color:#ff8a00;text-decoration:none;font-size:16px;font-weight:800}
    .dpt-about-contact__meta--compact{padding-top:14px;border-top:1px solid rgba(19,35,58,.08)}
    .dpt-about-contact__map img{min-height:100%;height:100%}
    .dpt-about-bottom-benefits{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px;background:#fff;border:1px solid rgba(19,35,58,.08);border-radius:22px;box-shadow:0 18px 42px rgba(19,35,58,.06);padding:18px 20px}
    .dpt-about-bottom-benefit{display:grid;grid-template-columns:48px minmax(0,1fr);gap:14px;align-items:start;padding:4px 2px}
    .dpt-about-bottom-benefit__icon{width:48px;height:48px;border-radius:16px;background:#fff3e6;color:#ff8a00;display:flex;align-items:center;justify-content:center;font-size:20px}
    .dpt-about-bottom-benefit__copy h3{margin:0 0 6px;color:#13233a;font-size:18px;line-height:1.2;font-weight:900}
    .dpt-about-bottom-benefit__copy p{margin:0;color:#60708a;font-size:14px;line-height:1.55}

    .dpt-info-blog-page{color:#13233a;position:relative;z-index:3}
    .dpt-info-blog-shell{display:grid;gap:22px}
    .dpt-info-blog-breadcrumbs{display:flex;align-items:center;gap:10px;color:#7a8aa2;font-size:14px;font-weight:600}
    .dpt-info-blog-breadcrumbs span{opacity:.5}
    .dpt-info-blog-hero{display:grid;grid-template-columns:minmax(0,1fr) 420px;align-items:stretch;background:#fff;border:1px solid rgba(19,35,58,.08);border-radius:24px;box-shadow:0 18px 42px rgba(19,35,58,.06);overflow:hidden}
    .dpt-info-blog-hero__copy{padding:30px;display:flex;flex-direction:column;justify-content:center;background:linear-gradient(135deg,#ffffff 0%,#f7fbff 100%)}
    .dpt-info-blog-chip{display:inline-flex;align-items:center;min-height:28px;padding:0 12px;border-radius:999px;background:#fff3e6;color:#ff8a00;font-size:11px;font-weight:900;text-transform:uppercase;letter-spacing:.08em;margin-bottom:16px}
    .dpt-info-blog-hero__copy h1{margin:0 0 12px;color:#13233a;font-size:46px;line-height:1.05;font-weight:900}
    .dpt-info-blog-hero__copy p{margin:0;max-width:620px;color:#60708a;font-size:16px;line-height:1.65}
    .dpt-info-blog-hero__actions{display:flex;gap:12px;flex-wrap:wrap;margin-top:22px}
    .dpt-info-blog-hero__actions a,.dpt-info-blog-card__body a,.dpt-info-blog-note__actions a{display:inline-flex;align-items:center;justify-content:center;height:46px;padding:0 20px;border-radius:14px;background:#ff8a00;color:#fff;text-decoration:none;font-size:14px;font-weight:800;box-shadow:0 14px 24px rgba(255,138,0,.2)}
    .dpt-info-blog-hero__actions a.is-secondary,.dpt-info-blog-note__actions a.is-secondary{background:#fff;color:#13233a;border:1px solid rgba(19,35,58,.1);box-shadow:none}
    .dpt-info-blog-hero__visual{overflow:hidden;border-left:1px solid rgba(19,35,58,.06)}
    .dpt-info-blog-hero__visual img{width:100%;height:100%;min-height:240px;object-fit:cover;display:block}
    .dpt-info-blog-topics{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
    .dpt-info-blog-topic,.dpt-info-blog-card,.dpt-info-blog-note{background:#fff;border:1px solid rgba(19,35,58,.08);border-radius:22px;box-shadow:0 18px 42px rgba(19,35,58,.06)}
    .dpt-info-blog-topic{display:grid;grid-template-columns:52px minmax(0,1fr);gap:14px;padding:18px;align-items:start}
    .dpt-info-blog-topic__icon,.dpt-info-blog-card__icon{width:52px;height:52px;border-radius:16px;background:#fff3e6;color:#ff8a00;display:flex;align-items:center;justify-content:center;font-size:22px}
    .dpt-info-blog-topic__copy h3,.dpt-info-blog-card__body h3,.dpt-info-blog-note__copy h2{margin:0 0 8px;color:#13233a;font-size:22px;line-height:1.15;font-weight:900}
    .dpt-info-blog-topic__copy p,.dpt-info-blog-card__body p,.dpt-info-blog-section-head p,.dpt-info-blog-note__copy p{margin:0;color:#60708a;font-size:15px;line-height:1.6}
    .dpt-info-blog-section-head{display:grid;gap:8px}
    .dpt-info-blog-section-head h2{margin:0;color:#13233a;font-size:32px;line-height:1.08;font-weight:900}
    .dpt-info-blog-grid{display:grid;gap:18px}
    .dpt-info-blog-grid--featured{grid-template-columns:repeat(3,minmax(0,1fr))}
    .dpt-info-blog-grid--materials{grid-template-columns:repeat(4,minmax(0,1fr))}
    .dpt-info-blog-card{overflow:hidden}
    .dpt-info-blog-card__media{height:210px;overflow:hidden;border-bottom:1px solid rgba(19,35,58,.06)}
    .dpt-info-blog-card__media img{width:100%;height:100%;object-fit:cover;display:block}
    .dpt-info-blog-card__body{padding:22px;display:grid;gap:12px}
    .dpt-info-blog-card__badge{display:inline-flex;align-items:center;min-height:26px;padding:0 10px;border-radius:999px;background:#eef4ff;color:#1e2f69;font-size:11px;font-weight:900;text-transform:uppercase;letter-spacing:.08em}
    .dpt-info-blog-card--material{padding:22px;display:grid;gap:16px}
    .dpt-info-blog-note{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:18px;align-items:center;padding:24px 26px;background:linear-gradient(135deg,#0f1f35 0%,#243553 100%)}
    .dpt-info-blog-note__copy h2{color:#fff}
    .dpt-info-blog-note__copy p{color:#d8e5ff}
    .dpt-info-blog-note__actions{display:flex;gap:12px;flex-wrap:wrap}

    #colophon.dpt-footer{margin-top:34px!important;background:#071a35!important;color:#dce6f7!important;padding:40px 0 18px!important}
    #colophon.dpt-footer .wf-container{width:min(1440px,calc(100% - 32px))!important;max-width:1440px!important}
    #colophon.dpt-footer .dpt-footer__grid{display:grid!important;grid-template-columns:1.3fr 1fr 1fr 1fr!important;gap:28px!important}
    #colophon.dpt-footer .dpt-footer__col ul{list-style:none!important;margin:0!important;padding:0!important;display:grid!important;gap:10px!important}
    #colophon.dpt-footer h3{color:#fff!important;font-size:24px!important;line-height:1.2!important;margin:0 0 14px!important}
    #colophon.dpt-footer a,#colophon.dpt-footer p,#colophon.dpt-footer li{color:#dce6f7!important;font-size:16px!important;line-height:1.5!important;text-decoration:none!important}
    #colophon.dpt-footer .dpt-footer__brand{color:#f6921e!important;font-size:24px!important;font-weight:700!important}
    #colophon.dpt-footer .dpt-footer__links{display:flex!important;gap:14px!important;flex-wrap:wrap!important}
    #colophon.dpt-footer .dpt-footer__bottom{margin-top:26px!important;border-top:1px solid rgba(255,255,255,.14)!important;padding-top:14px!important;color:#c7d5ee!important}

    @media (max-width:1280px){.dpt-brands-benefits,.dpt-about-why__grid,.dpt-about-workflow__grid,.dpt-about-bottom-benefits,.dpt-info-blog-topics{grid-template-columns:repeat(2,minmax(0,1fr))}.dpt-brands-grid,.dpt-info-blog-grid--featured{grid-template-columns:repeat(2,minmax(0,1fr))}.dpt-info-blog-grid--materials{grid-template-columns:repeat(2,minmax(0,1fr))}.dpt-brands-cta,.dpt-about-hero,.dpt-about-story,.dpt-about-contact,.dpt-about-contact__aside,.dpt-info-blog-hero,.dpt-info-blog-note{grid-template-columns:1fr}.dpt-about-assortment__grid{grid-template-columns:repeat(4,minmax(0,1fr))}.dpt-about-brands__grid{grid-template-columns:repeat(3,minmax(0,1fr))}#wf_header .dpt-site-header__row--secondary{grid-template-columns:1fr!important;gap:12px!important}#wf_header .dpt-site-header__nav .wf_navbar-mainmenu{flex-wrap:wrap!important;gap:14px!important}#colophon.dpt-footer .dpt-footer__grid{grid-template-columns:repeat(2,minmax(0,1fr))!important}}
    @media (max-width:767px){.wf_posts>.wf-container{width:calc(100% - 16px)!important}.dpt-brands-hero h1,.dpt-about-hero h1,.dpt-info-blog-hero__copy h1{font-size:38px}.dpt-brands-benefits,.dpt-brands-grid,.dpt-about-why__grid,.dpt-about-assortment__grid,.dpt-about-brands__grid,.dpt-about-workflow__grid,.dpt-about-contact__grid,.dpt-about-bottom-benefits,.dpt-info-blog-topics,.dpt-info-blog-grid--featured,.dpt-info-blog-grid--materials,#colophon.dpt-footer .dpt-footer__grid{grid-template-columns:1fr!important}.dpt-brands-toolbar{grid-template-columns:1fr}.dpt-brands-cta__copy,.dpt-about-hero__copy,.dpt-about-story__copy,.dpt-about-contact__form,.dpt-about-contact__info,.dpt-info-blog-hero__copy,.dpt-info-blog-card__body,.dpt-info-blog-card--material{padding:18px}.dpt-about-assortment__card img{height:88px}.dpt-about-contact__grid textarea,.dpt-about-contact__grid input{font-size:14px}}
    </style>
    <?php
}, 100012);

add_action('wp_footer', function () {
    if ((!is_page('brendy') && !dpt_is_brands_request()) && (!is_page('o-kompanii') && !dpt_is_about_request()) && (!is_page('stati') && !dpt_is_blog_page_request())) {
        return;
    }
    echo '<script id="dpt-brand-about-pages-cleaner">(function(){function clean(){var header=document.querySelector("#wf_header");if(header){header.querySelectorAll(".search-results.woocommerce,.search-results,.dpt-site-header__catalog .wf_navbar-nav,.dpt-site-header__catalog .dropdown-menu").forEach(function(el){if(el){el.remove();}});header.querySelectorAll(".product-categories").forEach(function(node){node.classList.remove("active");node.classList.remove("is-open");});}document.querySelectorAll("#wf-sidebar,.wf_widget-area,#search-1,#archives-1,.wf_pagetitle,.quickview-overlay,.quickview-model-details,.fancybox__container,.fancybox__backdrop,.mfp-bg,.mfp-wrap,.ui-widget-overlay").forEach(function(el){if(el){el.remove();}});document.body.classList.remove("modal-open","fancybox-active","overlay--enabled");document.body.style.overflow=\"\";document.body.style.paddingRight=\"\";}document.addEventListener("DOMContentLoaded",clean);window.addEventListener("load",clean);setTimeout(clean,120);setTimeout(clean,700);setTimeout(clean,1400);})();</script>';
}, 100013);

add_action('wp_head', function () {
    if (!is_page(array(2, 'sample-page'))) {
        return;
    }
    ?>
    <style id="dpt-promotions-page-css">
    body.page-id-2 #wf_pagetitle{display:none!important}
    body.page-id-2 #content.site-content{opacity:1!important}
    body.page-id-2 .wf_posts.wf-py-default{padding:36px 0 48px!important;background:linear-gradient(180deg,#f7faff 0%,#eef4fb 100%)!important}
    body.page-id-2 .wf_posts>.wf-container{width:min(1440px,calc(100% - 32px))!important;max-width:1440px!important}
    body.page-id-2 .wf-row.wf-g-5{display:block!important}
    body.page-id-2 #wf-sidebar,body.page-id-2 .wf_widget-area,body.page-id-2 #search-1,body.page-id-2 #archives-1,body.page-id-2 .quickview-overlay,body.page-id-2 .quickview-model-details{display:none!important}
    body.page-id-2 #wf-main,body.page-id-2 #wf-main.wf-col-lg-8{width:100%!important;max-width:100%!important;flex:0 0 100%!important;padding:0!important;margin:0!important}
    body.page-id-2 article.page{background:transparent!important;box-shadow:none!important;border:0!important}
    body.page-id-2 .entry-content{margin:0!important}
    .dpt-sale-page{color:#13233a;position:relative;z-index:2;opacity:1!important}
    .dpt-sale-shell{display:grid;gap:18px}
    .dpt-sale-breadcrumbs{display:flex;align-items:center;gap:10px;color:#8593ab;font-size:14px;font-weight:600}
    .dpt-sale-breadcrumbs span{opacity:.5}
    .dpt-sale-top__intro h1{margin:0 0 10px;font-size:46px;line-height:1.04;font-weight:900;color:#13233a}
    .dpt-sale-top__intro p{margin:0;max-width:760px;font-size:17px;line-height:1.6;color:#60708a}
    .dpt-sale-section-head{display:flex;align-items:center;justify-content:space-between}
    .dpt-sale-section-head h2{margin:0;color:#13233a;font-size:28px;line-height:1.1;font-weight:900}
    .dpt-sale-tabs{display:flex;gap:10px;flex-wrap:wrap}
    .dpt-sale-tabs span{height:42px;padding:0 18px;border-radius:14px;background:#fff;border:1px solid rgba(19,35,58,.08);display:inline-flex;align-items:center;font-size:14px;font-weight:700;color:#4f6078;box-shadow:0 10px 24px rgba(19,35,58,.04)}
    .dpt-sale-tabs .is-active{background:#ff8a00;color:#fff;border-color:#ff8a00}
    .dpt-sale-hero-card{position:relative;display:grid;grid-template-columns:420px minmax(0,1fr);gap:18px;align-items:stretch;background:linear-gradient(135deg,#0b1728 0%,#1d2f4a 100%);border-radius:24px;padding:18px;overflow:hidden;box-shadow:0 24px 46px rgba(17,29,49,.18)}
    .dpt-sale-hero-card__copy{display:flex;flex-direction:column;align-items:flex-start;justify-content:center;gap:16px;padding:8px 10px 8px 12px;position:relative;z-index:2}
    .dpt-sale-chip{display:inline-flex;align-items:center;min-height:26px;padding:0 10px;border-radius:999px;background:#fff3e2;color:#ff8a00;font-size:10px;font-weight:900;text-transform:uppercase;letter-spacing:.08em}
    .dpt-sale-chip--accent{background:rgba(255,255,255,.14);color:#ffb454}
    .dpt-sale-hero-card__copy h2{margin:0;color:#fff;font-size:48px;line-height:1.04;font-weight:900;max-width:440px}
    .dpt-sale-hero-card__copy p{margin:0;color:rgba(255,255,255,.82);font-size:16px;line-height:1.55;max-width:360px}
    .dpt-sale-hero-card__copy a,.dpt-sale-promo-card__copy a,.dpt-sale-contact__form button,.dpt-sale-brand-actions a{display:inline-flex;align-items:center;justify-content:center;height:46px;padding:0 20px;border-radius:14px;background:#ff8a00;color:#fff;text-decoration:none;font-size:14px;font-weight:800;box-shadow:0 14px 24px rgba(255,138,0,.2);border:0}
    .dpt-sale-hero-card__visual{border-radius:18px;overflow:hidden;min-height:280px;background:#09111f}
    .dpt-sale-hero-card__visual img{width:100%;height:100%;object-fit:cover;display:block}
    .dpt-sale-hero-card__arrow{position:absolute;top:50%;transform:translateY(-50%);width:42px;height:42px;border-radius:999px;border:1px solid rgba(255,255,255,.14);background:rgba(9,17,31,.52);color:#fff;display:flex;align-items:center;justify-content:center;z-index:3}
    .dpt-sale-hero-card__arrow--prev{left:16px}
    .dpt-sale-hero-card__arrow--next{right:16px}
    .dpt-sale-hero-card__dots{position:absolute;left:50%;bottom:14px;transform:translateX(-50%);display:flex;gap:8px;z-index:3}
    .dpt-sale-hero-card__dots span{width:8px;height:8px;border-radius:999px;background:rgba(255,255,255,.42)}
    .dpt-sale-hero-card__dots .is-active{background:#ff8a00}
    .dpt-sale-cards{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px}
    .dpt-sale-promo-card,.dpt-sale-brand-card,.dpt-sale-contact,.dpt-sale-bottom-benefits{background:#fff;border:1px solid rgba(19,35,58,.08);border-radius:22px;box-shadow:0 18px 42px rgba(19,35,58,.06)}
    .dpt-sale-promo-card{padding:14px}
    .dpt-sale-promo-card__badge{display:inline-flex;align-items:center;min-height:24px;padding:0 10px;border-radius:999px;background:#ffede3;color:#ff6d00;font-size:10px;font-weight:900;text-transform:uppercase;letter-spacing:.08em}
    .dpt-sale-promo-card__body{display:grid;grid-template-columns:minmax(0,1fr) 120px;gap:14px;align-items:start;margin-top:12px}
    .dpt-sale-promo-card__copy h3{margin:0 0 10px;color:#13233a;font-size:24px;line-height:1.06;font-weight:900}
    .dpt-sale-promo-card__copy p{margin:0 0 10px;color:#60718a;font-size:14px;line-height:1.5}
    .dpt-sale-promo-card__date{display:inline-flex;align-items:center;gap:8px;color:#7b8ba5;font-size:13px;font-weight:700}
    .dpt-sale-promo-card__copy a{margin-top:14px}
    .dpt-sale-promo-card img{width:100%;height:136px;object-fit:contain;display:block}
    .dpt-sale-brands{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:14px}
    .dpt-sale-brand-card{min-height:88px;display:flex;align-items:center;justify-content:center;padding:16px;text-align:center}
    .dpt-sale-brand-card span{color:#1c2f5b;font-size:20px;font-weight:900;line-height:1.2}
    .dpt-sale-brand-actions{display:flex;justify-content:flex-start}
    .dpt-sale-bottom{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);gap:18px;align-items:start}
    .dpt-sale-contact{padding:22px;background:linear-gradient(135deg,#6c2bd9 0%,#5c33f4 100%);color:#fff}
    .dpt-sale-contact h2{margin:0 0 10px;font-size:34px;line-height:1.08;font-weight:900;color:#fff}
    .dpt-sale-contact p{margin:0 0 18px;color:rgba(255,255,255,.86);font-size:15px;line-height:1.6;max-width:620px}
    .dpt-sale-contact__grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
    .dpt-sale-contact__grid textarea{grid-column:2;grid-row:1 / span 2;min-height:98px}
    .dpt-sale-contact__grid input,.dpt-sale-contact__grid textarea{width:100%;border-radius:12px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.16);padding:14px 16px;color:#fff;font-size:14px}
    .dpt-sale-contact__grid input::placeholder,.dpt-sale-contact__grid textarea::placeholder{color:rgba(255,255,255,.72)}
    .dpt-sale-contact__form button{margin-top:14px}
    .dpt-sale-bottom-benefits{padding:18px;display:grid;gap:14px}
    .dpt-sale-bottom-benefit{display:grid;grid-template-columns:48px minmax(0,1fr);gap:14px;align-items:start;padding:6px 2px}
    .dpt-sale-bottom-benefit__icon{width:48px;height:48px;border-radius:16px;background:#eef4ff;color:#1f2f5a;display:flex;align-items:center;justify-content:center;font-size:20px}
    .dpt-sale-bottom-benefit__copy h3{margin:0 0 6px;color:#13233a;font-size:18px;line-height:1.2;font-weight:900}
    .dpt-sale-bottom-benefit__copy p{margin:0;color:#5f718a;font-size:14px;line-height:1.55}
    .dpt-sale-note{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:18px;align-items:center;padding:18px 20px;border-radius:22px;background:#fff;border:1px solid rgba(19,35,58,.08);box-shadow:0 18px 42px rgba(19,35,58,.06)}
    .dpt-sale-note p{margin:0;color:#5f718a;font-size:15px;line-height:1.65}
    .dpt-sale-note__links{display:flex;gap:12px;flex-wrap:wrap}
    .dpt-sale-note__links a{display:inline-flex;align-items:center;justify-content:center;height:42px;padding:0 18px;border-radius:12px;border:1px solid rgba(19,35,58,.1);background:#fff;color:#13233a;text-decoration:none;font-size:14px;font-weight:800}
    @media (max-width:1300px){
      .dpt-sale-hero-card{grid-template-columns:1fr}
      .dpt-sale-cards{grid-template-columns:repeat(2,minmax(0,1fr))}
      .dpt-sale-brands{grid-template-columns:repeat(3,minmax(0,1fr))}
      .dpt-sale-bottom{grid-template-columns:1fr}
    }
    @media (max-width:900px){
      body.page-id-2 .wf_posts.wf-py-default{padding-top:30px!important}
      .dpt-sale-top__intro h1{font-size:38px}
      .dpt-sale-top__intro p{font-size:16px}
      .dpt-sale-hero-card__copy h2{font-size:34px}
      .dpt-sale-promo-card__body{grid-template-columns:1fr}
      .dpt-sale-promo-card img{height:170px}
      .dpt-sale-cards,.dpt-sale-brands{grid-template-columns:1fr}
      .dpt-sale-contact__grid{grid-template-columns:1fr}
      .dpt-sale-contact__grid textarea{grid-column:auto;grid-row:auto;min-height:110px}
      .dpt-sale-note{grid-template-columns:1fr}
    }
    @media (max-width:680px){
      body.page-id-2 .wf_posts>.wf-container{width:calc(100% - 16px)!important}
      body.page-id-2 .wf_posts.wf-py-default{padding-top:22px!important}
      .dpt-sale-tabs{overflow:auto;flex-wrap:nowrap;padding-bottom:4px}
      .dpt-sale-tabs span{white-space:nowrap}
      .dpt-sale-hero-card{padding:14px}
      .dpt-sale-hero-card__copy h2{font-size:28px}
      .dpt-sale-hero-card__visual{min-height:220px}
      .dpt-sale-bottom-benefit{grid-template-columns:42px 1fr}
      .dpt-sale-bottom-benefit__icon{width:42px;height:42px;border-radius:14px}
    }
    </style>
    <?php
});



/* DPT_PROMOTIONS_PAGE_TITLE_20260604 */
add_filter('pre_get_document_title', function ($title) {
    if (is_page(array(2, 'sample-page'))) {
        return 'Акции - dpt-chel.ru';
    }
    if (is_page('brendy') || dpt_is_brands_request()) {
        return 'Бренды - dpt-chel.ru';
    }
    if (is_page('o-kompanii') || dpt_is_about_request()) {
        return 'О компании - dpt-chel.ru';
    }
    if (is_page('stati') || dpt_is_blog_page_request()) {
        return 'Блог - dpt-chel.ru';
    }
    if (is_page('blog') || dpt_is_blog_terms_request()) {
        return 'Условия заказа - dpt-chel.ru';
    }
    if (is_page('kontakty') || dpt_is_contacts_request()) {
        return 'Контакты - dpt-chel.ru';
    }
    if (is_page(103) || dpt_is_support_request()) {
        return 'Помощь и поддержка - dpt-chel.ru';
    }
    return $title;
}, 20);

/* DPT_PROMOTIONS_PAGE_CLEAN_HEADER_OVERLAY_20260604 */
add_action('template_redirect', function () {
    if (!is_page(array(2, 'sample-page')) && !dpt_is_blog_terms_request() && !is_page('kontakty') && !dpt_is_contacts_request()) {
        return;
    }
    ob_start(function ($html) {
        $html = str_replace('<div class="search-results woocommerce"></div>', '', $html);
        $html = preg_replace('#<section id="wf_pagetitle" class="wf_pagetitle wf-text-center">.*?</section>#s', '', $html, 1);
        $html = preg_replace('#<div id="wf-sidebar" class="wf-col-lg-4 wf-col-md-12 wf-col-12">.*?<div id="wf-main"#s', '<div id="wf-main"', $html, 1);
        $html = preg_replace('#<div class="quickview-overlay">.*?</div>\s*</div>#s', '', $html, 1);
        return $html;
    });
}, 2);

add_action('wp_head', function () {
    if (!is_page(array(2, 'sample-page')) && !dpt_is_blog_terms_request() && !is_page('kontakty') && !dpt_is_contacts_request()) {
        return;
    }
    echo '<style id="dpt-promotions-header-overlay-clean">
[data-path=\"sample-page\"],body.page-id-2 #wf_header ul,body.page-id-2 #wf_header li,body.blog #wf_header ul,body.blog #wf_header li{list-style:none!important;margin:0!important;padding:0!important}
body.page-id-2 #wf_header .dpt-site-header__shell,body.blog #wf_header .dpt-site-header__shell{display:block!important;background:#fff!important;border-radius:28px!important;padding:14px 20px!important;box-shadow:0 8px 28px rgba(14,25,44,.12)!important}
body.page-id-2 #wf_header .dpt-site-header__row--secondary,body.blog #wf_header .dpt-site-header__row--secondary{display:grid!important;grid-template-columns:auto minmax(0,1fr) auto!important;align-items:center!important;gap:22px!important}
body.page-id-2 #wf_header .dpt-site-header__catalog,body.blog #wf_header .dpt-site-header__catalog{display:block!important}
body.page-id-2 #wf_header .dpt-site-header__catalog .product-categories-btn,body.blog #wf_header .dpt-site-header__catalog .product-categories-btn{display:inline-flex!important;align-items:center!important;gap:10px!important;height:56px!important;padding:0 28px!important;border-radius:18px!important;background:#f6921e!important;color:#fff!important;font-weight:700!important;text-transform:uppercase!important;text-decoration:none!important}
body.page-id-2 #wf_header .dpt-site-header__nav,body.blog #wf_header .dpt-site-header__nav{display:block!important}
body.page-id-2 #wf_header .dpt-site-header__nav .wf_navbar-mainmenu,body.blog #wf_header .dpt-site-header__nav .wf_navbar-mainmenu{display:flex!important;align-items:center!important;gap:28px!important;flex-wrap:nowrap!important}
body.page-id-2 #wf_header .dpt-site-header__nav .wf_navbar-mainmenu>li>a,body.blog #wf_header .dpt-site-header__nav .wf_navbar-mainmenu>li>a{display:inline-flex!important;white-space:nowrap!important;font-size:16px!important;line-height:1.2!important;color:#1e2f69!important;font-weight:700!important}
body.page-id-2 #wf_header .dpt-site-header__actions,body.blog #wf_header .dpt-site-header__actions{display:block!important}
body.page-id-2 #wf_header .dpt-site-header__actions .wf_navbar-list-right,body.blog #wf_header .dpt-site-header__actions .wf_navbar-list-right{display:inline-flex!important;align-items:center!important;gap:14px!important}
body.page-id-2 #wf_header .search-results.woocommerce,
body.page-id-2 #wf_header .search-results,
body.page-id-2 #wf_header .dpt-site-header__catalog .wf_navbar-nav,
body.page-id-2 #wf_header .dpt-site-header__catalog .dropdown-menu,
body.page-id-2 #wf_header .wf_navbar-wrapper.on .product-categories > .wf_navbar-nav,
body.page-id-2 #wf_header .product-categories.active > .wf_navbar-nav,
body.page-id-2 #wf_header .product-categories.is-open > .wf_navbar-nav,
body.blog #wf_header .search-results.woocommerce,
body.blog #wf_header .search-results,
body.blog #wf_header .dpt-site-header__catalog .wf_navbar-nav,
body.blog #wf_header .dpt-site-header__catalog .dropdown-menu,
body.blog #wf_header .wf_navbar-wrapper.on .product-categories > .wf_navbar-nav,
body.blog #wf_header .product-categories.active > .wf_navbar-nav,
body.blog #wf_header .product-categories.is-open > .wf_navbar-nav{
display:none!important;
visibility:hidden!important;
opacity:0!important;
max-height:0!important;
overflow:hidden!important;
pointer-events:none!important;
}
body.page-id-2 #wf_header .product-categories,body.blog #wf_header .product-categories{position:relative!important;}
body.page-id-2 #wf_header .product-categories .wf_mobilenav-dropdown-toggle,
body.page-id-2 #wf_header .product-categories .dpt-product-categories__toggle,
body.blog #wf_header .product-categories .wf_mobilenav-dropdown-toggle,
body.blog #wf_header .product-categories .dpt-product-categories__toggle{
display:none!important;
}
@media (max-width:1200px){
body.page-id-2 #wf_header .dpt-site-header__row--secondary,body.blog #wf_header .dpt-site-header__row--secondary{grid-template-columns:1fr!important;gap:12px!important}
body.page-id-2 #wf_header .dpt-site-header__nav .wf_navbar-mainmenu,body.blog #wf_header .dpt-site-header__nav .wf_navbar-mainmenu{flex-wrap:wrap!important;gap:14px!important}
}
body.page-id-2 #colophon.dpt-footer,body.blog #colophon.dpt-footer{margin-top:34px!important;background:#071a35!important;color:#dce6f7!important;padding:40px 0 18px!important}
body.page-id-2 #colophon.dpt-footer .wf-container,body.blog #colophon.dpt-footer .wf-container{width:min(1440px,calc(100% - 32px))!important;max-width:1440px!important}
body.page-id-2 #colophon.dpt-footer .dpt-footer__grid,body.blog #colophon.dpt-footer .dpt-footer__grid{display:grid!important;grid-template-columns:1.3fr 1fr 1fr 1fr!important;gap:28px!important}
body.page-id-2 #colophon.dpt-footer .dpt-footer__col,body.blog #colophon.dpt-footer .dpt-footer__col{min-width:0!important}
body.page-id-2 #colophon.dpt-footer .dpt-footer__col ul,body.blog #colophon.dpt-footer .dpt-footer__col ul{list-style:none!important;margin:0!important;padding:0!important;display:grid!important;gap:10px!important}
body.page-id-2 #colophon.dpt-footer h3,body.blog #colophon.dpt-footer h3{color:#fff!important;font-size:24px!important;line-height:1.2!important;margin:0 0 14px!important}
body.page-id-2 #colophon.dpt-footer a,body.page-id-2 #colophon.dpt-footer p,body.page-id-2 #colophon.dpt-footer li,body.blog #colophon.dpt-footer a,body.blog #colophon.dpt-footer p,body.blog #colophon.dpt-footer li{color:#dce6f7!important;font-size:16px!important;line-height:1.5!important;text-decoration:none!important}
body.page-id-2 #colophon.dpt-footer .dpt-footer__brand,body.blog #colophon.dpt-footer .dpt-footer__brand{color:#f6921e!important;font-size:24px!important;font-weight:700!important}
body.page-id-2 #colophon.dpt-footer .dpt-footer__links,body.blog #colophon.dpt-footer .dpt-footer__links{display:flex!important;gap:14px!important;flex-wrap:wrap!important}
body.page-id-2 #colophon.dpt-footer .dpt-footer__bottom,body.blog #colophon.dpt-footer .dpt-footer__bottom{margin-top:26px!important;border-top:1px solid rgba(255,255,255,.14)!important;padding-top:14px!important;color:#c7d5ee!important}
@media (max-width:1200px){body.page-id-2 #colophon.dpt-footer .dpt-footer__grid,body.blog #colophon.dpt-footer .dpt-footer__grid{grid-template-columns:repeat(2,minmax(0,1fr))!important}}
@media (max-width:767px){body.page-id-2 #colophon.dpt-footer .wf-container,body.blog #colophon.dpt-footer .wf-container{width:calc(100% - 16px)!important}body.page-id-2 #colophon.dpt-footer .dpt-footer__grid,body.blog #colophon.dpt-footer .dpt-footer__grid{grid-template-columns:1fr!important}}
</style>';
}, 100003);

add_action('wp_footer', function () {
    if (!is_page(array(2, 'sample-page')) && !dpt_is_blog_terms_request()) {
        return;
    }
    echo '<script id="dpt-promotions-header-overlay-cleaner">(function(){function clean(){var header=document.querySelector("#wf_header");if(header){header.querySelectorAll(".search-results.woocommerce,.search-results,.dpt-site-header__catalog .wf_navbar-nav,.dpt-site-header__catalog .dropdown-menu").forEach(function(el){if(el){el.remove();}});header.querySelectorAll(".product-categories").forEach(function(node){node.classList.remove("active");node.classList.remove("is-open");});}document.querySelectorAll("#wf-sidebar,.wf_widget-area,#search-1,#archives-1,.quickview-overlay,.quickview-model-details").forEach(function(el){if(el){el.remove();}});document.body.classList.remove("modal-open","fancybox-active");document.body.style.overflow="";document.body.style.paddingRight="";}document.addEventListener("DOMContentLoaded",clean);window.addEventListener("load",clean);setTimeout(clean,150);setTimeout(clean,800);})();</script>';
}, 100003);

add_action('wp_footer', function () {
    if (!is_page(array(2, 'sample-page')) && !dpt_is_blog_terms_request()) {
        return;
    }
    echo '<script id="dpt-promotions-footer-inline-fix">(function(){function styleFooter(){var footer=document.querySelector("#colophon.dpt-footer");if(!footer){return;}footer.style.marginTop="34px";footer.style.background="#071a35";footer.style.color="#dce6f7";footer.style.padding="40px 0 18px";var container=footer.querySelector(".wf-container");if(container){container.style.maxWidth="1440px";container.style.width="min(1440px, calc(100% - 32px))";container.style.margin="0 auto";}var grid=footer.querySelector(".dpt-footer__grid");if(grid){grid.style.display="grid";grid.style.gridTemplateColumns=window.innerWidth<=767?"1fr":(window.innerWidth<=1200?"repeat(2,minmax(0,1fr))":"1.3fr 1fr 1fr 1fr");grid.style.gap="28px";}footer.querySelectorAll(".dpt-footer__col ul").forEach(function(ul){ul.style.listStyle="none";ul.style.margin="0";ul.style.padding="0";ul.style.display="grid";ul.style.gap="10px";});footer.querySelectorAll(".dpt-footer__col h3").forEach(function(el){el.style.color="#fff";el.style.fontSize="24px";el.style.lineHeight="1.2";el.style.margin="0 0 14px";});footer.querySelectorAll(".dpt-footer__col a,.dpt-footer__col p,.dpt-footer__col li").forEach(function(el){el.style.color="#dce6f7";el.style.fontSize="16px";el.style.lineHeight="1.5";});var brand=footer.querySelector(".dpt-footer__brand");if(brand){brand.style.color="#f6921e";brand.style.fontSize="24px";brand.style.fontWeight="700";}var links=footer.querySelector(".dpt-footer__links");if(links){links.style.display="flex";links.style.gap="14px";links.style.flexWrap="wrap";}var bottom=footer.querySelector(".dpt-footer__bottom");if(bottom){bottom.style.marginTop="26px";bottom.style.borderTop="1px solid rgba(255,255,255,.14)";bottom.style.paddingTop="14px";bottom.style.color="#c7d5ee";}}document.addEventListener("DOMContentLoaded",styleFooter);window.addEventListener("load",styleFooter);window.addEventListener("resize",styleFooter);setTimeout(styleFooter,200);})();</script>';
}, 100004);

add_action('wp_head', function () {
    if (!dpt_is_blog_terms_request()) {
        return;
    }
    echo '<style id="dpt-order-terms-page-css">
body.blog .site-content,body.blog #primary,body.blog #main,body.blog #content{background:transparent!important}
body.blog .wf_pagetitle{display:none!important}
body.blog #content.site-content{opacity:0;transition:opacity .2s ease}
body.blog.dpt-terms-ready #content.site-content{opacity:1}
body.blog .dpt-terms-page{padding:24px 0 0;background:linear-gradient(180deg,#f7faff 0%,#eef4ff 100%)}
body.blog .dpt-terms-shell{width:min(1440px,calc(100% - 32px));margin:0 auto;display:grid;grid-template-columns:280px minmax(0,1fr);gap:26px;align-items:start}
body.blog .dpt-terms-sidebar{display:grid;gap:18px;position:sticky;top:24px}
body.blog .dpt-terms-nav,body.blog .dpt-terms-help,body.blog .dpt-terms-hero,body.blog .dpt-terms-card,body.blog .dpt-terms-contact-bar{background:#fff;border:1px solid rgba(19,35,58,.08);box-shadow:0 18px 44px rgba(19,35,58,.07)}
body.blog .dpt-terms-nav{border-radius:22px;overflow:hidden}
body.blog .dpt-terms-nav strong{display:block;background:#13233a;color:#fff;padding:18px 20px;font-size:20px;line-height:1.2}
body.blog .dpt-terms-nav ol{list-style:none;margin:0;padding:0}
body.blog .dpt-terms-nav li{border-top:1px solid rgba(19,35,58,.08)}
body.blog .dpt-terms-nav a{display:flex;padding:15px 20px;color:#13233a;text-decoration:none;font-size:15px;font-weight:700;line-height:1.4}
body.blog .dpt-terms-nav li.is-active a{background:#ff8a00;color:#fff}
body.blog .dpt-terms-help{border-radius:22px;padding:20px;background:linear-gradient(180deg,#13233a 0%,#1d2d4a 100%);color:#e6eefb}
body.blog .dpt-terms-help h3{margin:0 0 10px;font-size:24px;line-height:1.15;color:#fff}
body.blog .dpt-terms-help p{margin:0 0 16px;color:#cdd9ef;font-size:14px;line-height:1.55}
body.blog .dpt-terms-help__links{display:grid;gap:10px}
body.blog .dpt-terms-help__links a{display:flex;align-items:center;gap:10px;color:#fff;text-decoration:none;font-size:15px;font-weight:600}
body.blog .dpt-terms-main{display:grid;gap:18px}
body.blog .dpt-terms-hero{display:grid;grid-template-columns:minmax(0,1fr) 240px;gap:22px;border-radius:26px;padding:28px}
body.blog .dpt-terms-breadcrumbs{display:flex;gap:10px;align-items:center;color:#7d8da5;font-size:14px;font-weight:600;margin-bottom:10px}
body.blog .dpt-terms-breadcrumbs span{opacity:.5}
body.blog .dpt-terms-hero h1{margin:0 0 10px;color:#13233a;font-size:46px;line-height:1.05;font-weight:900}
body.blog .dpt-terms-hero p{margin:0;max-width:680px;color:#5b6c86;font-size:17px;line-height:1.55}
body.blog .dpt-terms-hero__visual{display:flex;align-items:center;justify-content:center}
body.blog .dpt-terms-hero__visual img{width:100%;max-width:220px;height:auto;object-fit:contain;display:block}
body.blog .dpt-terms-cards{display:grid;gap:16px}
body.blog .dpt-terms-card{display:grid;grid-template-columns:74px minmax(0,1fr);gap:18px;border-radius:22px;padding:24px}
body.blog .dpt-terms-card__icon{width:74px;height:74px;border-radius:22px;background:#fff5e8;color:#ff8a00;display:flex;align-items:center;justify-content:center;font-size:28px}
body.blog .dpt-terms-card__head{font-size:24px;line-height:1.2;font-weight:900;color:#13233a;margin-bottom:10px}
body.blog .dpt-terms-card__head span{color:#ff8a00}
body.blog .dpt-terms-card ul{margin:0;padding-left:18px;display:grid;gap:8px}
body.blog .dpt-terms-card li{color:#4f6078;font-size:16px;line-height:1.6}
body.blog .dpt-terms-contact-bar{display:flex;flex-wrap:wrap;gap:18px;border-radius:20px;padding:18px 22px}
body.blog .dpt-terms-contact-bar a{display:inline-flex;align-items:center;gap:10px;color:#13233a;text-decoration:none;font-size:15px;font-weight:700}
@media (max-width:1200px){body.blog .dpt-terms-shell{grid-template-columns:1fr}body.blog .dpt-terms-sidebar{position:static}body.blog .dpt-terms-hero{grid-template-columns:1fr}}
@media (max-width:767px){body.blog .dpt-terms-page{padding:14px 0 0}body.blog .dpt-terms-shell{width:calc(100% - 16px);gap:14px}body.blog .dpt-terms-nav strong{padding:16px 18px;font-size:18px}body.blog .dpt-terms-nav a{padding:12px 16px;font-size:14px}body.blog .dpt-terms-help{padding:16px}body.blog .dpt-terms-hero{padding:18px;border-radius:20px}body.blog .dpt-terms-hero h1{font-size:32px}body.blog .dpt-terms-hero p{font-size:15px}body.blog .dpt-terms-card{grid-template-columns:1fr;padding:18px}body.blog .dpt-terms-card__icon{width:56px;height:56px;border-radius:16px;font-size:22px}body.blog .dpt-terms-card__head{font-size:20px}body.blog .dpt-terms-card li{font-size:15px}body.blog .dpt-terms-contact-bar{padding:16px;gap:12px}}
</style>';
}, 100005);

add_action('wp_footer', function () {
    if (!dpt_is_blog_terms_request() || !function_exists('dpt_render_order_terms_page')) {
        return;
    }
    $html = '<div id="content" class="site-content">' . dpt_render_order_terms_page() . '</div><!-- #content -->';
    echo '<script id="dpt-blog-terms-replace">(function(){function renderTerms(){var content=document.querySelector("#content.site-content");if(content){content.outerHTML=' . wp_json_encode($html) . ';}document.querySelectorAll("#wf-sidebar,.wf_widget-area,#search-1,#archives-1,.search-results.woocommerce,.search-results,.wf_pagetitle").forEach(function(el){if(el){el.remove();}});document.body.classList.add("dpt-terms-ready");}document.addEventListener("DOMContentLoaded",renderTerms);window.addEventListener("load",renderTerms);setTimeout(renderTerms,120);setTimeout(renderTerms,700);})();</script>';
}, 100006);


/* DPT_CATALOG_REDESIGN_20260613 */
function dpt_is_catalog_page_request() {
    return is_page(array(3848, 'catalog'));
}

function dpt_is_catalog_view_request() {
    return dpt_is_catalog_page_request() || (function_exists('is_product_category') && is_product_category());
}

function dpt_catalog_current_term() {
    if (function_exists('is_product_category') && is_product_category()) {
        $term = get_queried_object();
        if ($term instanceof WP_Term) {
            return $term;
        }
    }
    return null;
}

function dpt_catalog_base_url($term = null) {
    if ($term instanceof WP_Term) {
        return get_term_link($term);
    }
    return home_url('/catalog/');
}

function dpt_catalog_current_url() {
    $scheme = is_ssl() ? 'https://' : 'http://';
    return $scheme . (isset($_SERVER['HTTP_HOST']) ? $_SERVER['HTTP_HOST'] : 'dpt-chel.ru') . (isset($_SERVER['REQUEST_URI']) ? $_SERVER['REQUEST_URI'] : '/catalog/');
}

function dpt_catalog_term_image($term) {
    $thumb_id = get_term_meta($term->term_id, 'thumbnail_id', true);
    if ($thumb_id) {
        $img = wp_get_attachment_image_url($thumb_id, 'medium');
        if ($img) {
            return $img;
        }
    }
    return wc_placeholder_img_src('medium');
}

function dpt_catalog_term_active($term, $current_term, $selected_terms = array()) {
    if (!empty($selected_terms) && in_array((int) $term->term_id, $selected_terms, true)) {
        return true;
    }
    if (!$current_term instanceof WP_Term) {
        return false;
    }
    if ((int) $current_term->term_id === (int) $term->term_id) {
        return true;
    }
    $ancestors = get_ancestors($current_term->term_id, 'product_cat');
    return in_array((int) $term->term_id, array_map('intval', $ancestors), true);
}

function dpt_catalog_category_terms($current_term = null) {
    if ($current_term instanceof WP_Term) {
        $children = get_terms(array(
            'taxonomy'   => 'product_cat',
            'parent'     => $current_term->term_id,
            'hide_empty' => false,
            'orderby'    => 'menu_order',
            'order'      => 'ASC',
        ));
        if (!is_wp_error($children) && !empty($children)) {
            return $children;
        }
    }

    $terms = get_terms(array(
        'taxonomy'   => 'product_cat',
        'parent'     => 0,
        'hide_empty' => false,
        'orderby'    => 'menu_order',
        'order'      => 'ASC',
    ));

    return is_wp_error($terms) ? array() : $terms;
}

function dpt_catalog_sidebar_categories($current_term = null) {
    if ($current_term instanceof WP_Term) {
        $parent_id = $current_term->parent ? $current_term->parent : $current_term->term_id;
        $terms = get_terms(array(
            'taxonomy'   => 'product_cat',
            'parent'     => $parent_id,
            'hide_empty' => false,
            'orderby'    => 'menu_order',
            'order'      => 'ASC',
        ));
        if (!is_wp_error($terms) && !empty($terms)) {
            return $terms;
        }
    }

    return dpt_catalog_category_terms(null);
}

function dpt_catalog_subcategory_terms($current_term = null, $selected_categories = array()) {
    $parent_ids = array();
    $items = array();

    if ($current_term instanceof WP_Term) {
        $parent_ids[] = (int) $current_term->term_id;
    } elseif (!empty($selected_categories)) {
        $parent_ids = array_map('intval', $selected_categories);
    }

    if (empty($parent_ids)) {
        return array();
    }

    foreach ($parent_ids as $parent_id) {
        $children = get_terms(array(
            'taxonomy'   => 'product_cat',
            'parent'     => $parent_id,
            'hide_empty' => false,
            'orderby'    => 'menu_order',
            'order'      => 'ASC',
        ));

        if (is_wp_error($children) || empty($children)) {
            continue;
        }

        foreach ($children as $child) {
            $items[$child->term_id] = array(
                'term'      => $child,
                'parent_id' => (int) $parent_id,
            );
        }
    }

    return array_values($items);
}

function dpt_catalog_get_attribute_taxonomies() {
    static $taxonomies = null;
    if ($taxonomies !== null) {
        return $taxonomies;
    }

    $taxonomies = array();
    foreach (get_object_taxonomies('product', 'objects') as $slug => $taxonomy) {
        if (in_array($slug, array('product_cat', 'product_tag', 'product_visibility', 'product_shipping_class'), true)) {
            continue;
        }
        $taxonomies[$slug] = $taxonomy;
    }

    return $taxonomies;
}

function dpt_catalog_find_taxonomy($keywords = array(), $preferred = array()) {
    $taxonomies = dpt_catalog_get_attribute_taxonomies();

    foreach ($preferred as $slug) {
        if (isset($taxonomies[$slug])) {
            return $slug;
        }
    }

    foreach ($taxonomies as $slug => $taxonomy) {
        $haystack = mb_strtolower($slug . ' ' . $taxonomy->label . ' ' . $taxonomy->name);
        foreach ($keywords as $keyword) {
            if (mb_strpos($haystack, mb_strtolower($keyword)) !== false) {
                return $slug;
            }
        }
    }

    return null;
}

function dpt_catalog_tax_filter_map() {
    return array(
        'brand'      => array('label' => 'Производитель', 'taxonomy' => dpt_catalog_find_taxonomy(array('бренд', 'brand', 'производ'), array('product_brand'))),
        'tool_type'  => array('label' => 'Тип инструмента', 'taxonomy' => dpt_catalog_find_taxonomy(array('тип', 'инструмент', 'tool type', 'вид'))),
        'material'   => array('label' => 'Материал обработки', 'taxonomy' => dpt_catalog_find_taxonomy(array('материал', 'обработки', 'material'))),
        'coating'    => array('label' => 'Покрытие', 'taxonomy' => dpt_catalog_find_taxonomy(array('покрытие', 'coating'))),
        'series'     => array('label' => 'Серия', 'taxonomy' => dpt_catalog_find_taxonomy(array('серия', 'series'))),
        'shank'      => array('label' => 'Хвостовик', 'taxonomy' => dpt_catalog_find_taxonomy(array('хвостовик', 'shank'))),
        'diameter'   => array('label' => 'Диаметр', 'taxonomy' => dpt_catalog_find_taxonomy(array('диаметр', 'diameter', 'diametr'))),
    );
}

function dpt_catalog_terms_for_taxonomy($taxonomy, $limit = 100) {
    if (!$taxonomy || !taxonomy_exists($taxonomy)) {
        return array();
    }

    $terms = get_terms(array(
        'taxonomy'   => $taxonomy,
        'hide_empty' => false,
        'number'     => $limit,
        'orderby'    => 'name',
        'order'      => 'ASC',
    ));

    return is_wp_error($terms) ? array() : $terms;
}

function dpt_catalog_numeric_term_options($taxonomy) {
    $terms = dpt_catalog_terms_for_taxonomy($taxonomy, 300);
    $options = array();

    foreach ($terms as $term) {
        if (preg_match('/(\d+(?:[.,]\d+)?)/u', $term->name, $m)) {
            $value = (float) str_replace(',', '.', $m[1]);
            $options[$term->term_id] = array(
                'term'  => $term,
                'value' => $value,
            );
        }
    }

    uasort($options, function ($a, $b) {
        return $a['value'] <=> $b['value'];
    });

    return $options;
}

function dpt_catalog_request_value($key, $default = '') {
    if (!isset($_GET[$key])) {
        return $default;
    }
    return sanitize_text_field(wp_unslash($_GET[$key]));
}

function dpt_catalog_request_array($key) {
    if (empty($_GET[$key])) {
        return array();
    }
    $raw = wp_unslash($_GET[$key]);
    $raw = is_array($raw) ? $raw : array($raw);
    return array_values(array_filter(array_map('absint', $raw)));
}

function dpt_catalog_build_query($current_term = null) {
    $per_page = (int) dpt_catalog_request_value('per_page', 24);
    if (!in_array($per_page, array(24, 48, 96), true)) {
        $per_page = 24;
    }

    $paged = max(1, (int) get_query_var('paged', 1));
    $sort = dpt_catalog_request_value('sort', 'popular');
    $view = dpt_catalog_request_value('view', 'grid');
    $selected_categories = dpt_catalog_request_array('cats');
    $selected_subcategories = dpt_catalog_request_array('subcats');
    $brand = absint(dpt_catalog_request_value('brand'));
    $tool_type = absint(dpt_catalog_request_value('tool_type'));
    $material = absint(dpt_catalog_request_value('material'));
    $coating = absint(dpt_catalog_request_value('coating'));
    $series = absint(dpt_catalog_request_value('series'));
    $shank = absint(dpt_catalog_request_value('shank'));
    $diameter_from = dpt_catalog_request_value('diameter_from');
    $diameter_to = dpt_catalog_request_value('diameter_to');
    $min_price = dpt_catalog_request_value('min_price');
    $max_price = dpt_catalog_request_value('max_price');
    $stock = dpt_catalog_request_value('stock');

    $map = dpt_catalog_tax_filter_map();

    $args = array(
        'post_type'      => 'product',
        'post_status'    => 'publish',
        'posts_per_page' => $per_page,
        'paged'          => $paged,
        'orderby'        => 'date',
        'order'          => 'DESC',
    );

    $tax_query = array('relation' => 'AND');

    if ($current_term instanceof WP_Term) {
        $tax_query[] = array(
            'taxonomy'         => 'product_cat',
            'field'            => 'term_id',
            'terms'            => array((int) $current_term->term_id),
            'include_children' => true,
        );
    } elseif (!empty($selected_categories)) {
        $tax_query[] = array(
            'taxonomy'         => 'product_cat',
            'field'            => 'term_id',
            'terms'            => $selected_categories,
            'include_children' => true,
        );
    }

    if (!empty($selected_subcategories)) {
        $tax_query[] = array(
            'taxonomy'         => 'product_cat',
            'field'            => 'term_id',
            'terms'            => $selected_subcategories,
            'include_children' => true,
        );
    }

    $tax_values = array(
        'brand'     => $brand,
        'tool_type' => $tool_type,
        'material'  => $material,
        'coating'   => $coating,
        'series'    => $series,
        'shank'     => $shank,
    );

    foreach ($tax_values as $key => $term_id) {
        $taxonomy = !empty($map[$key]['taxonomy']) ? $map[$key]['taxonomy'] : null;
        if ($taxonomy && $term_id) {
            $tax_query[] = array(
                'taxonomy' => $taxonomy,
                'field'    => 'term_id',
                'terms'    => array($term_id),
            );
        }
    }

    if (!empty($map['diameter']['taxonomy']) && ($diameter_from !== '' || $diameter_to !== '')) {
        $numeric_terms = dpt_catalog_numeric_term_options($map['diameter']['taxonomy']);
        $from = $diameter_from !== '' ? (float) str_replace(',', '.', $diameter_from) : null;
        $to   = $diameter_to !== '' ? (float) str_replace(',', '.', $diameter_to) : null;
        $term_ids = array();
        foreach ($numeric_terms as $term_id => $item) {
            $value = $item['value'];
            if (($from === null || $value >= $from) && ($to === null || $value <= $to)) {
                $term_ids[] = (int) $term_id;
            }
        }
        if (!empty($term_ids)) {
            $tax_query[] = array(
                'taxonomy' => $map['diameter']['taxonomy'],
                'field'    => 'term_id',
                'terms'    => $term_ids,
            );
        }
    }

    if (count($tax_query) > 1) {
        $args['tax_query'] = $tax_query;
    }

    $meta_query = array();
    if ($min_price !== '') {
        $meta_query[] = array(
            'key'     => '_price',
            'value'   => (float) str_replace(',', '.', $min_price),
            'type'    => 'DECIMAL',
            'compare' => '>=',
        );
    }
    if ($max_price !== '') {
        $meta_query[] = array(
            'key'     => '_price',
            'value'   => (float) str_replace(',', '.', $max_price),
            'type'    => 'DECIMAL',
            'compare' => '<=',
        );
    }
    if ($stock === 'instock') {
        $meta_query[] = array(
            'key'   => '_stock_status',
            'value' => 'instock',
        );
    } elseif ($stock === 'onrequest') {
        $meta_query[] = array(
            'key'     => '_stock_status',
            'value'   => 'instock',
            'compare' => '!=',
        );
    }
    if (!empty($meta_query)) {
        $args['meta_query'] = $meta_query;
    }

    switch ($sort) {
        case 'price':
            $args['meta_key'] = '_price';
            $args['orderby'] = 'meta_value_num';
            $args['order'] = 'ASC';
            break;
        case 'name':
            $args['orderby'] = 'title';
            $args['order'] = 'ASC';
            break;
        case 'new':
            $args['orderby'] = 'date';
            $args['order'] = 'DESC';
            break;
        case 'popular':
        default:
            $args['meta_key'] = 'total_sales';
            $args['orderby'] = 'meta_value_num';
            $args['order'] = 'DESC';
            break;
    }

    return array(
        'query'   => new WP_Query($args),
        'per_page'=> $per_page,
        'paged'   => $paged,
        'sort'    => $sort,
        'view'    => in_array($view, array('grid', 'list'), true) ? $view : 'grid',
        'selected_categories' => $selected_categories,
        'selected_subcategories' => $selected_subcategories,
        'selected_values' => array(
            'brand'         => $brand,
            'tool_type'     => $tool_type,
            'material'      => $material,
            'coating'       => $coating,
            'series'        => $series,
            'shank'         => $shank,
            'diameter_from' => $diameter_from,
            'diameter_to'   => $diameter_to,
            'min_price'     => $min_price,
            'max_price'     => $max_price,
            'stock'         => $stock,
        ),
        'map' => $map,
    );
}

function dpt_catalog_url_with_args($base, $args = array(), $remove = array()) {
    $query = $_GET;
    foreach ($remove as $key) {
        unset($query[$key]);
    }
    foreach ($args as $key => $value) {
        if ($value === '' || $value === null || $value === array()) {
            unset($query[$key]);
        } else {
            $query[$key] = $value;
        }
    }
    return esc_url(add_query_arg($query, $base));
}

function dpt_catalog_hidden_fields($exclude = array()) {
    foreach ($_GET as $key => $value) {
        if (in_array($key, $exclude, true)) {
            continue;
        }
        if (is_array($value)) {
            foreach ($value as $item) {
                echo '<input type="hidden" name="' . esc_attr($key) . '[]" value="' . esc_attr(sanitize_text_field(wp_unslash($item))) . '">';
            }
        } else {
            echo '<input type="hidden" name="' . esc_attr($key) . '" value="' . esc_attr(sanitize_text_field(wp_unslash($value))) . '">';
        }
    }
}

function dpt_catalog_badge($product) {
    if (!$product instanceof WC_Product) {
        return '';
    }
    if ($product->is_on_sale()) {
        return 'Акция';
    }
    if ($product->is_featured()) {
        return 'Хит продаж';
    }
    $created = $product->get_date_created();
    if ($created && (time() - $created->getTimestamp()) < DAY_IN_SECONDS * 45) {
        return 'Новинка';
    }
    return '';
}

function dpt_catalog_product_variants($product) {
    if (!$product instanceof WC_Product_Variable) {
        return array();
    }

    $variants = array();
    foreach ($product->get_available_variations() as $variation_data) {
        if (empty($variation_data['variation_id'])) {
            continue;
        }
        $variation = wc_get_product($variation_data['variation_id']);
        if (!$variation instanceof WC_Product_Variation) {
            continue;
        }

        $parts = array();
        if (!empty($variation_data['attributes']) && is_array($variation_data['attributes'])) {
            foreach ($variation_data['attributes'] as $taxonomy => $value) {
                if ($value === '') {
                    continue;
                }
                $label = wc_attribute_label(str_replace('attribute_', '', $taxonomy), $product);
                if (taxonomy_exists(str_replace('attribute_', '', $taxonomy))) {
                    $term = get_term_by('slug', $value, str_replace('attribute_', '', $taxonomy));
                    $value = $term && !is_wp_error($term) ? $term->name : $value;
                }
                $parts[] = trim($label . ': ' . $value);
            }
        }

        if (empty($parts)) {
            $parts[] = $variation->get_name();
        }

        $variants[] = array(
            'variation_id' => (int) $variation->get_id(),
            'label'        => implode(' / ', $parts),
            'price_html'   => $variation->get_price_html(),
            'price_value'  => (float) $variation->get_price(),
            'stock_text'   => $variation->is_in_stock() ? 'В наличии' : 'Под заказ',
            'stock_class'  => $variation->is_in_stock() ? 'is-instock' : 'is-onrequest',
            'purchasable'  => $variation->is_purchasable(),
            'in_stock'     => $variation->is_in_stock(),
            'attributes'   => !empty($variation_data['attributes']) && is_array($variation_data['attributes']) ? $variation_data['attributes'] : array(),
        );
    }

    usort($variants, function ($a, $b) {
        return ($a['price_value'] <=> $b['price_value']);
    });

    return $variants;
}

function dpt_catalog_product_card($product, $view = 'grid') {
    if (!$product instanceof WC_Product) {
        return;
    }

    $badge = dpt_catalog_badge($product);
    $sku = $product->get_sku();
    $stock_text = $product->is_in_stock() ? 'В наличии' : 'Под заказ';
    $stock_class = $product->is_in_stock() ? 'is-instock' : 'is-onrequest';
    $permalink = get_permalink($product->get_id());
    $image = $product->get_image('woocommerce_thumbnail', array('loading' => 'lazy'));
    $variants = dpt_catalog_product_variants($product);
    $has_variants = !empty($variants);
    $initial_variant = $has_variants ? $variants[0] : null;
    $price_html = $has_variants ? $initial_variant['price_html'] : $product->get_price_html();
    $price_value = $has_variants ? (float) $initial_variant['price_value'] : (float) $product->get_price();
    $price_suffix = $has_variants ? wp_strip_all_tags($product->get_price_suffix()) : wp_strip_all_tags($product->get_price_suffix());
    $stock_text = $has_variants ? $initial_variant['stock_text'] : $stock_text;
    $stock_class = $has_variants ? $initial_variant['stock_class'] : $stock_class;

    echo '<article class="dpt-catalog-product-card dpt-catalog-product-card--' . esc_attr($view) . '">';
    if ($badge) {
        echo '<span class="dpt-catalog-product-card__badge">' . esc_html($badge) . '</span>';
    }
    echo '<a class="dpt-catalog-product-card__image" href="' . esc_url($permalink) . '">' . $image . '</a>';
    echo '<div class="dpt-catalog-product-card__body">';
    echo '<a class="dpt-catalog-product-card__title" href="' . esc_url($permalink) . '">' . esc_html($product->get_name()) . '</a>';
    if ($sku) {
        echo '<div class="dpt-catalog-product-card__sku">Артикул / SKU: ' . esc_html($sku) . '</div>';
    }
    echo '<div class="dpt-catalog-product-card__stock ' . esc_attr($stock_class) . '"><span></span>' . esc_html($stock_text) . '</div>';
    echo '<div class="dpt-catalog-product-card__price" data-dpt-card-price data-unit-price="' . esc_attr($price_value) . '" data-price-suffix="' . esc_attr($price_suffix) . '">' . wp_kses_post($price_html) . '</div>';

    if ($has_variants) {
        echo '<div class="dpt-catalog-product-card__variant-wrap">';
        echo '<label class="dpt-catalog-product-card__variant-label">Выберите вариант</label>';
        echo '<select class="dpt-catalog-product-card__variant-select" data-dpt-variation-select>';
        foreach ($variants as $index => $variant) {
            echo '<option value="' . esc_attr($variant['variation_id']) . '" data-price-html="' . esc_attr(wp_strip_all_tags($variant['price_html'])) . '" data-price-value="' . esc_attr($variant['price_value']) . '" data-price-suffix="' . esc_attr(wp_strip_all_tags($product->get_price_suffix())) . '" data-stock-text="' . esc_attr($variant['stock_text']) . '" data-stock-class="' . esc_attr($variant['stock_class']) . '" data-can-buy="' . esc_attr($variant['purchasable'] && $variant['in_stock'] ? '1' : '0') . '" data-attributes="' . esc_attr(wp_json_encode($variant['attributes'])) . '"' . selected($index, 0, false) . '>' . esc_html($variant['label']) . '</option>';
        }
        echo '</select>';
        echo '</div>';
    }

    echo '<form class="dpt-catalog-product-card__actions" action="' . esc_url(remove_query_arg(array('add-to-cart', 'quantity', 'variation_id'))) . '" method="post">';
    echo '<a class="dpt-catalog-product-card__more" href="' . esc_url($permalink) . '">Подробнее</a>';
    if ($has_variants) {
        echo '<input type="hidden" name="add-to-cart" value="' . esc_attr($product->get_id()) . '" data-dpt-card-product-id>';
        echo '<input type="hidden" name="product_id" value="' . esc_attr($product->get_id()) . '">';
        echo '<input type="hidden" name="variation_id" value="' . esc_attr($initial_variant['variation_id']) . '" data-dpt-variation-id>';
        echo '<div data-dpt-variation-attrs>';
        foreach ($initial_variant['attributes'] as $attr_name => $attr_value) {
            echo '<input type="hidden" name="' . esc_attr($attr_name) . '" value="' . esc_attr($attr_value) . '">';
        }
        echo '</div>';
        echo '<div class="dpt-catalog-product-card__buy">';
        echo '<div class="dpt-catalog-qty">';
        echo '<button type="button" class="dpt-catalog-qty__btn" data-step="-1" aria-label="Уменьшить">-</button>';
        echo '<input type="number" class="qty" name="quantity" min="1" value="1" step="1">';
        echo '<button type="button" class="dpt-catalog-qty__btn" data-step="1" aria-label="Увеличить">+</button>';
        echo '</div>';
        echo '<button type="submit" class="dpt-catalog-product-card__cart" data-dpt-card-submit ' . (($initial_variant['purchasable'] && $initial_variant['in_stock']) ? '' : 'disabled') . '>В корзину</button>';
        echo '</div>';
    } elseif ($product->is_type('simple') && $product->is_purchasable()) {
        echo '<input type="hidden" name="add-to-cart" value="' . esc_attr($product->get_id()) . '">';
        echo '<div class="dpt-catalog-product-card__buy">';
        echo '<div class="dpt-catalog-qty">';
        echo '<button type="button" class="dpt-catalog-qty__btn" data-step="-1" aria-label="Уменьшить">-</button>';
        echo '<input type="number" class="qty" name="quantity" min="1" value="1" step="1">';
        echo '<button type="button" class="dpt-catalog-qty__btn" data-step="1" aria-label="Увеличить">+</button>';
        echo '</div>';
        echo '<button type="submit" class="dpt-catalog-product-card__cart"' . ($product->is_in_stock() ? '' : ' disabled') . '>В корзину</button>';
        echo '</div>';
    } else {
        echo '<a class="dpt-catalog-product-card__cart dpt-catalog-product-card__cart--link" href="' . esc_url($permalink) . '">В корзину</a>';
    }
    echo '</form>';
    echo '</div>';
    echo '</article>';
}

function dpt_render_catalog_view() {
    $current_term = dpt_catalog_current_term();
    $base_url = dpt_catalog_base_url($current_term);
    $query_data = dpt_catalog_build_query($current_term);
    $query = $query_data['query'];
    $view = $query_data['view'];
    $sort = $query_data['sort'];
    $per_page = $query_data['per_page'];
    $paged = $query_data['paged'];
    $selected_categories = $query_data['selected_categories'];
    $selected_subcategories = $query_data['selected_subcategories'];
    $selected = $query_data['selected_values'];
    $map = $query_data['map'];

    $cards = dpt_catalog_category_terms($current_term);
    $sidebar_categories = dpt_catalog_sidebar_categories($current_term);
    $subcategory_terms = dpt_catalog_subcategory_terms($current_term, $selected_categories);
    ob_start();
    ?>
    <div id="content" class="site-content dpt-catalog-site-content">
        <section class="dpt-catalog-page" data-dpt-catalog-page>
            <div class="dpt-catalog-shell">
                <button type="button" class="dpt-catalog-mobile-filters-btn" data-dpt-open-filters>
                    <i class="far fa-sliders"></i> Фильтры
                </button>

                <?php if (function_exists('wc_print_notices')) : ?>
                    <div class="dpt-catalog-notices"><?php wc_print_notices(); ?></div>
                <?php endif; ?>

                <div class="dpt-catalog-layout">
                    <aside class="dpt-catalog-sidebar" data-dpt-filter-drawer>
                        <div class="dpt-catalog-sidebar__head">
                            <h2>Подбор инструмента</h2>
                            <a href="<?php echo esc_url($base_url); ?>">Сбросить всё</a>
                        </div>
                        <form method="get" action="<?php echo esc_url($base_url); ?>" class="dpt-catalog-filters" data-dpt-filter-form>
                            <div class="dpt-catalog-filter">
                                <h3>Категории</h3>
                                <div class="dpt-catalog-filter__checks">
                                    <?php foreach ($sidebar_categories as $term) : ?>
                                        <label class="dpt-catalog-check">
                                            <input type="checkbox" name="cats[]" value="<?php echo esc_attr($term->term_id); ?>" <?php checked(in_array((int) $term->term_id, $selected_categories, true)); ?>>
                                            <span><?php echo esc_html($term->name); ?> <em>(<?php echo esc_html($term->count); ?>)</em></span>
                                        </label>
                                    <?php endforeach; ?>
                                </div>
                            </div>

                            <?php if (!empty($subcategory_terms)) : ?>
                                <div class="dpt-catalog-filter">
                                    <h3>Подкатегории</h3>
                                    <div class="dpt-catalog-filter__checks dpt-catalog-filter__checks--subcats" data-dpt-subcategory-list>
                                        <?php foreach ($subcategory_terms as $item) : $term = $item['term']; ?>
                                            <label class="dpt-catalog-check">
                                                <input type="checkbox" name="subcats[]" value="<?php echo esc_attr($term->term_id); ?>" data-parent-cat="<?php echo esc_attr((int) $item['parent_id']); ?>" <?php checked(in_array((int) $term->term_id, $selected_subcategories, true)); ?>>
                                                <span><?php echo esc_html($term->name); ?> <em>(<?php echo esc_html($term->count); ?>)</em></span>
                                            </label>
                                        <?php endforeach; ?>
                                    </div>
                                </div>
                            <?php endif; ?>

                            <?php foreach (array('brand', 'tool_type', 'material', 'coating', 'series', 'shank') as $filter_key) :
                                $taxonomy = !empty($map[$filter_key]['taxonomy']) ? $map[$filter_key]['taxonomy'] : null;
                                if (!$taxonomy) {
                                    continue;
                                }
                                $terms = dpt_catalog_terms_for_taxonomy($taxonomy);
                                if (empty($terms)) {
                                    continue;
                                }
                                ?>
                                <div class="dpt-catalog-filter">
                                    <h3><?php echo esc_html($map[$filter_key]['label']); ?></h3>
                                    <div class="dpt-catalog-filter__select-wrap">
                                        <select name="<?php echo esc_attr($filter_key); ?>">
                                            <option value="">Выберите <?php echo esc_html(mb_strtolower($map[$filter_key]['label'])); ?></option>
                                            <?php foreach ($terms as $term) : ?>
                                                <option value="<?php echo esc_attr($term->term_id); ?>" <?php selected((int) $selected[$filter_key], (int) $term->term_id); ?>><?php echo esc_html($term->name); ?></option>
                                            <?php endforeach; ?>
                                        </select>
                                    </div>
                                </div>
                            <?php endforeach; ?>

                            <?php if (!empty($map['diameter']['taxonomy'])) :
                                $diameter_terms = dpt_catalog_numeric_term_options($map['diameter']['taxonomy']);
                                if (!empty($diameter_terms)) : ?>
                                    <div class="dpt-catalog-filter">
                                        <h3>Диаметр</h3>
                                        <div class="dpt-catalog-filter__range dpt-catalog-filter__range--selects">
                                            <select name="diameter_from">
                                                <option value="">От</option>
                                                <?php foreach ($diameter_terms as $term_data) : ?>
                                                    <option value="<?php echo esc_attr($term_data['value']); ?>" <?php selected((string) $selected['diameter_from'], (string) $term_data['value']); ?>><?php echo esc_html($term_data['term']->name); ?></option>
                                                <?php endforeach; ?>
                                            </select>
                                            <select name="diameter_to">
                                                <option value="">До</option>
                                                <?php foreach ($diameter_terms as $term_data) : ?>
                                                    <option value="<?php echo esc_attr($term_data['value']); ?>" <?php selected((string) $selected['diameter_to'], (string) $term_data['value']); ?>><?php echo esc_html($term_data['term']->name); ?></option>
                                                <?php endforeach; ?>
                                            </select>
                                        </div>
                                    </div>
                                <?php endif; ?>
                            <?php endif; ?>

                            <div class="dpt-catalog-filter">
                                <h3>Цена</h3>
                                <div class="dpt-catalog-filter__range">
                                    <input type="number" name="min_price" placeholder="От" value="<?php echo esc_attr($selected['min_price']); ?>">
                                    <input type="number" name="max_price" placeholder="До" value="<?php echo esc_attr($selected['max_price']); ?>">
                                </div>
                            </div>

                            <div class="dpt-catalog-filter">
                                <h3>Наличие</h3>
                                <label class="dpt-catalog-check">
                                    <input type="radio" name="stock" value="instock" <?php checked($selected['stock'], 'instock'); ?>>
                                    <span>Только в наличии</span>
                                </label>
                                <label class="dpt-catalog-check">
                                    <input type="radio" name="stock" value="onrequest" <?php checked($selected['stock'], 'onrequest'); ?>>
                                    <span>Под заказ / предзаказ</span>
                                </label>
                            </div>

                            <div class="dpt-catalog-filter__actions">
                                <button type="submit" class="dpt-catalog-btn dpt-catalog-btn--primary">Показать товары</button>
                                <a class="dpt-catalog-btn dpt-catalog-btn--ghost" href="<?php echo esc_url($base_url); ?>">Сбросить</a>
                            </div>
                        </form>
                    </aside>

                    <div class="dpt-catalog-main">
                        <?php if (!empty($cards)) : ?>
                            <div class="dpt-catalog-cards">
                                <?php foreach ($cards as $term) : ?>
                                    <a class="dpt-catalog-category-card<?php echo dpt_catalog_term_active($term, $current_term, $selected_categories) ? ' is-active' : ''; ?>" href="<?php echo esc_url(get_term_link($term)); ?>" data-dpt-category-card data-term-id="<?php echo esc_attr((int) $term->term_id); ?>">
                                        <div class="dpt-catalog-category-card__image">
                                            <img src="<?php echo esc_url(dpt_catalog_term_image($term)); ?>" alt="<?php echo esc_attr($term->name); ?>">
                                        </div>
                                        <div class="dpt-catalog-category-card__body">
                                            <h3><?php echo esc_html($term->name); ?></h3>
                                            <p><?php echo esc_html($term->count); ?> товаров</p>
                                        </div>
                                    </a>
                                <?php endforeach; ?>
                            </div>
                        <?php endif; ?>

                        <div class="dpt-catalog-toolbar">
                            <div class="dpt-catalog-toolbar__left">
                                <div class="dpt-catalog-view-toggle" data-dpt-view-toggle>
                                    <button type="button" class="<?php echo 'grid' === $view ? 'is-active' : ''; ?>" data-view="grid" aria-label="Сетка"><i class="far fa-grid-2"></i></button>
                                    <button type="button" class="<?php echo 'list' === $view ? 'is-active' : ''; ?>" data-view="list" aria-label="Список"><i class="far fa-list"></i></button>
                                </div>
                                <div class="dpt-catalog-toolbar__count">Найдено товаров: <?php echo esc_html((int) $query->found_posts); ?></div>
                            </div>
                            <form method="get" action="<?php echo esc_url($base_url); ?>" class="dpt-catalog-toolbar__controls">
                                <?php dpt_catalog_hidden_fields(array('sort', 'per_page', 'view', 'paged')); ?>
                                <input type="hidden" name="view" value="<?php echo esc_attr($view); ?>" data-dpt-view-input>
                                <label>
                                    <span>Сортировка</span>
                                    <select name="sort" onchange="this.form.submit()">
                                        <option value="popular" <?php selected($sort, 'popular'); ?>>Популярные</option>
                                        <option value="price" <?php selected($sort, 'price'); ?>>По цене</option>
                                        <option value="new" <?php selected($sort, 'new'); ?>>Новинки</option>
                                        <option value="name" <?php selected($sort, 'name'); ?>>По названию</option>
                                    </select>
                                </label>
                                <label>
                                    <span>На странице</span>
                                    <select name="per_page" onchange="this.form.submit()">
                                        <?php foreach (array(24, 48, 96) as $pp) : ?>
                                            <option value="<?php echo esc_attr($pp); ?>" <?php selected($per_page, $pp); ?>><?php echo esc_html($pp); ?></option>
                                        <?php endforeach; ?>
                                    </select>
                                </label>
                            </form>
                        </div>

                        <div class="dpt-catalog-products dpt-catalog-products--<?php echo esc_attr($view); ?>" data-dpt-product-grid>
                            <?php if ($query->have_posts()) : ?>
                                <?php while ($query->have_posts()) : $query->the_post(); ?>
                                    <?php dpt_catalog_product_card(wc_get_product(get_the_ID()), $view); ?>
                                <?php endwhile; wp_reset_postdata(); ?>
                            <?php else : ?>
                                <div class="dpt-catalog-empty">
                                    <strong>Товары не найдены</strong>
                                    <p>Попробуйте изменить фильтры или вернуться в общий каталог.</p>
                                    <a href="<?php echo esc_url($base_url); ?>" class="dpt-catalog-btn dpt-catalog-btn--primary">Сбросить фильтры</a>
                                </div>
                            <?php endif; ?>
                        </div>

                        <?php if ($query->max_num_pages > 1) : ?>
                            <div class="dpt-catalog-pagination">
                                <?php for ($i = 1; $i <= (int) $query->max_num_pages; $i++) : ?>
                                    <a class="<?php echo $i === (int) $paged ? 'is-active' : ''; ?>" href="<?php echo dpt_catalog_url_with_args($base_url, array('paged' => $i)); ?>"><?php echo esc_html($i); ?></a>
                                <?php endfor; ?>
                            </div>
                        <?php endif; ?>
                    </div>
                </div>
            </div>
        </section>
    </div>
    <?php
    return ob_get_clean();
}

add_action('template_redirect', function () {
    if (!dpt_is_catalog_view_request()) {
        return;
    }
    if (is_admin() || wp_doing_ajax() || wp_doing_cron() || is_feed() || is_embed()) {
        return;
    }

    get_header();
    echo dpt_render_catalog_view();
    get_footer();
    exit;
}, 40);

add_action('wp_head', function () {
    if (!dpt_is_catalog_view_request()) {
        return;
    }
    echo '<style id="dpt-catalog-redesign-css">
    body.dpt-term-archive-page .wf_pagetitle,body.page-id-3848 .wf_pagetitle{display:none!important}
    body.dpt-term-archive-page #wf-sidebar,body.page-id-3848 #wf-sidebar,body.dpt-term-archive-page .wf_widget-area,body.page-id-3848 .wf_widget-area{display:none!important}
    body.dpt-term-archive-page .wf_posts,body.page-id-3848 .wf_posts{padding-top:0!important;background:#f5f7fb!important}
    body.dpt-term-archive-page #wf-main,body.page-id-3848 #wf-main,body.dpt-term-archive-page #wf-main.wf-col-lg-8,body.page-id-3848 #wf-main.wf-col-lg-8{width:100%!important;max-width:100%!important;flex:0 0 100%!important;padding:0!important;margin:0!important}
    body.dpt-term-archive-page .dpt-catalog-site-content,body.page-id-3848 .dpt-catalog-site-content{background:#f5f7fb}
    .dpt-catalog-page{padding:28px 0 40px;background:#f5f7fb;color:#13233a}
    .dpt-catalog-shell{width:min(1460px,calc(100% - 32px));margin:0 auto;display:grid;gap:24px}
    .dpt-catalog-breadcrumbs{display:flex;flex-wrap:wrap;gap:10px;align-items:center;color:#7b8ca4;font-size:14px;font-weight:600}
    .dpt-catalog-breadcrumbs a{color:#7b8ca4;text-decoration:none}
    .dpt-catalog-heading{display:flex;justify-content:space-between;gap:18px;align-items:end}
    .dpt-catalog-heading h1{margin:0 0 10px;color:#13233a;font-size:52px;line-height:1.02;font-weight:900}
    .dpt-catalog-heading p{margin:0;color:#5d6f88;font-size:17px;line-height:1.6;max-width:860px}
    .dpt-catalog-mobile-filters-btn{display:none;align-items:center;gap:10px;height:46px;padding:0 18px;border-radius:14px;border:1px solid rgba(19,35,58,.1);background:#fff;color:#13233a;font-size:14px;font-weight:800}
    .dpt-catalog-notices .woocommerce-message,.dpt-catalog-notices .woocommerce-error,.dpt-catalog-notices .woocommerce-info{margin:0!important;border-radius:16px!important;border:1px solid rgba(19,35,58,.08)!important;background:#fff!important;box-shadow:0 10px 24px rgba(19,35,58,.05)!important}
    .dpt-catalog-layout{display:grid;grid-template-columns:330px minmax(0,1fr);gap:30px;align-items:start}
    .dpt-catalog-sidebar{position:sticky;top:22px;justify-self:start;width:100%;background:#fff;border:1px solid rgba(19,35,58,.08);border-radius:24px;padding:24px 22px;box-shadow:0 18px 40px rgba(19,35,58,.06);display:grid;gap:20px}
    .dpt-catalog-sidebar__head{display:flex;justify-content:space-between;gap:12px;align-items:center}
    .dpt-catalog-sidebar__head h2{margin:0;color:#13233a;font-size:26px;line-height:1.1;font-weight:900}
    .dpt-catalog-sidebar__head a{color:#7b8ca4;text-decoration:none;font-size:14px;font-weight:800}
    .dpt-catalog-filters{display:grid;gap:18px}
    .dpt-catalog-filter{display:grid;gap:12px}
    .dpt-catalog-filter h3{margin:0;color:#13233a;font-size:18px;line-height:1.2;font-weight:900}
    .dpt-catalog-filter__checks{display:grid;gap:12px}
    .dpt-catalog-filter__checks--subcats{max-height:280px;overflow:auto;padding-right:6px}
    .dpt-catalog-check.is-hidden{display:none!important}
    .dpt-catalog-check{display:flex;align-items:flex-start;gap:12px;color:#41556f;font-size:16px;line-height:1.45}
    .dpt-catalog-check input{width:18px;height:18px;margin-top:2px}
    .dpt-catalog-check em{font-style:normal;color:#7b8ca4}
    .dpt-catalog-filter__select-wrap select,.dpt-catalog-filter__range input,.dpt-catalog-filter__range select,.dpt-catalog-toolbar__controls select{width:100%;height:50px;border:1px solid rgba(19,35,58,.12);border-radius:15px;background:#fff;padding:0 16px;color:#13233a;font-size:15px}
    .dpt-catalog-filter__range{display:grid;grid-template-columns:1fr 1fr;gap:10px}
    .dpt-catalog-filter__range--selects select{min-width:0}
    .dpt-catalog-filter__actions{display:grid;gap:10px}
    .dpt-catalog-btn{display:inline-flex;align-items:center;justify-content:center;min-height:52px;padding:0 18px;border-radius:15px;text-decoration:none;font-size:15px;font-weight:900;border:1px solid transparent}
    .dpt-catalog-btn--primary{background:linear-gradient(180deg,#ff981e 0%,#ff7600 100%);color:#fff;box-shadow:0 14px 28px rgba(255,138,0,.22)}
    .dpt-catalog-btn--ghost{background:#fff;color:#13233a;border-color:rgba(19,35,58,.12)}
    .dpt-catalog-main{display:grid;gap:20px}
    .dpt-catalog-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:18px}
    .dpt-catalog-category-card{display:grid;gap:14px;padding:18px;background:#fff;border:1px solid rgba(19,35,58,.08);border-radius:22px;box-shadow:0 18px 40px rgba(19,35,58,.05);text-decoration:none;transition:.2s ease}
    .dpt-catalog-category-card:hover{transform:translateY(-2px);box-shadow:0 22px 48px rgba(19,35,58,.08)}
    .dpt-catalog-category-card.is-active{border-color:#ff8a00;box-shadow:0 0 0 2px rgba(255,138,0,.12),0 18px 40px rgba(19,35,58,.05)}
    .dpt-catalog-category-card__image{height:116px;display:flex;align-items:center;justify-content:center}
    .dpt-catalog-category-card__image img{max-width:100%;max-height:100%;object-fit:contain;display:block}
    .dpt-catalog-category-card__body h3{margin:0 0 6px;color:#13233a;font-size:18px;line-height:1.2;font-weight:900}
    .dpt-catalog-category-card__body p{margin:0;color:#7a8ca4;font-size:14px;line-height:1.4}
    .dpt-catalog-toolbar{display:flex;justify-content:space-between;gap:18px;align-items:center;padding:16px 18px;background:#fff;border:1px solid rgba(19,35,58,.08);border-radius:20px;box-shadow:0 12px 28px rgba(19,35,58,.05)}
    .dpt-catalog-toolbar__left{display:flex;align-items:center;gap:14px;flex-wrap:wrap}
    .dpt-catalog-view-toggle{display:flex;align-items:center;gap:8px}
    .dpt-catalog-view-toggle button{width:40px;height:40px;border-radius:12px;border:1px solid rgba(19,35,58,.12);background:#fff;color:#60728b}
    .dpt-catalog-view-toggle button.is-active{background:#13233a;color:#fff;border-color:#13233a}
    .dpt-catalog-toolbar__count{color:#546780;font-size:14px;font-weight:700}
    .dpt-catalog-toolbar__controls{display:flex;gap:12px;align-items:center;flex-wrap:wrap}
    .dpt-catalog-toolbar__controls label{display:grid;gap:6px;color:#5f718a;font-size:12px;font-weight:700}
    .dpt-catalog-products{display:grid;gap:18px}
    .dpt-catalog-products--grid{grid-template-columns:repeat(4,minmax(0,1fr))}
    .dpt-catalog-products--list{grid-template-columns:1fr}
    .dpt-catalog-product-card{position:relative;background:#fff;border:1px solid rgba(19,35,58,.08);border-radius:22px;box-shadow:0 18px 40px rgba(19,35,58,.05);overflow:hidden;display:grid}
    .dpt-catalog-product-card__badge{position:absolute;top:14px;left:14px;z-index:2;display:inline-flex;height:26px;padding:0 10px;border-radius:999px;background:#11c36a;color:#fff;font-size:12px;font-weight:900;align-items:center}
    .dpt-catalog-product-card__image{height:220px;padding:18px;display:flex;align-items:center;justify-content:center;text-decoration:none;background:linear-gradient(180deg,#fff 0%,#fbfcff 100%)}
    .dpt-catalog-product-card__image img{max-width:100%;max-height:100%;object-fit:contain}
    .dpt-catalog-product-card__body{display:grid;gap:10px;padding:18px}
    .dpt-catalog-product-card__title{min-height:48px;color:#13233a;text-decoration:none;font-size:18px;line-height:1.35;font-weight:900}
    .dpt-catalog-product-card__sku{color:#7b8ca4;font-size:13px;line-height:1.4}
    .dpt-catalog-product-card__stock{display:flex;align-items:center;gap:8px;font-size:13px;font-weight:700}
    .dpt-catalog-product-card__stock span{width:8px;height:8px;border-radius:50%;background:#11c36a}
    .dpt-catalog-product-card__stock.is-onrequest span{background:#ff8a00}
    .dpt-catalog-product-card__stock.is-onrequest{color:#b06500}
    .dpt-catalog-product-card__stock.is-instock{color:#0b8d4f}
    .dpt-catalog-product-card__price{color:#13233a;font-size:26px;line-height:1.1;font-weight:900}
    .dpt-catalog-product-card__price del{color:#9bacbf;font-size:15px;margin-right:8px}
    .dpt-catalog-product-card__price ins{text-decoration:none;color:#ff2c2c}
    .dpt-catalog-product-card__variant-wrap{display:grid;gap:8px}
    .dpt-catalog-product-card__variant-label{font-size:13px;font-weight:800;color:#5d6f88}
    .dpt-catalog-product-card__variant-select{width:100%;height:44px;padding:0 14px;border:1px solid rgba(19,35,58,.12);border-radius:14px;background:#fff;color:#13233a;font-size:14px;font-weight:700}
    .dpt-catalog-product-card__actions{display:grid;gap:10px;align-items:center}
    .dpt-catalog-product-card__buy{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px;align-items:center}
    .dpt-catalog-qty{display:grid;grid-template-columns:40px minmax(0,1fr) 40px;align-items:center;height:44px;border:1px solid rgba(19,35,58,.12);border-radius:14px;overflow:hidden}
    .dpt-catalog-qty input{width:100%;height:100%;padding:0;border:0;background:transparent;text-align:center;color:#13233a;font-size:18px;font-weight:900;line-height:1;appearance:textfield;-moz-appearance:textfield;-webkit-appearance:none}
    .dpt-catalog-qty input::-webkit-outer-spin-button,.dpt-catalog-qty input::-webkit-inner-spin-button{-webkit-appearance:none;margin:0}
    .dpt-catalog-qty__btn{height:100%;border:0;background:#fff;color:#13233a;font-size:18px;font-weight:800}
    .dpt-catalog-product-card__cart{display:flex;align-items:center;justify-content:center;min-height:44px;padding:0 16px;border:0;border-radius:14px;background:#ff8a00;color:#fff;font-size:14px;font-weight:900;box-shadow:0 10px 20px rgba(255,138,0,.2);text-decoration:none}
    .dpt-catalog-product-card__cart[disabled]{opacity:.55;pointer-events:none}
    .dpt-catalog-product-card__cart--link{background:#ff8a00}
    .dpt-catalog-product-card__more{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 18px;border-radius:14px;border:1px solid rgba(19,35,58,.12);background:#fff;color:#13233a;text-decoration:none;font-size:14px;font-weight:800;white-space:nowrap;line-height:1}
    .dpt-catalog-product-card--list{grid-template-columns:220px minmax(0,1fr)}
    .dpt-catalog-product-card--list .dpt-catalog-product-card__image{height:100%}
    .dpt-catalog-empty{padding:30px;background:#fff;border:1px dashed rgba(19,35,58,.18);border-radius:22px;text-align:center}
    .dpt-catalog-empty strong{display:block;margin-bottom:8px;color:#13233a;font-size:24px}
    .dpt-catalog-empty p{margin:0 0 16px;color:#5d6f88;font-size:15px}
    .dpt-catalog-pagination{display:flex;justify-content:center;gap:10px;flex-wrap:wrap}
    .dpt-catalog-pagination a{min-width:42px;height:42px;padding:0 12px;border-radius:12px;border:1px solid rgba(19,35,58,.12);background:#fff;color:#13233a;text-decoration:none;font-size:14px;font-weight:800;display:inline-flex;align-items:center;justify-content:center}
    .dpt-catalog-pagination a.is-active{background:#ff8a00;color:#fff;border-color:#ff8a00}
    @media (max-width:1280px){
      .dpt-catalog-layout{grid-template-columns:300px minmax(0,1fr)}
      .dpt-catalog-products--grid{grid-template-columns:repeat(3,minmax(0,1fr))}
    }
    @media (max-width:1024px){
      .dpt-catalog-mobile-filters-btn{display:inline-flex}
      .dpt-catalog-layout{grid-template-columns:1fr}
      .dpt-catalog-sidebar{position:fixed;top:0;left:0;bottom:0;width:min(92vw,360px);z-index:9999;border-radius:0 22px 22px 0;transform:translateX(-105%);transition:transform .24s ease;overflow:auto}
      body.dpt-catalog-filters-open .dpt-catalog-sidebar{transform:translateX(0)}
      body.dpt-catalog-filters-open{overflow:hidden}
      .dpt-catalog-products--grid{grid-template-columns:repeat(3,minmax(0,1fr))}
    }
    @media (max-width:767px){
      .dpt-catalog-page{padding:16px 0 28px}
      .dpt-catalog-shell{width:calc(100% - 16px);gap:16px}
      .dpt-catalog-heading{flex-direction:column;align-items:flex-start}
      .dpt-catalog-heading h1{font-size:36px}
      .dpt-catalog-heading p{font-size:15px}
      .dpt-catalog-cards{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
      .dpt-catalog-category-card{padding:14px;border-radius:18px}
      .dpt-catalog-category-card__image{height:84px}
      .dpt-catalog-toolbar{padding:14px;border-radius:18px;flex-direction:column;align-items:flex-start}
      .dpt-catalog-toolbar__controls{width:100%}
      .dpt-catalog-toolbar__controls label{width:100%}
      .dpt-catalog-toolbar__controls select{width:100%}
      .dpt-catalog-products--grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
      .dpt-catalog-product-card__image{height:156px;padding:14px}
      .dpt-catalog-product-card__body{padding:14px}
      .dpt-catalog-product-card__title{font-size:15px;min-height:40px}
      .dpt-catalog-product-card__price{font-size:22px}
      .dpt-catalog-product-card__buy{grid-template-columns:1fr}
      .dpt-catalog-product-card--list{grid-template-columns:1fr}
    }
    @media (max-width:540px){
      .dpt-catalog-products--grid{grid-template-columns:1fr 1fr}
      .dpt-catalog-filter__range,.dpt-catalog-filter__range--selects{grid-template-columns:1fr 1fr}
    }
    </style>';
}, 100700);

add_action('wp_footer', function () {
    if (!dpt_is_catalog_view_request()) {
        return;
    }
    $script = <<<'JS'
(function(){
  function bindQty(root){
    (root||document).querySelectorAll(".dpt-catalog-qty").forEach(function(box){
      if(box.dataset.bound==="1") return;
      box.dataset.bound="1";
      var input=box.querySelector("input");
      box.querySelectorAll(".dpt-catalog-qty__btn").forEach(function(btn){
        btn.addEventListener("click",function(){
          var step=parseInt(btn.getAttribute("data-step"),10)||0;
          var value=parseInt(input.value||1,10)||1;
          value=Math.max(1,value+step);
          input.value=value;
          input.dispatchEvent(new Event("change",{bubbles:true}));
        });
      });
    });
  }

  function bindView(root){
    (root||document).querySelectorAll("[data-dpt-view-toggle]").forEach(function(toggle){
      if(toggle.dataset.bound==="1") return;
      toggle.dataset.bound="1";
      toggle.querySelectorAll("button").forEach(function(btn){
        btn.addEventListener("click",function(){
          var view=btn.getAttribute("data-view");
          var grid=document.querySelector("[data-dpt-product-grid]");
          if(grid){
            grid.classList.remove("dpt-catalog-products--grid","dpt-catalog-products--list");
            grid.classList.add("dpt-catalog-products--"+view);
            grid.querySelectorAll(".dpt-catalog-product-card").forEach(function(card){
              card.classList.remove("dpt-catalog-product-card--grid","dpt-catalog-product-card--list");
              card.classList.add("dpt-catalog-product-card--"+view);
            });
          }
          toggle.querySelectorAll("button").forEach(function(item){
            item.classList.toggle("is-active",item===btn);
          });
          document.querySelectorAll("[data-dpt-view-input]").forEach(function(inp){
            inp.value=view;
          });
        });
      });
    });
  }

  function bindVariantCards(root){
    (root||document).querySelectorAll(".dpt-catalog-product-card").forEach(function(card){
      if(card.dataset.variantBound==="1") return;
      card.dataset.variantBound="1";
      var select=card.querySelector("[data-dpt-variation-select]");
      var price=card.querySelector("[data-dpt-card-price]");
      var stock=card.querySelector(".dpt-catalog-product-card__stock");
      var variationInput=card.querySelector("[data-dpt-variation-id]");
      var submit=card.querySelector("[data-dpt-card-submit]");
      var attrsWrap=card.querySelector("[data-dpt-variation-attrs]");
      var qtyInput=card.querySelector('.dpt-catalog-qty input[name="quantity"]');

      function formatPrice(value,suffix){
        var formatted=new Intl.NumberFormat("ru-RU",{minimumFractionDigits:2,maximumFractionDigits:2}).format(value) + " ₽";
        return suffix ? formatted + " " + suffix : formatted;
      }

      function updateDisplayedPrice(){
        if(!price) return;
        var unit=parseFloat(price.getAttribute("data-unit-price") || "0");
        var suffix=price.getAttribute("data-price-suffix") || "";
        var qty=qtyInput ? Math.max(1, parseInt(qtyInput.value || "1",10) || 1) : 1;
        price.textContent=formatPrice(unit * qty, suffix);
      }

      function applyOption(option){
        if(!option) return;
        if(price){
          price.setAttribute("data-unit-price", option.getAttribute("data-price-value") || "0");
          price.setAttribute("data-price-suffix", option.getAttribute("data-price-suffix") || "");
        }
        if(stock){
          stock.classList.remove("is-instock","is-onrequest");
          stock.classList.add(option.getAttribute("data-stock-class") || "is-onrequest");
          stock.innerHTML="<span></span>"+(option.getAttribute("data-stock-text") || "");
        }
        if(variationInput) variationInput.value=option.value || "";
        if(submit) submit.disabled=(option.getAttribute("data-can-buy") !== "1");
        if(attrsWrap){
          attrsWrap.innerHTML="";
          try{
            var attrs=JSON.parse(option.getAttribute("data-attributes") || "{}");
            Object.keys(attrs).forEach(function(key){
              var input=document.createElement("input");
              input.type="hidden";
              input.name=key;
              input.value=attrs[key];
              attrsWrap.appendChild(input);
            });
          }catch(e){}
        }
        updateDisplayedPrice();
      }

      if(select){
        applyOption(select.options[select.selectedIndex]);
        select.addEventListener("change",function(){
          applyOption(select.options[select.selectedIndex]);
        });
      } else {
        updateDisplayedPrice();
      }

      if(qtyInput){
        qtyInput.addEventListener("change",function(){
          if(parseInt(qtyInput.value || "1",10) < 1) qtyInput.value=1;
          updateDisplayedPrice();
        });
        qtyInput.addEventListener("input",function(){
          if(qtyInput.value === "") return;
          updateDisplayedPrice();
        });
      }
    });
  }

  function bindCategoryCards(root){
    (root||document).querySelectorAll("[data-dpt-category-card]").forEach(function(card){
      if(card.dataset.bound==="1") return;
      card.dataset.bound="1";
      card.addEventListener("click",function(e){
        e.preventDefault();
        var termId=card.getAttribute("data-term-id");
        var form=document.querySelector("[data-dpt-filter-form]");
        if(!termId || !form) {
          window.location.href=card.getAttribute("href");
          return;
        }
        var matched=false;
        form.querySelectorAll('input[name="cats[]"]').forEach(function(input){
          var active=input.value===termId;
          input.checked=active;
          if(active) matched=true;
        });
        if(!matched){
          window.location.href=card.getAttribute("href");
          return;
        }
        form.querySelectorAll('input[name="subcats[]"]').forEach(function(sub){
          sub.checked=false;
        });
        syncSubcats(form);
        submitFilterForm(form);
      });
    });
  }

  function syncSubcats(scope){
    var catInputs=[].slice.call((scope||document).querySelectorAll('input[name="cats[]"]'));
    var subInputs=[].slice.call((scope||document).querySelectorAll('input[name="subcats[]"][data-parent-cat]'));
    if(!subInputs.length) return;
    var active=catInputs.filter(function(i){ return i.checked; }).map(function(i){ return i.value; });
    subInputs.forEach(function(input){
      var row=input.closest(".dpt-catalog-check");
      if(!row) return;
      var visible=!active.length || active.indexOf(input.getAttribute("data-parent-cat"))!==-1;
      row.classList.toggle("is-hidden",!visible);
      if(!visible) input.checked=false;
    });
  }

  function fetchCatalog(url){
    var page=document.querySelector("[data-dpt-catalog-page]");
    if(!page) return Promise.resolve();
    page.classList.add("is-loading");
    return fetch(url,{
      credentials:"same-origin",
      headers:{"X-Requested-With":"XMLHttpRequest"}
    }).then(function(r){
      return r.text();
    }).then(function(html){
      var doc=new DOMParser().parseFromString(html,"text/html");
      var next=doc.querySelector("[data-dpt-catalog-page]");
      if(!next) return;
      page.outerHTML=next.outerHTML;
      window.history.replaceState({},"",url);
      document.body.classList.remove("dpt-catalog-filters-open");
      initCatalog(document);
    }).catch(function(){
      window.location.href=url;
    }).finally(function(){
      var current=document.querySelector("[data-dpt-catalog-page]");
      if(current) current.classList.remove("is-loading");
    });
  }

  function submitFilterForm(form){
    var params=new URLSearchParams(new FormData(form));
    var action=form.getAttribute("action")||window.location.pathname;
    var query=params.toString();
    fetchCatalog(query ? action+(action.indexOf("?")===-1?"?":"&")+query : action);
  }

  function bindFilterForm(root){
    var form=(root||document).querySelector("[data-dpt-filter-form]");
    if(!form || form.dataset.bound==="1") return;
    form.dataset.bound="1";

    form.addEventListener("submit",function(e){
      e.preventDefault();
      submitFilterForm(form);
    });

    form.addEventListener("change",function(e){
      var target=e.target;
      if(!target || !target.name) return;

      if(target.name==="cats[]"){
        if(target.checked){
          form.querySelectorAll('input[name="cats[]"]').forEach(function(other){
            if(other!==target) other.checked=false;
          });
        }
        form.querySelectorAll('input[name="subcats[]"]').forEach(function(sub){
          sub.checked=false;
        });
        syncSubcats(form);
        submitFilterForm(form);
        return;
      }

      if(
        target.name==="subcats[]" ||
        target.name==="brand" ||
        target.name==="tool_type" ||
        target.name==="material" ||
        target.name==="coating" ||
        target.name==="series" ||
        target.name==="shank" ||
        target.name==="diameter_from" ||
        target.name==="diameter_to" ||
        target.name==="min_price" ||
        target.name==="max_price" ||
        target.name==="stock" ||
        target.name==="sort" ||
        target.name==="per_page"
      ){
        submitFilterForm(form);
      }
    });

    form.addEventListener("keydown",function(e){
      if(e.key!=="Enter") return;
      var target=e.target;
      if(!target || !target.name) return;
      if(
        target.name==="diameter_from" ||
        target.name==="diameter_to" ||
        target.name==="min_price" ||
        target.name==="max_price"
      ){
        e.preventDefault();
        submitFilterForm(form);
      }
    });

    var resetLink=form.querySelector(".dpt-catalog-btn--ghost");
    if(resetLink){
      resetLink.addEventListener("click",function(e){
        e.preventDefault();
        fetchCatalog(resetLink.href);
      });
    }

    syncSubcats(form);
  }

  function bindFilters(root){
    var open=(root||document).querySelector("[data-dpt-open-filters]");
    var drawer=(root||document).querySelector("[data-dpt-filter-drawer]");
    if(open && drawer && !open.dataset.bound){
      open.dataset.bound="1";
      open.addEventListener("click",function(){
        document.body.classList.toggle("dpt-catalog-filters-open");
      });
      document.addEventListener("click",function(e){
        if(window.innerWidth>1024) return;
        if(!document.body.classList.contains("dpt-catalog-filters-open")) return;
        if(drawer.contains(e.target) || open.contains(e.target)) return;
        document.body.classList.remove("dpt-catalog-filters-open");
      });
    }
  }

  function initCatalog(root){
    bindQty(root);
    bindView(root);
    bindVariantCards(root);
    bindCategoryCards(root);
    bindFilterForm(root);
    bindFilters(root);
  }

  document.addEventListener("DOMContentLoaded",function(){
    initCatalog(document);
  });
})();
JS;
    echo '<script id="dpt-catalog-redesign-js">' . $script . '</script>';
}, 100701);
