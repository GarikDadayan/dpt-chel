<?php
/**
 * Auto-fill WooCommerce RUB price from CNY price in admin product editor.
 * Rate: 1 CNY = 12 RUB
 */

add_action('admin_footer', function () {
    $screen = function_exists('get_current_screen') ? get_current_screen() : null;

    if (!$screen || $screen->base !== 'post' || $screen->post_type !== 'product') {
        return;
    }
    ?>
    <script>
    jQuery(function ($) {
      const RATE = 12;

      function parseCny(value) {
        if (typeof value !== 'string') return null;
        const normalized = value.replace(',', '.').trim();
        if (!normalized) return null;
        const parsed = parseFloat(normalized);
        return Number.isFinite(parsed) ? parsed : null;
      }

      function toRub(value) {
        return Math.round(value * RATE).toString();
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

      function updateSimpleOrParentPrice($cnyInput) {
        const cny = parseCny($cnyInput.val());
        if (cny === null) return;

        const $regular = findMainRegularPriceInput();
        if ($regular.length) {
          $regular.val(toRub(cny)).trigger('change');
        }
      }

      function updateVariationPrice($cnyInput) {
        const cny = parseCny($cnyInput.val());
        if (cny === null) return;

        const $variation = $cnyInput.closest('.woocommerce_variation');
        if (!$variation.length) return;

        const $regular = findVariationRegularPriceInput($variation);
        if ($regular.length) {
          $regular.val(toRub(cny)).trigger('change');
        }
      }

      function bindInput($input) {
        if (!$input.length) return;
        if ($input.data('cnyAutoRubBound')) return;

        $input.data('cnyAutoRubBound', true);
        $input.on('input.cnyAutoRub change.cnyAutoRub keyup.cnyAutoRub blur.cnyAutoRub', function () {
          if ($input.closest('.woocommerce_variation').length) {
            updateVariationPrice($input);
          } else {
            updateSimpleOrParentPrice($input);
          }
        });
      }

      function bindExistingInputs() {
        $('input[name="_price_cny"], input[id="_price_cny"], input[name^="variable_price_cny"], input[id^="variable_price_cny"], input[data-price-cny="1"]').each(function () {
          const $input = $(this);
          bindInput($input);
        });

        const $mainCny = findCnyInputByLabelText($('#general_product_data, .woocommerce_options_panel'));
        bindInput($mainCny);

        $('.woocommerce_variation').each(function () {
          const $variation = $(this);
          const $variationCny = findCnyInputByLabelText($variation);
          bindInput($variationCny);
        });
      }

      bindExistingInputs();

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
