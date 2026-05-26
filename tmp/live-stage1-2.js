(function () {
  var header = document.getElementById('wf_header');
  if (!header) {
    return;
  }

  var collapseClass = 'dpt-menu-collapsed';
  var buttonBoundAttr = 'data-dpt-toggle-bound';

  function bindToggle(button) {
    if (!button || button.getAttribute(buttonBoundAttr) === '1') {
      return;
    }

    button.setAttribute(buttonBoundAttr, '1');
    button.addEventListener('click', function () {
      document.body.classList.toggle(collapseClass);
      try {
        localStorage.setItem(collapseClass, document.body.classList.contains(collapseClass) ? '1' : '0');
      } catch (error) {}
    });
  }

  function ensureToggle() {
    var target = header.querySelector('.wf_navbar-wrapper > .wf-container');
    if (!target) {
      return;
    }

    var existing = target.querySelector('.dpt-header-menu-toggle');
    if (existing) {
      bindToggle(existing);
      return;
    }

    var button = document.createElement('button');
    button.type = 'button';
    button.className = 'dpt-header-menu-toggle';
    button.setAttribute('aria-label', 'Скрыть или показать блок меню');
    bindToggle(button);
    target.appendChild(button);
  }

  function restoreState() {
    try {
      if (localStorage.getItem(collapseClass) === '1') {
        document.body.classList.add(collapseClass);
      }
    } catch (error) {}
  }

  function syncScrollState() {
    if (window.scrollY > 12) {
      header.classList.add('dpt-header-scrolled');
    } else {
      header.classList.remove('dpt-header-scrolled');
    }
  }

  restoreState();
  ensureToggle();
  syncScrollState();
  window.addEventListener('scroll', syncScrollState, { passive: true });
})();
