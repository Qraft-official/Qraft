import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BlogMarkdown } from "@/components/BlogMarkdown";
import { formatBlogDate, getBlogArticle, getBlogArticles } from "@/lib/blog";
import { CANONICAL_ORIGIN } from "@/lib/constants";

type Props = { params: Promise<{ slug: string }> };

const RELATED_PROBLEM: Record<string, { href: string; label: string }> = {
  "alternative-solutions": { href: "/p/not-multiple-three-five", label: "3か5の倍数ではない数" },
  "arithmetic-without-equations": { href: "/p/missing-score-from-average", label: "1人だけ抜けた平均点" },
  "auxiliary-line-tips": { href: "/p/isosceles-inner-segment-angle", label: "二等辺三角形の中の線" },
  "beginner-puzzle-thinking": { href: "/p/nine-coins-two-weighings", label: "重いコインを見つける" },
  "counting-without-omission": { href: "/p/arrange-five-nonadjacent", label: "AとBを離して並べる" },
  "finding-patterns": { href: "/p/square-difference-sequence", label: "次の数は？" },
  "five-ways-when-stuck": { href: "/p/grid-path-avoid-center", label: "中央を通らない最短ルート" },
  "power-of-case-analysis": { href: "/p/three-digit-even-without-repeat", label: "3桁の偶数" },
  "reviewing-mistakes": { href: "/p/clock-angle-three-twenty", label: "時計の針の角度" },
  "start-from-small-cases": { href: "/p/grid-shortest-routes", label: "格子の最短ルート" },
  "start-with-brute-force": { href: "/p/count-digit-seven", label: "7が現れる回数" },
  "think-backwards": { href: "/p/move-one-matchstick-equation", label: "1本だけ動かして正しくする" },
  "what-is-hirameki": { href: "/p/toggle-lamps-perfect-squares", label: "最後に点いている電球" },
  "what-makes-good-problem": { href: "/p/one-less-than-lcm", label: "59になる余り" },
  "why-beats-memorizing": { href: "/p/reverse-three-digit-number", label: "逆さにすると297小さい" },
};
export const dynamicParams = false;
export function generateStaticParams() {
  return getBlogArticles().map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const article = getBlogArticle((await params).slug);
  if (!article) notFound();
  const url = `${CANONICAL_ORIGIN}/blog/${article.slug}`;
  return {
    title: article.title, description: article.description,
    alternates: { canonical: url }, robots: { index: true, follow: true },
    openGraph: { title: `${article.title} | Qraft`, description: article.description, url, siteName: "Qraft", locale: "ja_JP", type: "article", publishedTime: article.publishedAt, modifiedTime: article.updatedAt },
  };
}

export default async function BlogArticlePage({ params }: Props) {
  const article = getBlogArticle((await params).slug);
  if (!article) notFound();
  const structuredData = {
    "@context": "https://schema.org", "@type": "Article",
    headline: article.title, description: article.description,
    datePublished: article.publishedAt, dateModified: article.updatedAt ?? article.publishedAt,
    mainEntityOfPage: `${CANONICAL_ORIGIN}/blog/${article.slug}`,
    inLanguage: "ja", articleSection: article.category,
    publisher: { "@type": "Organization", name: "Qraft", url: CANONICAL_ORIGIN },
    isPartOf: { "@type": "Blog", name: "Qraftコラム", url: `${CANONICAL_ORIGIN}/blog` },
  };
  const relatedProblem = RELATED_PROBLEM[article.slug];
  return (
    <main className="mx-auto w-full min-w-0 max-w-3xl px-4 py-8 sm:px-8 sm:py-12">
      <Link href="/blog" className="inline-flex min-h-11 items-center text-sm font-bold text-sky-400">← Qraftコラムへ戻る</Link>
      <article>
        <header className="mb-8 border-b border-gray-800 pb-8 pt-5">
          {article.category && <p className="text-sm font-bold text-aha">{article.category}</p>}
          <h1 className="mt-3 text-2xl font-black leading-relaxed text-white sm:text-3xl">{article.title}</h1>
          <p className="mt-5 text-base leading-8 text-[#c5cdd6]">{article.description}</p>
          <p className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted">
            <span>公開日：<time dateTime={article.publishedAt}>{formatBlogDate(article.publishedAt)}</time></span>
            {article.updatedAt && <span>更新日：<time dateTime={article.updatedAt}>{formatBlogDate(article.updatedAt)}</time></span>}
          </p>
        </header>
        <BlogMarkdown content={article.content} />
      </article>
      <aside className="mt-10 rounded-2xl border border-gray-800 bg-panel p-6">
        <p className="text-sm font-bold text-aha">この記事の考え方を試す</p>
        <p className="mt-2 text-sm leading-7 text-[#c5cdd6]">
          読んだだけで終わらせず、近い考え方を使うQraft公式問題で手を動かしてみてください。答えと解説は回答後に確認できます。
        </p>
        {relatedProblem ? (
          <Link href={relatedProblem.href} className="mt-4 inline-flex min-h-11 items-center text-sm font-black text-sky-400">
            「{relatedProblem.label}」に挑戦する →
          </Link>
        ) : null}
        <Link href="/guide" className="mt-2 flex min-h-11 items-center text-sm font-bold text-sky-400">
          ひらめき問題の解き方ガイド →
        </Link>
      </aside>
      <aside className="mt-12 rounded-2xl border border-gray-800 bg-white/[0.025] p-6">
        <p className="font-bold text-white">次は、一問考えてみませんか。</p>
        <p className="mt-2 text-sm leading-7 text-muted">Qraftの公開問題は、ログインせずに読むことができます。</p>
        <Link href="/discover" className="mt-4 inline-flex min-h-11 items-center rounded-full border border-gray-700 px-5 text-sm font-bold text-aha hover:bg-white/5">Qraftでひらめきを試す →</Link>
      </aside>
      <Link href="/blog" className="mt-6 inline-flex min-h-11 items-center text-sm font-bold text-sky-400">Qraftコラムへ戻る</Link>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
    </main>
  );
}
