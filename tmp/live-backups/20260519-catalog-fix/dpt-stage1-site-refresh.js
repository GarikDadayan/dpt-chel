(function () {
  function closeCatalogMenus(except) {
    document.querySelectorAll('.dpt-site-header__catalog .product-categories').forEach(function (node) {
      if (except && node === except) return;
      node.classList.remove('is-open');
      node.classList.remove('active');
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('.dpt-site-header__catalog .product-categories').forEach(function (node) {
      node.classList.remove('active');
      var button = node.querySelector('.product-categories-btn');
      if (!button) return;

      button.addEventListener('click', function (event) {
        event.preventDefault();
        event.stopPropagation();
        var willOpen = !node.classList.contains('is-open');
        closeCatalogMenus(node);
        node.classList.toggle('is-open', willOpen);
      });
    });

    document.addEventListener('click', function (event) {
      if (!event.target.closest('.dpt-site-header__catalog .product-categories')) {
        closeCatalogMenus();
      }
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') {
        closeCatalogMenus();
      }
    });

    document.querySelectorAll('[data-dpt-home-products]').forEach(function (block) {
      var toggle = block.querySelector('[data-dpt-home-products-toggle]');
      if (!toggle) return;

      toggle.addEventListener('click', function () {
        var expanded = block.classList.toggle('is-mobile-expanded');
        toggle.setAttribute('aria-expanded', expanded ? 'true' : 'false');
        toggle.textContent = expanded ? 'Свернуть' : 'Показать ещё';
      });
    });
  });
})();
