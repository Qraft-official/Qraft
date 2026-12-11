import Link from "next/link";
import type { Metadata } from "next";
import { CANONICAL_ORIGIN } from "@/lib/constants";
import { Routes, Triangle, Probability } from "./simulators";

const title = "手を動かして学ぶ数学";
const description = "格子の最短経路、三角形の面積、コインの確率を条件を変えて確かめる公開教材です。";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${CANONICAL_ORIGIN}/guide/lab` },
  robots: { index: true, follow: true },
  openGraph: { title: title + " | Qraft", description, url: `${CANONICAL_ORIGIN}/guide/lab`, type: "website" },
};

export default function LabPage() {
  return (
    <main className="mx-auto w-full min-w-0 max-w-3xl space-y-8 px-4 py-8 sm:px-8">
      <Link href="/guide" className="text-aha underline">解き方ガイドへ戻る</Link>
      <div>
        <h1 className="text-3xl font-black">{title}</h1>
        <p className="mt-3 leading-7 text-muted">{description} 実験の結果は採点やランキングに反映されません。</p>
      </div>
      <section id="grid-routes" aria-labelledby="grid-routes-title" className="scroll-mt-8 space-y-4 rounded-2xl border border-gray-800 bg-panel p-4 sm:p-6">
        <h2 id="grid-routes-title" className="text-xl font-bold">格子の最短経路</h2>
        <p>左上から右か下へ進みます。各マスに着く経路数は、上と左の2マスに着く経路数の和です。通れないマスは0通りです。</p>
        <Routes />
        <p>2行3列なら、下への1歩を3歩のどこに置くかで3通り。1マスを通行止めにすると何通り減るか予想しましょう。</p>
        <Link className="text-aha underline" href="/p/grid-path-avoid-center">中央を通らない最短経路に挑戦</Link>
      </section>
      <section id="triangle-area" aria-labelledby="triangle-area-title" className="scroll-mt-8 space-y-4 rounded-2xl border border-gray-800 bg-panel p-4 sm:p-6">
        <h2 id="triangle-area-title" className="text-xl font-bold">頂点を動かして三角形の面積を比べる</h2>
        <p>底辺を8に固定します。高さは頂点から底辺を含む直線までの垂直距離です。頂点を横に動かしても高さは変わりません。</p>
        <Triangle />
        <p>高さ3では面積は8×3÷2＝12です。高さを2倍にしたら面積はどう変わるでしょうか。頂点が底辺の外にある場合も試しましょう。</p>
        <Link className="text-aha underline" href="/p/fixed-base-moving-point-area">底辺を共有する三角形の公式問題に挑戦</Link>
      </section>
      <section id="coin-probability" aria-labelledby="coin-probability-title" className="scroll-mt-8 space-y-4 rounded-2xl border border-gray-800 bg-panel p-4 sm:p-6">
        <h2 id="coin-probability-title" className="text-xl font-bold">コイン2枚の実験</h2>
        <p>公平なコイン2枚では表表・表裏・裏表・裏裏の4通りが等確率です。表が1枚になる理論値は2/4です。</p>
        <Probability />
        <p>10回ずつ実験した結果を比べてから、100回ずつ増やして割合を観察しましょう。表が少なくとも1枚の確率を、裏裏の余事象から求めてみましょう。</p>
        <Link className="text-aha underline" href="/p/coin-stop-at-head">コインを投げる回数の公式問題に挑戦</Link>
      </section>
    </main>
  );
}
