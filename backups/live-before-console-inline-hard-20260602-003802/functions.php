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
    echo '<style id="dpt-account-header-match-home">.woocommerce-store-notice{display:block!important;background:linear-gradient(90deg,#6a0bff,#bf00ff)!important;color:#fff!important;text-align:center!important;padding:12px 16px!important;}.woocommerce-store-notice a{color:#fff!important;text-decoration:underline!important;}#wf_header .dpt-site-header__shell{display:block!important;background:#fff!important;border-radius:28px!important;padding:14px 20px!important;box-shadow:0 8px 28px rgba(14,25,44,.12)!important;}#wf_header .dpt-site-header__row--secondary{display:grid!important;grid-template-columns:auto minmax(0,1fr) auto!important;align-items:center!important;gap:22px!important;}#wf_header .dpt-site-header__catalog{display:block!important;}#wf_header .dpt-site-header__catalog .product-categories-btn{display:inline-flex!important;align-items:center!important;gap:10px!important;height:56px!important;padding:0 28px!important;border-radius:18px!important;background:#f6921e!important;color:#fff!important;font-weight:700!important;text-transform:uppercase!important;}#wf_header .dpt-site-header__catalog .dpt-product-categories__toggle{display:inline-flex!important;}#wf_header .dpt-site-header__nav{display:block!important;}#wf_header .dpt-site-header__nav .wf_navbar-mainmenu{display:flex!important;align-items:center!important;gap:28px!important;flex-wrap:nowrap!important;}#wf_header .dpt-site-header__actions{display:block!important;}#wf_header .dpt-site-header__actions .wf_navbar-list-right{display:inline-flex!important;align-items:center!important;gap:14px!important;}@media (max-width:1200px){#wf_header .dpt-site-header__row--secondary{grid-template-columns:1fr!important;gap:12px!important;}#wf_header .dpt-site-header__nav .wf_navbar-mainmenu{flex-wrap:wrap!important;gap:14px!important;}}</style>';
}, 100001);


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
