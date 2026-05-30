(function () {
  function setExpanded(toggle, expanded) {
    if (!toggle) return;
    toggle.setAttribute('aria-expanded', expanded ? 'true' : 'false');
  }

  function closeBranch(item) {
    if (!item) return;
    item.classList.remove('is-open');
    var branch = item.querySelector(':scope > .dropdown-menu');
    if (branch) {
      branch.style.display = 'none';
    }

    var branchToggle = item.querySelector(':scope > .dpt-catalog-menu__item .wf_mobilenav-dropdown-toggle button');
    setExpanded(branchToggle, false);

    item.querySelectorAll('.menu-item.is-open').forEach(function (childItem) {
      childItem.classList.remove('is-open');
      var childBranch = childItem.querySelector(':scope > .dropdown-menu');
      if (childBranch) {
        childBranch.style.display = 'none';
      }
    });

    item.querySelectorAll('.wf_mobilenav-dropdown-toggle button[aria-expanded="true"]').forEach(function (childToggle) {
      setExpanded(childToggle, false);
    });
  }

  function closeSiblingBranches(item) {
    if (!item || !item.parentElement) return;
    item.parentElement.querySelectorAll(':scope > .menu-item.is-open').forEach(function (sibling) {
      if (sibling !== item) {
        closeBranch(sibling);
      }
    });
  }

  function closeCatalogMenus(except) {
    document.querySelectorAll('.dpt-site-header__catalog .product-categories').forEach(function (node) {
      if (except && node === except) return;
      node.classList.remove('is-open');
      node.classList.remove('active');
      setExpanded(node.querySelector('.dpt-product-categories__toggle'), false);
      node.querySelectorAll('.menu-item.is-open').forEach(function (item) {
        item.classList.remove('is-open');
        var branch = item.querySelector(':scope > .dropdown-menu');
        if (branch) {
          branch.style.display = 'none';
        }
      });
      node.querySelectorAll('.wf_mobilenav-dropdown-toggle button[aria-expanded="true"]').forEach(function (toggle) {
        setExpanded(toggle, false);
      });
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
      var mobileToggle = node.querySelector('.dpt-product-categories__toggle');
      var button = node.querySelector('.product-categories-btn');
      if (mobileToggle) {
        mobileToggle.addEventListener('click', function (event) {
          event.preventDefault();
          event.stopPropagation();
          var willOpen = !node.classList.contains('is-open');
          closeCatalogMenus(node);
          node.classList.toggle('is-open', willOpen);
          node.classList.toggle('active', willOpen);
          setExpanded(mobileToggle, willOpen);
        });
      } else if (button) {
        button.addEventListener('click', function (event) {
          event.preventDefault();
          event.stopPropagation();
          var willOpen = !node.classList.contains('is-open');
          closeCatalogMenus(node);
          node.classList.toggle('is-open', willOpen);
          node.classList.toggle('active', willOpen);
        });
      }

      node.querySelectorAll('.wf_mobilenav-dropdown-toggle button').forEach(function (toggle) {
        toggle.addEventListener('click', function (event) {
          event.preventDefault();
          event.stopPropagation();
          var item = toggle.closest('.menu-item');
          if (!item) return;

          var willOpen = !item.classList.contains('is-open');
          closeSiblingBranches(item);
          if (!willOpen) {
            closeBranch(item);
            return;
          }

          item.classList.add('is-open');
          setExpanded(toggle, true);
          var branch = item.querySelector(':scope > .dropdown-menu');
          if (branch) {
            branch.style.display = 'block';
          }

          item.querySelectorAll(':scope > .dropdown-menu > .menu-item.is-open').forEach(function (childItem) {
            closeBranch(childItem);
          });
        });
      });
    });

    document.querySelectorAll('.dpt-site-header__catalog .product-categories .menu-item').forEach(function (item) {
      var link = item.querySelector(':scope > .dpt-catalog-menu__item > a');
      if (!link) return;

      link.addEventListener('click', function () {
        closeCatalogMenus();
      });
    });

    document.querySelectorAll('.dpt-site-header__catalog .product-categories .dropdown-menu').forEach(function (branch) {
      if (!branch.id) return;
      var toggle = document.querySelector('[aria-controls="' + branch.id + '"]');
      if (toggle) {
        setExpanded(toggle, false);
      }
    });

    document.querySelectorAll('.dpt-site-header__catalog .product-categories .wf_navbar-nav').forEach(function (menu) {
      if (menu.id) {
        var toggle = document.querySelector('.dpt-product-categories__toggle[aria-controls="' + menu.id + '"]');
        setExpanded(toggle, false);
      }
    });

    document.querySelectorAll('.dpt-site-header__catalog .product-categories').forEach(function (node) {
      var rootMenu = node.querySelector('.wf_navbar-nav');
      if (!rootMenu) return;

      rootMenu.addEventListener('click', function (event) {
        event.stopPropagation();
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
