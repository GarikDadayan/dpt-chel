const fs = require('fs');

const PAGE_ID = 3848;
const AUTH = 'codex:bbsv 7PzO O3Zz Uury Jbv5 Dd60';

const content = `<!-- wp:html -->
<style>
  body.page-id-${PAGE_ID} #wf-sidebar,
  body.page-id-${PAGE_ID} .wf_widget-area {
    display: none !important;
  }

  body.page-id-${PAGE_ID} #wf_pagetitle {
    display: none !important;
  }

  body.page-id-${PAGE_ID} .wf_posts {
    padding-top: 0 !important;
  }

  body.page-id-${PAGE_ID} #wf-main {
    max-width: 100% !important;
    flex-basis: 100% !important;
  }

  body.page-id-${PAGE_ID} .wf-row {
    justify-content: center !important;
  }

  .dpt-catalog,
  .dpt-catalog * {
    box-sizing: border-box;
  }

  .dpt-catalog {
    --dpt-accent: #ff6a00;
    --dpt-title: #17273b;
    --dpt-text: #334770;
    --dpt-muted: #6c7890;
    --dpt-bg: #f5f6f8;
    --dpt-card: #ffffff;
    --dpt-border: rgba(23, 39, 59, 0.1);
    --dpt-shadow: 0 10px 34px rgba(23, 39, 59, 0.09);
    --dpt-shadow-hover: 0 20px 44px rgba(255, 106, 0, 0.22);
    --dpt-font: "Jost", "Segoe UI", Arial, sans-serif;

    display: flex;
    justify-content: center;
    padding: 76px 18px;
    color: var(--dpt-text);
    font-family: var(--dpt-font);
    background:
      radial-gradient(circle at 12% 8%, rgba(255, 106, 0, 0.1), transparent 28%),
      linear-gradient(90deg, rgba(23, 39, 59, 0.035) 1px, transparent 1px),
      linear-gradient(rgba(23, 39, 59, 0.035) 1px, transparent 1px),
      var(--dpt-bg);
    background-size: auto, 34px 34px, 34px 34px, auto;
  }

  .dpt-catalog__wrap {
    width: min(100%, 1180px);
  }

  .dpt-catalog__topbar {
    display: flex;
    justify-content: flex-start;
    margin: 0 0 24px;
  }

  .dpt-catalog__home {
    display: inline-flex;
    min-height: 46px;
    align-items: center;
    gap: 10px;
    padding: 0 18px;
    color: #ffffff;
    font-size: 15px;
    font-weight: 800;
    line-height: 1;
    text-decoration: none;
    background: var(--dpt-accent);
    border: 1px solid var(--dpt-accent);
    border-radius: 10px;
    box-shadow: 0 10px 24px rgba(255, 106, 0, 0.22);
    transition: transform 0.2s ease, box-shadow 0.2s ease, background-color 0.2s ease;
  }

  .dpt-catalog__home:hover,
  .dpt-catalog__home:focus-visible {
    color: #ffffff;
    background: #e65f00;
    box-shadow: 0 14px 30px rgba(255, 106, 0, 0.3);
    transform: translateY(-2px);
    outline: none;
  }

  .dpt-catalog__head {
    max-width: 760px;
    margin: 0 auto 38px;
    text-align: center;
  }

  .dpt-catalog__eyebrow {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    margin: 0 0 14px;
    color: var(--dpt-accent);
    font-size: 13px;
    font-weight: 800;
    line-height: 1.2;
    letter-spacing: 0.14em;
    text-transform: uppercase;
  }

  .dpt-catalog__eyebrow::before,
  .dpt-catalog__eyebrow::after {
    content: "";
    width: 30px;
    height: 2px;
    border-radius: 999px;
    background: currentColor;
  }

  .dpt-catalog__title {
    margin: 0;
    color: var(--dpt-title);
    font-size: clamp(32px, 4.6vw, 56px);
    font-weight: 800;
    line-height: 1.08;
  }

  .dpt-catalog__subtitle {
    max-width: 680px;
    margin: 15px auto 0;
    color: var(--dpt-muted);
    font-size: 18px;
    line-height: 1.65;
  }

  .dpt-catalog__grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 24px;
  }

  .dpt-catalog__card {
    position: relative;
    display: flex;
    min-height: 292px;
    flex-direction: column;
    justify-content: space-between;
    overflow: hidden;
    padding: 22px 28px 30px;
    color: var(--dpt-title);
    text-decoration: none;
    background: var(--dpt-card);
    border: 1px solid var(--dpt-border);
    border-radius: 20px;
    box-shadow: var(--dpt-shadow);
    isolation: isolate;
    transition: transform 0.25s ease, background-color 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease, color 0.25s ease;
  }

  .dpt-catalog__card::before {
    content: "";
    position: absolute;
    top: -62px;
    right: -48px;
    z-index: -1;
    width: 164px;
    height: 164px;
    border-radius: 50%;
    background: rgba(255, 106, 0, 0.12);
    transition: transform 0.25s ease, background-color 0.25s ease;
  }

  .dpt-catalog__card::after {
    content: "";
    position: absolute;
    right: 30px;
    bottom: 34px;
    width: 42px;
    height: 42px;
    border-top: 3px solid currentColor;
    border-right: 3px solid currentColor;
    opacity: 0.18;
    transform: rotate(45deg);
    transition: opacity 0.25s ease, transform 0.25s ease;
  }

  .dpt-catalog__folder {
    position: relative;
    z-index: 1;
    display: flex;
    height: 148px;
    align-items: center;
    justify-content: center;
    margin: -4px -8px 18px;
    border-radius: 18px;
    background: linear-gradient(180deg, #ffffff 0%, #fafafa 100%);
    transition: background-color 0.25s ease, transform 0.25s ease;
  }

  .dpt-catalog__folder img {
    max-width: 100%;
    max-height: 132px;
    width: auto;
    height: auto;
    object-fit: contain;
    filter: drop-shadow(0 14px 14px rgba(23, 39, 59, 0.14));
    transition: transform 0.25s ease, filter 0.25s ease;
  }

  .dpt-catalog__content {
    position: relative;
    z-index: 1;
    display: block;
    padding: 0 30px;
    text-align: center;
  }

  .dpt-catalog__code {
    display: block;
    color: inherit;
    font-size: clamp(34px, 4.1vw, 58px);
    font-weight: 900;
    line-height: 1;
  }

  .dpt-catalog__label {
    display: block;
    margin-top: 10px;
    color: inherit;
    font-size: 17px;
    font-weight: 700;
    line-height: 1.25;
  }

  .dpt-catalog__card:hover,
  .dpt-catalog__card:focus-visible {
    color: #ffffff;
    background: var(--dpt-accent);
    border-color: var(--dpt-accent);
    box-shadow: var(--dpt-shadow-hover);
    transform: translateY(-8px);
    outline: none;
  }

  .dpt-catalog__card:hover::before,
  .dpt-catalog__card:focus-visible::before {
    background: rgba(255, 255, 255, 0.16);
    transform: scale(1.18);
  }

  .dpt-catalog__card:hover::after,
  .dpt-catalog__card:focus-visible::after {
    opacity: 0.5;
    transform: translateX(6px) rotate(45deg);
  }

  .dpt-catalog__card:hover .dpt-catalog__folder,
  .dpt-catalog__card:focus-visible .dpt-catalog__folder {
    background: rgba(255, 255, 255, 0.96);
    transform: translateY(-2px);
  }

  .dpt-catalog__card:hover .dpt-catalog__folder img,
  .dpt-catalog__card:focus-visible .dpt-catalog__folder img {
    filter: drop-shadow(0 18px 18px rgba(23, 39, 59, 0.2));
    transform: scale(1.06);
  }

  @media (max-width: 900px) {
    .dpt-catalog {
      padding: 62px 16px;
    }

    .dpt-catalog__grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  @media (max-width: 640px) {
    .dpt-catalog {
      padding: 46px 14px;
    }

    .dpt-catalog__grid {
      grid-template-columns: 1fr;
      gap: 16px;
    }

    .dpt-catalog__card {
      min-height: 252px;
      padding: 24px;
      border-radius: 18px;
    }

    .dpt-catalog__folder {
      height: 132px;
    }
  }
</style>

<section class="dpt-catalog" aria-labelledby="dpt-catalog-title">
  <div class="dpt-catalog__wrap">
    <div class="dpt-catalog__topbar">
      <a class="dpt-catalog__home" href="/" aria-label="Вернуться на главную страницу">← На главную</a>
    </div>

    <header class="dpt-catalog__head">
      <div class="dpt-catalog__eyebrow">Основные разделы</div>
      <h1 class="dpt-catalog__title" id="dpt-catalog-title">Каталог промышленного инструмента</h1>
      <p class="dpt-catalog__subtitle">Выберите раздел и перейдите к товарам нужной категории.</p>
    </header>

    <div class="dpt-catalog__grid">
      <a class="dpt-catalog__card" href="/catalog/bt/" aria-label="Перейти в раздел BT">
        <span class="dpt-catalog__folder" aria-hidden="true"><img src="https://dpt-chel.ru/wp-content/uploads/2026/04/BT-PHC-1-300x300.png" alt=""></span>
        <span class="dpt-catalog__content"><span class="dpt-catalog__code">BT</span><span class="dpt-catalog__label">Патроны BT</span></span>
      </a>

      <a class="dpt-catalog__card" href="/catalog/sk/" aria-label="Перейти в раздел SK">
        <span class="dpt-catalog__folder" aria-hidden="true"><img src="https://dpt-chel.ru/wp-content/uploads/2026/04/image.EFYZN3_-300x300.png" alt=""></span>
        <span class="dpt-catalog__content"><span class="dpt-catalog__code">SK</span><span class="dpt-catalog__label">Патроны SK</span></span>
      </a>

      <a class="dpt-catalog__card" href="/catalog/hsk/" aria-label="Перейти в раздел HSK">
        <span class="dpt-catalog__folder" aria-hidden="true"><img src="https://dpt-chel.ru/wp-content/uploads/2026/04/HSK-A-SF-4.5°-2-300x280.png" alt=""></span>
        <span class="dpt-catalog__content"><span class="dpt-catalog__code">HSK</span><span class="dpt-catalog__label">Патроны HSK</span></span>
      </a>

      <a class="dpt-catalog__card" href="/product-category/%d1%81%d0%b2%d0%b5%d1%80%d0%bb%d0%b0/" aria-label="Перейти в раздел Сверла">
        <span class="dpt-catalog__folder" aria-hidden="true"><img src="https://dpt-chel.ru/wp-content/uploads/2026/04/%D0%A1%D0%BD%D0%B8%D0%BC%D0%BE%D0%BA-%D1%8D%D0%BA%D1%80%D0%B0%D0%BD%D0%B0-%D0%BE%D1%82-2026-04-23-01-57-30.png" alt=""></span>
        <span class="dpt-catalog__content"><span class="dpt-catalog__code">Сверла</span><span class="dpt-catalog__label">Корпуса, головки, TPDB, HLD, HLC, TE</span></span>
      </a>

      <a class="dpt-catalog__card" href="/product-category/%d1%82%d0%b2%d0%b5%d1%80%d0%b4%d0%be%d1%81%d0%bf%d0%bb%d0%b0%d0%b2%d0%bd%d1%8b%d0%b5-%d0%bf%d0%bb%d0%b0%d1%81%d1%82%d0%b8%d0%bd%d1%8b/%d0%bf%d0%bb%d0%b0%d1%81%d1%82%d0%b8%d0%bd%d1%8b-%d0%b4%d0%bb%d1%8f-%d0%ba%d0%be%d1%80%d0%bf%d1%83%d1%81%d0%be%d0%b2-%d1%81%d0%b2%d0%b5%d1%80%d0%bb/" aria-label="Перейти в раздел Пластины">
        <span class="dpt-catalog__folder" aria-hidden="true"><img src="https://dpt-chel.ru/wp-content/uploads/2026/04/%D0%A1%D0%BD%D0%B8%D0%BC%D0%BE%D0%BA-%D1%8D%D0%BA%D1%80%D0%B0%D0%BD%D0%B0-%D0%BE%D1%82-2026-04-23-01-57-30.png" alt=""></span>
        <span class="dpt-catalog__content"><span class="dpt-catalog__code">Пластины</span><span class="dpt-catalog__label">TPD, HLD, HLC, XOMT/SPMT</span></span>
      </a>

      <a class="dpt-catalog__card" href="/product-category/%d1%81%d0%bf%d0%b5%d1%86%d0%b8%d0%b0%d0%bb%d1%8c%d0%bd%d1%8b%d0%b9-%d0%b8%d0%bd%d1%81%d1%82%d1%80%d1%83%d0%bc%d0%b5%d0%bd%d1%82/" aria-label="Перейти в раздел Комплектующие">
        <span class="dpt-catalog__folder" aria-hidden="true"><img src="https://dpt-chel.ru/wp-content/uploads/2026/04/BT-PHC-1-300x300.png" alt=""></span>
        <span class="dpt-catalog__content"><span class="dpt-catalog__code">Комплектующие</span><span class="dpt-catalog__label">Винты, ключи, гайки, инструмент</span></span>
      </a>
    </div>
  </div>
</section>
<!-- /wp:html -->`;

async function main() {
  const response = await fetch(`https://dpt-chel.ru/wp-json/wp/v2/pages/${PAGE_ID}`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${Buffer.from(AUTH).toString('base64')}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ content }),
  });

  const payload = await response.json();
  if (!response.ok) {
    console.error(payload);
    process.exit(1);
  }

  fs.writeFileSync(
    '../../catalog-page-update-report.json',
    JSON.stringify({ id: payload.id, status: payload.status, modified: payload.modified, link: payload.link }, null, 2),
  );
  console.log(JSON.stringify({ id: payload.id, status: payload.status, modified: payload.modified, link: payload.link }, null, 2));
}

main().catch((error) => {
  console.error(error.message || String(error));
  process.exit(1);
});
