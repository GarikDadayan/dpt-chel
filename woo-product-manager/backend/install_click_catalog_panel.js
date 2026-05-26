const fs = require('fs');

const AUTH = 'codex:bbsv 7PzO O3Zz Uury Jbv5 Dd60';
const WIDGET_ID = 'custom_html-2';
const START = '<!-- DPT_CLICK_CATALOG_PANEL_START -->';
const END = '<!-- DPT_CLICK_CATALOG_PANEL_END -->';

const snippet = `${START}
<style>
  .product-categories .wf_navbar-nav {
    display: none !important;
  }

  .dpt-catalog-lock {
    overflow: hidden;
  }

  .dpt-catalog-panel {
    position: fixed;
    top: var(--dpt-catalog-top, 112px);
    left: 24px;
    z-index: 999999;
    display: none;
    width: min(1120px, calc(100vw - 48px));
    max-height: calc(100vh - var(--dpt-catalog-top, 112px) - 18px);
    overflow: hidden;
    color: #17273b;
    background: #fff;
    border: 1px solid rgba(23, 39, 59, .12);
    border-radius: 16px;
    box-shadow: 0 24px 70px rgba(23, 39, 59, .22);
  }

  .dpt-catalog-panel.is-open {
    display: flex;
    flex-direction: column;
  }

  .dpt-catalog-panel__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 14px;
    padding: 18px 22px;
    border-bottom: 1px solid rgba(23, 39, 59, .1);
  }

  .dpt-catalog-panel__title {
    margin: 0;
    font-size: 20px;
    font-weight: 900;
    line-height: 1.2;
  }

  .dpt-catalog-panel__close {
    display: inline-flex;
    width: 40px;
    height: 40px;
    align-items: center;
    justify-content: center;
    padding: 0;
    color: #17273b;
    background: #f4f6f8;
    border: 0;
    border-radius: 10px;
    font-size: 26px;
    line-height: 1;
    cursor: pointer;
  }

  .dpt-catalog-panel__body {
    overflow-y: auto;
    padding: 18px 22px 22px;
  }

  .dpt-catalog-tree,
  .dpt-catalog-tree ul {
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .dpt-catalog-tree {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 18px;
  }

  .dpt-catalog-tree > li {
    min-width: 0;
    padding: 14px;
    background: #f7f8fa;
    border: 1px solid rgba(23, 39, 59, .08);
    border-radius: 12px;
  }

  .dpt-catalog-tree a {
    display: block;
    color: #17273b;
    text-decoration: none;
  }

  .dpt-catalog-tree a:hover,
  .dpt-catalog-tree a:focus-visible {
    color: #ff6a00;
    outline: none;
  }

  .dpt-catalog-tree__row {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 8px;
    align-items: center;
  }

  .dpt-catalog-tree__link {
    font-size: 15px;
    font-weight: 800;
    line-height: 1.25;
  }

  .dpt-catalog-tree__toggle {
    display: none;
  }

  .dpt-catalog-tree ul {
    display: grid;
    gap: 8px;
    margin-top: 10px;
    padding-left: 12px;
    border-left: 2px solid rgba(255, 106, 0, .18);
  }

  .dpt-catalog-tree ul .dpt-catalog-tree__link {
    font-size: 14px;
    font-weight: 700;
  }

  .dpt-catalog-backdrop {
    position: fixed;
    inset: 0;
    z-index: 999998;
    display: none;
    background: rgba(23, 39, 59, .18);
  }

  .dpt-catalog-backdrop.is-open {
    display: block;
  }

  @media (max-width: 768px) {
    .dpt-catalog-panel {
      top: 0;
      left: auto;
      right: 0;
      width: min(92vw, 390px);
      height: 100vh;
      max-height: 100vh;
      border-radius: 16px 0 0 16px;
      transform: translateX(105%);
      transition: transform .22s ease;
    }

    .dpt-catalog-panel.is-open {
      display: flex;
      transform: translateX(0);
    }

    .dpt-catalog-tree {
      display: block;
    }

    .dpt-catalog-tree > li {
      margin-bottom: 10px;
      padding: 0;
      background: #fff;
    }

    .dpt-catalog-tree__row {
      min-height: 48px;
      padding: 0 12px;
    }

    .dpt-catalog-tree__toggle {
      display: inline-flex;
      width: 34px;
      height: 34px;
      align-items: center;
      justify-content: center;
      color: #17273b;
      background: #f4f6f8;
      border: 0;
      border-radius: 8px;
      font-size: 18px;
      font-weight: 900;
      cursor: pointer;
    }

    .dpt-catalog-tree li.has-children > ul {
      display: none;
      margin: 0;
      padding: 0 12px 12px 24px;
      border-left: 0;
    }

    .dpt-catalog-tree li.has-children.is-expanded > ul {
      display: grid;
    }
  }
</style>
<script>
(function () {
  if (window.DPTClickCatalogPanelInstalled) return;
  window.DPTClickCatalogPanelInstalled = true;

  const apiUrl = '/wp-json/wc/store/v1/products/categories?per_page=100';
  let categoriesPromise = null;
  let panel = null;
  let backdrop = null;
  let toggleButton = null;

  function findButton() {
    return document.querySelector('.product-categories-btn');
  }

  function headerBottom() {
    const sticky = document.querySelector('.wf_navbar-wrapper.is--sticky') || document.querySelector('#wf_header');
    if (!sticky) return 96;
    const rect = sticky.getBoundingClientRect();
    return Math.max(64, Math.round(rect.bottom));
  }

  function fetchCategories() {
    if (categoriesPromise) return categoriesPromise;
    categoriesPromise = fetch(apiUrl, { credentials: 'same-origin' })
      .then((response) => response.json())
      .then((items) => Array.isArray(items) ? items : []);
    return categoriesPromise;
  }

  function buildTree(items) {
    const byParent = new Map();
    items.forEach((item) => {
      const parent = Number(item.parent || 0);
      if (!byParent.has(parent)) byParent.set(parent, []);
      byParent.get(parent).push(item);
    });

    byParent.forEach((list) => {
      list.sort((a, b) => String(a.name || '').localeCompare(String(b.name || ''), 'ru'));
    });

    function render(parentId) {
      const children = byParent.get(parentId) || [];
      const ul = document.createElement('ul');
      if (parentId === 0) ul.className = 'dpt-catalog-tree';

      children.forEach((item) => {
        const nested = byParent.has(Number(item.id));
        const li = document.createElement('li');
        if (nested) li.className = 'has-children';

        const row = document.createElement('div');
        row.className = 'dpt-catalog-tree__row';

        const link = document.createElement('a');
        link.className = 'dpt-catalog-tree__link';
        link.href = item.permalink || item.link || '#';
        link.textContent = item.name || '';
        row.appendChild(link);

        if (nested) {
          const button = document.createElement('button');
          button.type = 'button';
          button.className = 'dpt-catalog-tree__toggle';
          button.setAttribute('aria-label', 'Раскрыть категорию');
          button.textContent = '+';
          button.addEventListener('click', function (event) {
            event.preventDefault();
            event.stopPropagation();
            const expanded = li.classList.toggle('is-expanded');
            button.textContent = expanded ? '−' : '+';
            button.setAttribute('aria-expanded', expanded ? 'true' : 'false');
          });
          row.appendChild(button);
        }

        li.appendChild(row);
        if (nested) li.appendChild(render(Number(item.id)));
        ul.appendChild(li);
      });

      return ul;
    }

    return render(0);
  }

  function ensurePanel() {
    if (panel) return panel;

    backdrop = document.createElement('div');
    backdrop.className = 'dpt-catalog-backdrop';
    document.body.appendChild(backdrop);

    panel = document.createElement('section');
    panel.className = 'dpt-catalog-panel';
    panel.setAttribute('aria-hidden', 'true');
    panel.innerHTML = '<div class="dpt-catalog-panel__head"><h2 class="dpt-catalog-panel__title">Каталог</h2><button type="button" class="dpt-catalog-panel__close" aria-label="Закрыть каталог">×</button></div><div class="dpt-catalog-panel__body"><div class="dpt-catalog-panel__loading">Загрузка категорий...</div></div>';
    document.body.appendChild(panel);

    panel.querySelector('.dpt-catalog-panel__close').addEventListener('click', closePanel);
    backdrop.addEventListener('click', closePanel);

    return panel;
  }

  function openPanel() {
    ensurePanel();
    document.documentElement.style.setProperty('--dpt-catalog-top', headerBottom() + 'px');
    panel.classList.add('is-open');
    backdrop.classList.add('is-open');
    panel.setAttribute('aria-hidden', 'false');
    if (toggleButton) toggleButton.setAttribute('aria-expanded', 'true');
    if (window.matchMedia('(max-width: 768px)').matches) {
      document.body.classList.add('dpt-catalog-lock');
    }

    fetchCategories().then((items) => {
      const body = panel.querySelector('.dpt-catalog-panel__body');
      if (body.dataset.loaded === '1') return;
      body.innerHTML = '';
      body.appendChild(buildTree(items));
      body.dataset.loaded = '1';
    }).catch(() => {
      const body = panel.querySelector('.dpt-catalog-panel__body');
      body.innerHTML = '<p>Не удалось загрузить категории. Обновите страницу и попробуйте ещё раз.</p>';
    });
  }

  function closePanel() {
    if (!panel) return;
    panel.classList.remove('is-open');
    backdrop.classList.remove('is-open');
    panel.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('dpt-catalog-lock');
    if (toggleButton) toggleButton.setAttribute('aria-expanded', 'false');
  }

  function togglePanel(event) {
    event.preventDefault();
    event.stopPropagation();
    if (panel && panel.classList.contains('is-open')) {
      closePanel();
    } else {
      openPanel();
    }
  }

  function bind() {
    toggleButton = findButton();
    if (!toggleButton) return;
    toggleButton.setAttribute('aria-haspopup', 'dialog');
    toggleButton.setAttribute('aria-expanded', 'false');
    toggleButton.addEventListener('click', togglePanel);

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') closePanel();
    });

    document.addEventListener('click', function (event) {
      if (!panel || !panel.classList.contains('is-open')) return;
      if (panel.contains(event.target)) return;
      if (toggleButton && toggleButton.contains(event.target)) return;
      closePanel();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bind);
  } else {
    bind();
  }
})();
</script>
${END}`;

