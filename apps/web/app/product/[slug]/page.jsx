import { getAllProductSlugs, getProductBySlug } from "../../../lib/catalog-data";
import ProductDetailClient from "../../../components/ProductDetailClient";

export function generateStaticParams() {
  return getAllProductSlugs().map((slug) => ({ slug }));
}

export default function ProductPage({ params }) {
  let slug = params.slug;
  try {
    slug = decodeURIComponent(params.slug);
  } catch (error) {
    // keep raw slug if it is not URL-encoded
  }
  const product = getProductBySlug(slug);

  if (!product) {
    return (
      <div className="page-wrap">
        <section className="panel-card empty-state">
          <h1>Товар не найден</h1>
          <a href="/catalog" className="primary-button">
            Перейти в каталог
          </a>
        </section>
      </div>
    );
  }

  return <ProductDetailClient product={product} />;
}
