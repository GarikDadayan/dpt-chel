(function () {
  function closeCatalogMenus(except) {
    document.querySelectorAll('.dpt-site-header__catalog .product-categories').forEach(function (node) {
      if (except && node === except) return;
      node.classList.remove('is-open');
      node.classList.remove('active');
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('.dpt-button--back').forEach(function (button) {
      button.addEventListener('click', function (event) {
        event.preventDefault();
        var fallback = button.getAttribute('data-dpt-back-url') || '/catalog/';
        if (window.history.length > 1) {
          window.history.back();
        } else {
          window.location.href = fallback;
        }
      });
    });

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

      node.querySelectorAll('.wf_mobilenav-dropdown-toggle button').forEach(function (toggle) {
        toggle.addEventListener('click', function (event) {
          event.preventDefault();
          event.stopPropagation();
          var item = toggle.closest('.menu-item');
          if (!item) return;
          item.classList.toggle('is-open');
        });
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
  });
})();