function replaceMarked(content) {
  const pattern = new RegExp(`${START.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[\\s\\S]*?${END.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`);
  if (pattern.test(content)) return content.replace(pattern, snippet);
  return `${content || ''}\n\n${snippet}`;
}

async function main() {
  const dryRun = !process.argv.includes('--apply');
  const headers = {
    Authorization: `Basic ${Buffer.from(AUTH).toString('base64')}`,
    'Content-Type': 'application/json',
  };

  const currentResponse = await fetch(`https://dpt-chel.ru/wp-json/wp/v2/widgets/${WIDGET_ID}?context=edit`, { headers });
  if (!currentResponse.ok) throw new Error(`Cannot read widget ${WIDGET_ID}: ${currentResponse.status}`);
  const widget = await currentResponse.json();
  const currentContent = widget.instance?.raw?.content || '';
  const nextContent = replaceMarked(currentContent);

  const report = {
    widgetId: WIDGET_ID,
    dryRun,
    oldLength: currentContent.length,
    newLength: nextContent.length,
    changed: currentContent !== nextContent,
  };

  if (!dryRun && report.changed) {
    const updateResponse = await fetch(`https://dpt-chel.ru/wp-json/wp/v2/widgets/${WIDGET_ID}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify({
        sidebar: widget.sidebar,
        instance: {
          raw: {
            ...widget.instance.raw,
            content: nextContent,
          },
        },
      }),
    });
    if (!updateResponse.ok) {
      const text = await updateResponse.text();
      throw new Error(`Cannot update widget ${WIDGET_ID}: ${updateResponse.status} ${text}`);
    }
  }

  fs.writeFileSync('click-catalog-panel-report.json', JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
}

main().catch((error) => {
  console.error(error.message || String(error));
  process.exit(1);
});
