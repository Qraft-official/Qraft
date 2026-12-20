import { GoogleAdSlot } from "@/components/GoogleAdSlot";
import { ProblemStudyBlocks } from "@/components/ProblemStudyBlocks";
import { PublicProblemCard } from "@/components/PublicProblemCard";
import { ProblemDetailInteractions } from "@/components/ProblemDetailInteractions";
import { RelatedProblemCards } from "@/components/RelatedProblemCards";
import { SwipeProblemNav } from "@/components/SwipeProblemNav";
import type { PublicProblemPreview } from "@/lib/public-catalog";
import type { RelatedProblemCard } from "@/lib/related-problems";
import { CANONICAL_ORIGIN, SUBJECT_LABEL } from "@/lib/constants";
import { difficultyLabel } from "@/lib/difficulty";
import { isProblemAdEligibleId, isProblemIndexEligibleId } from "@/lib/public-routes";
import Link from "next/link";

const lessonLinks: Readonly<Record<string, { href: string; label: string } | undefined>> = {
  "grid-shortest-routes": { href: "/guide/lab#grid-routes", label: "格子の最短経路を実験する" },
  "grid-path-avoid-center": { href: "/guide/lab#grid-routes", label: "通行止めを作って経路数を比べる" },
  "fixed-base-moving-point-area": { href: "/guide/lab#triangle-area", label: "頂点を動かして面積を比べる" },
  "courtyard-diagonal-banner": { href: "/guide/lab#triangle-area", label: "三角形の底辺と高さを確かめる" },
  "coin-stop-at-head": { href: "/guide/lab#coin-probability", label: "コインの確率を実験する" },
};

function modeLabel(preview: PublicProblemPreview) {
  if (preview.isSprint) return "PULSE";
  if (preview.mode === "challenge") return "Challenger";
  if (preview.mode === "aha") return "Aha!";
  return "教えてQrafter!";
}

export function PublicProblemView({
  preview,
  related,
}: {
  preview: PublicProblemPreview | null;
  related?: RelatedProblemCard[];
}) {
  if (!preview) {
    return (
      <main className="min-w-0 max-w-full overflow-x-hidden px-4 py-10">
        <h1 className="text-lg font-black">この問題は公開されていません</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          非公開、公開前のPULSE、または存在しない問題です。答え・解説・秘密情報は表示しません。
        </p>
        <Link href="/discover" className="mt-6 inline-block min-h-11 text-sm font-bold text-sky-400">
          公開中の問題を見る
        </Link>
      </main>
    );
  }

  const hasContent = Boolean(preview.title.trim() || preview.body.trim() || preview.photo || preview.pages?.length);
  const indexEligible = isProblemIndexEligibleId(preview.id);
  const adEligible = isProblemAdEligibleId(preview.id);
  const lesson = lessonLinks[preview.id];
  const hints = preview.hints ?? [];
  const explanation = preview.explanation?.trim() ?? "";
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "LearningResource",
    name: preview.title.trim() || "問題",
    description: (preview.body || preview.title).replace(/\s+/g, " ").trim().slice(0, 240),
    url: `${CANONICAL_ORIGIN}/p/${preview.id}`,
    inLanguage: "ja",
    about: SUBJECT_LABEL[preview.subject],
    educationalLevel: `Lv${preview.difficultyLevel} ${difficultyLabel(preview.difficultyLevel)}`,
    learningResourceType: modeLabel(preview),
  };

  return (
    <SwipeProblemNav nextHref={related?.[0] ? `/p/${related[0].id}` : undefined}>
    <main className="qraft-page-enter min-w-0 max-w-full overflow-x-hidden pb-10">
      {indexEligible ? (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      ) : null}
      <div className="border-b border-gray-800 px-4 py-4">
        <Link href="/discover" className="text-sm font-bold text-muted">
          ← Discover
        </Link>
        <p className="mt-3 text-sm leading-relaxed text-[#c5cdd6]">
          {preview.isOfficial
            ? "Qraftが選んだ公式問題です。まず自分で考え、答え合わせのあとに解説を確かめてみてください。"
            : "まず自分で考えてから、ヒント・解説・他の人の解法へ進む学習ページです。答えは最初から開きません。"}
        </p>
      </div>
      <PublicProblemCard preview={preview} heading="h1" />
      {preview.study ? (
        <aside aria-label="この問題で学ぶこと" className="border-b border-gray-800 px-4 py-4 text-sm leading-relaxed">
          <p className="font-bold text-aha">この問題で学ぶこと</p>
          <p className="mt-1 text-muted">{preview.study}</p>
        </aside>
      ) : null}
      {!preview.isOfficial ? (
        <div className="border-b border-gray-800 px-4 py-3 text-xs leading-relaxed text-muted">
          <span>Qraftユーザー投稿</span>
          <span aria-hidden="true"> · </span>
          <Link href="/content-policy" className="text-sky-400">公開・検索掲載の方針</Link>
          <span aria-hidden="true"> · </span>
          <Link href="/contact" className="text-sky-400">この問題を報告</Link>
        </div>
      ) : null}
      <ProblemDetailInteractions preview={preview} />
      <section className="border-b border-gray-800 px-4 py-5">
        <p className="text-xs font-bold text-muted">
          {hints.length ? "ヒントあり · " : ""}
          {preview.isOfficial || explanation ? "解説あり · " : "解説枠あり · "}
          みんなの解法
        </p>
        {preview.isOfficial ? (
          <div className="mt-3 rounded-2xl border border-gray-800 bg-panel px-4 py-3">
            <h2 className="text-sm font-black">みんなの解法</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              ログインすると、自分の解法を残したり、ほかの人の考え方を読んだりできます。
            </p>
          </div>
        ) : (
          <div className="mt-3">
            <ProblemStudyBlocks
              hints={hints}
              explanation={preview.isSprint ? undefined : explanation}
              lockSpoilers={preview.isSprint}
              guest
            />
          </div>
        )}
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          {preview.isOfficial ? (
            <Link
              href="/signup"
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-aha px-5 text-sm font-black text-black transition-transform active:scale-[0.98]"
            >
              Qraftを始める
            </Link>
          ) : (
            <Link
              href={`/login?next=/p/${encodeURIComponent(preview.id)}`}
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-aha px-5 text-sm font-black text-black transition-transform active:scale-[0.98]"
            >
              ログインして解答する
            </Link>
          )}
          <Link
            href="/discover"
            className="inline-flex min-h-11 items-center justify-center rounded-full border border-gray-700 px-5 text-sm font-bold"
          >
            ほかの問題
          </Link>
        </div>
      </section>
      {lesson ? (
        <div className="border-b border-gray-800 px-4 py-4">
          <Link href={lesson.href} className="inline-flex min-h-11 items-center font-bold text-aha underline">
            {lesson.label}
          </Link>
        </div>
      ) : null}
      <RelatedProblemCards items={related ?? []} />
      <GoogleAdSlot enabled={hasContent && adEligible} />
    </main>
    </SwipeProblemNav>
  );
}
