import { CANONICAL_ORIGIN } from "@/lib/constants";
import type { Metadata } from "next";
import Link from "next/link";

const url = `${CANONICAL_ORIGIN}/guide`;
const title = "ひらめき問題の解き方ガイド";
const description =
  "条件整理、図、場合分け、逆算、仮定と矛盾という5つの考え方を、Qraft公式問題への導線とともに紹介する初心者向けガイドです。";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: url },
  robots: { index: true, follow: true },
  openGraph: {
    title: `${title} | Qraft`,
    description,
    siteName: "Qraft",
    type: "article",
    locale: "ja_JP",
    url,
  },
};

const techniques = [
  {
    title: "1. 条件を短い言葉に分ける",
    body: "問題文を一度に覚えようとせず、「必ず成り立つ条件」「選べること」「求めるもの」に分けます。数や人の名前には印を付け、条件どうしを一つずつ結ぶと、読み落としを減らせます。",
    tryHref: "/p/three-people-truth-liar",
    tryLabel: "正直者と嘘つきで試す",
    checkpoint: "誰の発言を仮定したか、途中で入れ替わっていないかを確かめます。",
  },
  {
    title: "2. 図や表に置き換える",
    body: "文章だけで位置関係を追いにくいときは、正確な作図よりも関係が見える図を優先します。格子なら通った回数、図形なら等しい長さや角、時計なら針が1分で動く量を書き込みます。",
    tryHref: "/p/clock-angle-three-twenty",
    tryLabel: "時計の針の角度で試す",
    checkpoint: "図を見ただけで決めず、図に書いた量を式や言葉でも確認します。",
  },
  {
    title: "3. 場合を漏れなく分ける",
    body: "全部を同時に考えるのが難しいときは、最初の選び方や余りなど、重ならない基準で分けます。各場合を数えたあと、同じものを二度数えていないか、どの場合にも入らないものがないかを確認します。",
    tryHref: "/p/three-digit-even-without-repeat",
    tryLabel: "3桁の偶数で試す",
    checkpoint: "場合分けの見出しだけを並べて、漏れと重なりがないか先に点検します。",
  },
  {
    title: "4. ゴールから逆にたどる",
    body: "最後の状態がはっきりしている問題では、その直前に何が必要かを考えます。順向きに選択肢が増えるゲームや操作問題でも、負ける状態・完成した状態から戻ると、調べる範囲を小さくできます。",
    tryHref: "/p/move-one-matchstick-equation",
    tryLabel: "マッチ棒の式で試す",
    checkpoint: "逆向きの操作を、元の向きに戻して本当に条件を満たすか検算します。",
  },
  {
    title: "5. 仮定して矛盾を探す",
    body: "候補が少ないときは、一つを正しいと仮定して条件を最後まで追います。途中で同じものが同時に正しくも誤りにもなるなど、条件と両立しないことが分かれば、その候補を除けます。",
    tryHref: "/p/odd-cycle-two-coloring",
    tryLabel: "2色で塗れない問題で試す",
    checkpoint: "矛盾が出なかったことと、答えだと証明できたことを混同しないようにします。",
  },
] as const;

const structuredData = {
  "@context": "https://schema.org",
  "@type": "Article",
  headline: title,
  description,
  mainEntityOfPage: url,
  inLanguage: "ja",
  publisher: {
    "@type": "Organization",
    name: "Qraft",
    url: CANONICAL_ORIGIN,
  },
};

export default function GuidePage() {
  return (
    <main className="mx-auto w-full min-w-0 max-w-3xl px-4 py-8 sm:px-8 sm:py-12">
      <p className="text-sm font-bold tracking-wide text-aha">Qraft はじめてガイド</p>
      <h1 className="mt-2 text-2xl font-black leading-relaxed text-white sm:text-3xl">
        ひらめき問題の解き方ガイド
      </h1>
      <p className="mt-5 text-base leading-8 text-[#c5cdd6]">
        ひらめきは、突然降ってくるものだけではありません。条件を整理し、表し方や考える向きを変えると、答えに近づく手掛かりを自分で作れます。このページでは、Qraftの公式問題で実際に試せる5つの方法を紹介します。
      </p>

      <section className="mt-10 rounded-2xl border border-gray-800 bg-white/[0.025] p-5">
        <h2 className="text-lg font-black text-white">まず守りたい3つの順番</h2>
        <ol className="mt-4 space-y-3 text-sm leading-7 text-[#c5cdd6]">
          <li><span className="font-black text-aha">1.</span> 問題文だけを読み、自分の言葉で条件を言い換える。</li>
          <li><span className="font-black text-aha">2.</span> すぐ答えを見ず、下の方法を一つだけ試して途中経過を残す。</li>
          <li><span className="font-black text-aha">3.</span> 答え合わせの後、解説と自分の考えの違いを一つ見つける。</li>
        </ol>
      </section>

      <div className="mt-10 space-y-10">
        {techniques.map((technique) => (
          <section key={technique.title}>
            <h2 className="text-xl font-black text-white">{technique.title}</h2>
            <p className="mt-3 text-[15px] leading-8 text-[#c5cdd6]">{technique.body}</p>
            <p className="mt-3 rounded-xl border border-gray-800 bg-panel px-4 py-3 text-sm leading-7 text-muted">
              <span className="font-bold text-white">検算のポイント：</span>{technique.checkpoint}
            </p>
            <Link
              href={technique.tryHref}
              className="mt-4 inline-flex min-h-11 items-center rounded-full border border-aha/50 bg-aha/10 px-5 text-sm font-black text-aha"
            >
              {technique.tryLabel} →
            </Link>
          </section>
        ))}
      </div>

      <section className="mt-12 border-t border-gray-800 pt-10">
        <h2 className="text-xl font-black text-white">解けないときは、失敗を記録する</h2>
        <p className="mt-3 text-[15px] leading-8 text-[#c5cdd6]">
          10分考えて進まなければ、「分かっている条件」「試した方法」「詰まった場所」を1行ずつ書きます。ヒントを開いたら、どの条件に注目すべきだったかを追記します。正解後は、解説を写すのではなく、自分の方法と違った一手だけを残すと次の問題に使えます。
        </p>
        <p className="mt-3 text-[15px] leading-8 text-[#c5cdd6]">
          Qraftでは、問題を解いた後に解法を共有できます。同じ答えでも考え方が違うことがあるため、自分の途中経過にも学習上の価値があります。
        </p>
      </section>

      <section className="mt-12 rounded-2xl border border-gray-800 bg-white/[0.025] p-6">
        <h2 className="text-lg font-black text-white">次に進む</h2>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <Link href="/#curated" className="inline-flex min-h-11 items-center justify-center rounded-full bg-aha px-5 text-sm font-black text-black">
            Qraft厳選問題を選ぶ
          </Link>
          <Link href="/guide/lab" className="inline-flex min-h-11 items-center rounded-full border border-aha/50 px-5 text-sm font-bold text-aha">
            数学の実験を試す
          </Link>
          <Link href="/blog" className="inline-flex min-h-11 items-center justify-center rounded-full border border-gray-700 px-5 text-sm font-bold">
            Qraftコラムを読む
          </Link>
        </div>
      </section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
      />
    </main>
  );
}
