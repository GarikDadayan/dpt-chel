import Link from "next/link";
import { blogPosts, getBlogPostBySlug } from "../../../../lib/blog-data";

export function generateStaticParams() {
  return blogPosts.map((post) => ({ slug: post.slug }));
}

export function generateMetadata({ params }) {
  const post = getBlogPostBySlug(params.slug);
  if (!post) return { title: "Статья не найдена" };
  return {
    title: post.title,
    description: post.excerpt,
    openGraph: { title: post.title, description: post.excerpt, images: [post.image] },
  };
}

export default function BlogPostPage({ params }) {
  const post = getBlogPostBySlug(params.slug);

  if (!post) {
    return (
      <div className="page-wrap">
        <section className="panel-card empty-state">
          <h1>Статья не найдена</h1>
          <Link href="/blog" className="primary-button">
            Вернуться в блог
          </Link>
        </section>
      </div>
    );
  }

  const related = blogPosts
    .filter((item) => item.slug !== post.slug && item.category === post.category)
    .concat(blogPosts.filter((item) => item.slug !== post.slug && item.category !== post.category))
    .slice(0, 3);

  return (
    <div className="page-wrap blog-post-page">
      <nav className="promotions-breadcrumbs" aria-label="Хлебные крошки">
        <Link href="/">Главная</Link>
        <span>/</span>
        <Link href="/blog">Блог</Link>
        <span>/</span>
        <span>{post.title}</span>
      </nav>

      <article className="blog-post panel-card">
        <header className="blog-post__head">
          <span className="blog-card__category">{post.category}</span>
          <h1>{post.title}</h1>
          <div className="blog-card__meta">
            <span>{post.date}</span>
            <span>{post.time} чтения</span>
          </div>
        </header>

        <div className="blog-post__cover">
          <img src={post.image} alt={post.title} />
        </div>

        <p className="blog-post__lead">{post.excerpt}</p>

        {post.sections.map((section) => (
          <section key={section.heading} className="blog-post__section">
            <h2>{section.heading}</h2>
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph.slice(0, 40)}>{paragraph}</p>
            ))}
          </section>
        ))}

        <div className="blog-post__cta">
          <div>
            <h3>Нужна помощь с подбором инструмента?</h3>
            <p>Подберём решение под ваш материал, станок и задачу — бесплатно.</p>
          </div>
          <Link href="/contacts" className="primary-button">
            Получить консультацию
          </Link>
        </div>
      </article>

      <section className="blog-post__related">
        <h2>Читайте также</h2>
        <div className="blog-grid">
          {related.map((item) => (
            <Link key={item.slug} href={`/blog/${item.slug}`} className="blog-card">
              <div className="blog-card__image">
                <img src={item.image} alt={item.title} />
              </div>
              <div className="blog-card__body">
                <span className="blog-card__category">{item.category}</span>
                <h3>{item.title}</h3>
                <div className="blog-card__meta">
                  <span>{item.date}</span>
                  <span>{item.time}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
