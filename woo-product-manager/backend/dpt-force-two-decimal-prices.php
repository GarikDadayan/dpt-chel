<?php
/**
 * Plugin Name: DPT Force Two Decimal Prices
 * Description: Forces WooCommerce prices to display with exactly 2 decimal places across catalog, product pages, variations, cart and checkout.
 * Version: 1.0.0
 */

if (!defined('ABSPATH')) {
    exit;
}

add_filter('wc_get_price_decimals', static function () {
    return 2;
}, PHP_INT_MAX);

add_filter('option_woocommerce_price_num_decimals', static function () {
    return '2';
}, PHP_INT_MAX);

add_filter('woocommerce_price_trim_zeros', '__return_false', PHP_INT_MAX);

add_filter('option_woocommerce_price_trim_zeros', static function () {
    return 'no';
}, PHP_INT_MAX);

add_filter('woocommerce_get_price_html', static function ($price, $product) {
    if (!$product instanceof WC_Product) {
        return $price;
    }

    if ($product->is_type('variable')) {
        $min_price = wc_get_price_to_display($product, ['price' => $product->get_variation_price('min', true)]);
        $max_price = wc_get_price_to_display($product, ['price' => $product->get_variation_price('max', true)]);

        if ($min_price === $max_price) {
            return wc_price($min_price);
        }

        return wc_format_price_range($min_price, $max_price);
    }

    return $price;
}, PHP_INT_MAX, 2);
