import Link from "next/link";

export default function FavoritesPage() {
  return (
    <div className="page-wrap">
      <section className="panel-card empty-state">
        <h1>Избранное</h1>
        <p>Здесь будут сохранённые товары для быстрого возврата к подбору.</p>
        <Link href="/catalog" className="primary-button">
          Перейти в каталог
        </Link>
      </section>
    </div>
  );
}
