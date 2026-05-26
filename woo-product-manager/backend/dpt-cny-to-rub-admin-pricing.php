<?php
/**
 * Plugin Name: DPT CNY to RUB Admin Pricing
 * Description: Auto-calculates WooCommerce RUB prices from CNY prices in the product editor with 2 decimal places.
 * Version: 1.0.0
 */

if (!defined('ABSPATH')) {
    exit;
}

add_action('admin_footer', static function () {
    $screen = function_exists('get_current_screen') ? get_current_screen() : null;

    if (!$screen || $screen->base !== 'post' || $screen->post_type !== 'product') {
        return;
    }
    ?>
    <script>
    jQuery(function ($) {
      if (window.DPTCnyRubPricingInstalled) return;
      window.DPTCnyRubPricingInstalled = true;

      const RATE = 12;

      function parseCny(value) {
        if (typeof value !== 'string') return null;
        const normalized = value.replace(/\s+/g, '').replace(',', '.').trim();
        if (!normalized) return null;
        const parsed = parseFloat(normalized);
        return Number.isFinite(parsed) ? parsed : null;
      }

      function toRub(value) {
        return (Math.round((value * RATE) * 100) / 100).toFixed(2).replace('.', ',');
      }

      function findMainRegularPriceInput() {
        return $('#_regular_price, input[name="_regular_price"]').first();
      }

      function findVariationRegularPriceInput($scope) {
        return $scope.find('input[name^="variable_regular_price"], input[id^="variable_regular_price"]').first();
      }

      function findCnyInputByLabelText($scope) {
        const labels = ['Цена в юанях', 'Цена в юанях (CNY)', 'CNY', 'Yuan'];
        let $match = $();

        $scope.find('label, p.form-field, .form-row, .options_group .form-field').each(function () {
          if ($match.length) return;

          const $row = $(this);
          const text = $row.text().replace(/\s+/g, ' ').trim();
          const matchedLabel = labels.some((label) => text.indexOf(label) !== -1);

          if (!matchedLabel) return;

          const $input = $row.find('input[type="text"], input[type="number"]').first();
          if ($input.length) {
            $match = $input;
            return;
          }

          const $nextInput = $row.nextAll().find('input[type="text"], input[type="number"]').first();
          if ($nextInput.length) {
            $match = $nextInput;
          }
        });

        return $match;
      }

      function applyCalculatedPrice($priceInput, cnyValue) {
        const cny = parseCny(cnyValue);
        if (cny === null || !$priceInput.length) return;

        const nextValue = toRub(cny);
        window.requestAnimationFrame(function () {
          $priceInput.val(nextValue).trigger('change');
        });
      }

      function neutralizeLegacyBinding($input) {
        if (!$input.length) return;
        $input.off('.cnyAutoRub');
        $input.removeData('cnyAutoRubBound');
      }

      function bindInput($input) {
        if (!$input.length) return;
        if ($input.data('dptCnyAutoRubBound')) return;

        neutralizeLegacyBinding($input);
        $input.data('dptCnyAutoRubBound', true);

        $input.on('input.dptCnyAutoRub change.dptCnyAutoRub keyup.dptCnyAutoRub blur.dptCnyAutoRub', function () {
          const $field = $(this);
          if ($field.closest('.woocommerce_variation').length) {
            const $variation = $field.closest('.woocommerce_variation');
            applyCalculatedPrice(findVariationRegularPriceInput($variation), $field.val());
            return;
          }

          applyCalculatedPrice(findMainRegularPriceInput(), $field.val());
        });
      }

      function getCnyInputs() {
        const inputs = [];

        $('input[name="_price_cny"], input[id="_price_cny"], input[name^="variable_price_cny"], input[id^="variable_price_cny"], input[data-price-cny="1"]').each(function () {
          inputs.push($(this));
        });

        inputs.push(findCnyInputByLabelText($('#general_product_data, .woocommerce_options_panel')));

        $('.woocommerce_variation').each(function () {
          inputs.push(findCnyInputByLabelText($(this)));
        });

        return inputs.filter(function ($input) {
          return $input && $input.length;
        });
      }

      function bindExistingInputs() {
        getCnyInputs().forEach(function ($input) {
          bindInput($input);
        });
      }

      bindExistingInputs();

      // WPCode still prints the old rounded script in admin.
      // Re-run after the page scripts settle so our handler remains the active one.
      window.setTimeout(bindExistingInputs, 50);
      window.setTimeout(bindExistingInputs, 250);
      window.setTimeout(bindExistingInputs, 1000);

      $(document.body).on('woocommerce_variations_loaded woocommerce_variations_added woocommerce_variations_input_changed', function () {
        bindExistingInputs();
      });

      const observer = new MutationObserver(function () {
        bindExistingInputs();
      });

      const target = document.querySelector('#woocommerce-product-data') || document.body;
      observer.observe(target, { childList: true, subtree: true });
    });
    </script>
    <?php
});
