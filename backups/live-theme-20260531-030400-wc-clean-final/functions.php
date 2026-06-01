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

add_filter('the_content', function ($content) {
    if (!function_exists('is_account_page')) {
        return $content;
    }

    if (is_admin() || !in_the_loop() || !is_main_query()) {
        return $content;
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
    body.woocommerce-account .dpt-site-header__catalog .product-categories > .wf_navbar-nav,
    body.woocommerce-cart .dpt-site-header__catalog .product-categories > .wf_navbar-nav,
    body.woocommerce-checkout .dpt-site-header__catalog .product-categories > .wf_navbar-nav,
    body.woocommerce-account .dpt-catalog-panel, body.woocommerce-cart .dpt-catalog-panel, body.woocommerce-checkout .dpt-catalog-panel,
    body.woocommerce-account .dpt-catalog-backdrop, body.woocommerce-cart .dpt-catalog-backdrop, body.woocommerce-checkout .dpt-catalog-backdrop{display:none!important;visibility:hidden!important;opacity:0!important;max-height:0!important;pointer-events:none!important;}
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


/* DPT_WC_HARDFIX_INLINE_20260531 */
add_action('wp_head', function () {
    if (!(is_account_page() || is_cart() || is_checkout())) {
        return;
    }
    echo '<style id="dpt-wc-hardfix-inline">
    body.woocommerce-account .dpt-site-header__nav .wf_navbar-mainmenu,
    body.woocommerce-cart .dpt-site-header__nav .wf_navbar-mainmenu,
    body.woocommerce-checkout .dpt-site-header__nav .wf_navbar-mainmenu{display:flex!important;flex-direction:row!important;gap:24px!important;list-style:none!important;margin:0!important;padding:0!important;}
    body.woocommerce-account .dpt-site-header__nav .wf_navbar-mainmenu>li,
    body.woocommerce-cart .dpt-site-header__nav .wf_navbar-mainmenu>li,
    body.woocommerce-checkout .dpt-site-header__nav .wf_navbar-mainmenu>li{list-style:none!important;display:inline-flex!important;}
    body.woocommerce-account .wf_navbar-list-right,body.woocommerce-cart .wf_navbar-list-right,body.woocommerce-checkout .wf_navbar-list-right{display:flex!important;gap:12px!important;list-style:none!important;margin:0!important;padding:0!important;}
    body.woocommerce-account .wf_navbar-list-right li,body.woocommerce-cart .wf_navbar-list-right li,body.woocommerce-checkout .wf_navbar-list-right li{list-style:none!important;margin:0!important;padding:0!important;}
    body.woocommerce-account .dpt-site-header__search .search-results,body.woocommerce-cart .dpt-site-header__search .search-results,body.woocommerce-checkout .dpt-site-header__search .search-results{max-height:0!important;overflow:hidden!important;border:0!important;box-shadow:none!important;padding:0!important;margin:0!important;background:transparent!important;}
    body.woocommerce-account .dpt-site-header__search .search-results:empty,body.woocommerce-cart .dpt-site-header__search .search-results:empty,body.woocommerce-checkout .dpt-site-header__search .search-results:empty{display:none!important;}
    body.woocommerce-account .dpt-site-header__catalog .product-categories>.wf_navbar-nav,
    body.woocommerce-cart .dpt-site-header__catalog .product-categories>.wf_navbar-nav,
    body.woocommerce-checkout .dpt-site-header__catalog .product-categories>.wf_navbar-nav{display:none!important;visibility:hidden!important;opacity:0!important;pointer-events:none!important;max-height:0!important;overflow:hidden!important;}
    body.woocommerce-account .dpt-site-header__catalog .product-categories.is-open>.wf_navbar-nav,
    body.woocommerce-cart .dpt-site-header__catalog .product-categories.is-open>.wf_navbar-nav,
    body.woocommerce-checkout .dpt-site-header__catalog .product-categories.is-open>.wf_navbar-nav{display:block!important;visibility:visible!important;opacity:1!important;pointer-events:auto!important;max-height:min(72vh,560px)!important;overflow-y:auto!important;}
    body.woocommerce-account .dpt-site-header__logo .site-description,body.woocommerce-cart .dpt-site-header__logo .site-description,body.woocommerce-checkout .dpt-site-header__logo .site-description{display:none!important;}
    body.woocommerce-account .dpt-footer,body.woocommerce-cart .dpt-footer,body.woocommerce-checkout .dpt-footer{background:linear-gradient(180deg,#111c2d,#0f1724)!important;color:#d9e1ef!important;}
    body.woocommerce-account .dpt-footer ul,body.woocommerce-cart .dpt-footer ul,body.woocommerce-checkout .dpt-footer ul{list-style:none!important;margin:0!important;padding:0!important;}
    @media (max-width:991px){
      body.woocommerce-account .wf_mobilenav,body.woocommerce-cart .wf_mobilenav,body.woocommerce-checkout .wf_mobilenav{display:none!important;}
      body.woocommerce-account .wf_navbar.wf-d-none.wf-d-lg-block,body.woocommerce-cart .wf_navbar.wf-d-none.wf-d-lg-block,body.woocommerce-checkout .wf_navbar.wf-d-none.wf-d-lg-block{display:block!important;}
      body.woocommerce-account .dpt-site-header__row--secondary,body.woocommerce-cart .dpt-site-header__row--secondary,body.woocommerce-checkout .dpt-site-header__row--secondary{grid-template-columns:1fr!important;gap:12px!important;}
      body.woocommerce-account .dpt-site-header__actions,body.woocommerce-cart .dpt-site-header__actions,body.woocommerce-checkout .dpt-site-header__actions{display:none!important;}
    }
    </style>' ;
}, 999);
