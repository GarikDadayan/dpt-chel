const fs = require('fs');

const AUTH = 'codex:bbsv 7PzO O3Zz Uury Jbv5 Dd60';
const WIDGET_ID = 'custom_html-2';
const START = '<!-- DPT_CLICK_CATALOG_PANEL_START -->';
const END = '<!-- DPT_CLICK_CATALOG_PANEL_END -->';

const snippet = `${START}
<style>
  .product-categories .wf_navbar-nav,
  .dpt-catalog-panel,
  .dpt-catalog-backdrop {
    display: none !important;
  }
</style>
<script>
(function () {
  if (window.DPTCatalogButtonLinkInstalled) return;
  window.DPTCatalogButtonLinkInstalled = true;

  function removeOldPanel() {
    document.querySelectorAll('.dpt-catalog-panel, .dpt-catalog-backdrop').forEach(function (node) {
      node.remove();
    });
    document.body.classList.remove('dpt-catalog-lock');
  }

  function bindCatalogButton() {
    var button = document.querySelector('.product-categories-btn');
    if (!button) return;

    button.removeAttribute('aria-haspopup');
    button.removeAttribute('aria-expanded');
    button.addEventListener('click', function (event) {
      event.preventDefault();
      event.stopImmediatePropagation();
      removeOldPanel();
      window.location.href = '/catalog/';
    }, true);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bindCatalogButton);
  } else {
    bindCatalogButton();
  }
})();
</script>
${END}`;

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function replaceMarked(content) {
  const pattern = new RegExp(`${escapeRegExp(START)}[\\s\\S]*?${escapeRegExp(END)}`);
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
    containsPanelCode: /dpt-catalog-panel__body|fetchCategories|openPanel/.test(nextContent),
    containsCatalogLinkCode: nextContent.includes("window.location.href = '/catalog/'"),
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

  fs.writeFileSync('../../catalog-button-link-report.json', JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
}

main().catch((error) => {
  console.error(error.message || String(error));
  process.exit(1);
});
