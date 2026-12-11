import { CANONICAL_ORIGIN, CONTACT_EMAIL } from "@/lib/constants";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "投稿・コンテンツ方針",
  description: "Qraftの公式問題、ユーザー投稿、検索掲載、広告掲載、通報対応に関する方針です。",
  alternates: { canonical: `${CANONICAL_ORIGIN}/content-policy` },
  robots: { index: true, follow: true },
  openGraph: {
    title: "投稿・コンテンツ方針 | Qraft",
    description: "Qraftの公式問題、ユーザー投稿、検索掲載、広告掲載、通報対応に関する方針です。",
    siteName: "Qraft",
    type: "website",
    locale: "ja_JP",
    url: `${CANONICAL_ORIGIN}/content-policy`,
  },
};

export default function ContentPolicyPage() {
  return (
    <main className="min-w-0 max-w-full overflow-x-hidden px-4 py-8">
      <p className="text-sm font-bold tracking-wide text-aha">Qraft（クラフト）</p>
      <h1 className="mt-2 text-2xl font-black text-white">投稿・コンテンツ方針</h1>
      <p className="mt-4 text-sm leading-relaxed text-[#c5cdd6]">
        Qraftは、公式問題とユーザー投稿の両方を扱う問題SNSです。SNS内で読めることと、検索エンジンへの掲載や広告掲載の対象になることは分けて判断します。
      </p>

      <section className="mt-8">
        <h2 className="text-lg font-black">公式問題</h2>
        <p className="mt-3 text-sm leading-relaxed text-[#c5cdd6]">
          Qraft公式厳選問題は、問題文、正解判定、ヒント、解説を確認したうえで公開します。正解は解答前の公開HTMLや構造化データには含めません。
        </p>
      </section>

      <section className="mt-8">
        <h2 className="text-lg font-black">ユーザー投稿</h2>
        <p className="mt-3 text-sm leading-relaxed text-[#c5cdd6]">
          ユーザー投稿は投稿者の表現を尊重し、公開URLやSNS内の閲覧・回答・共有機能を維持します。一方、内容が未確認の投稿は自動的に検索掲載や広告掲載の対象にはしません。
        </p>
        <p className="mt-3 text-sm leading-relaxed text-[#c5cdd6]">
          検索掲載を検討する際は、問題として成立しているか、単独のページとして理解できるか、解説や学習上の価値があるか、権利・安全上の懸念がないかを確認します。短い問題や画像問題であることだけを理由に除外しません。
        </p>
        <p className="mt-3 text-sm leading-relaxed text-[#c5cdd6]">
          トップのおすすめでは、本文や画像から問題を把握できる投稿を表示します。「問題」などの汎用タイトルに数値一つだけの投稿や、本文・画像のない投稿はおすすめから外れます。公開済みの投稿はDiscoverや個別URLから閲覧できます。
        </p>
        <p className="mt-3 text-sm leading-relaxed text-[#c5cdd6]">
          新規投稿は検索掲載・広告掲載の対象外から始まります。検索掲載の対象にした投稿も、内容が大きく編集された場合や、権利・安全上の懸念が生じた場合は再確認し、検索掲載を外すことがあります。
        </p>
      </section>

      <section className="mt-8">
        <h2 className="text-lg font-black">検索掲載と広告掲載</h2>
        <p className="mt-3 text-sm leading-relaxed text-[#c5cdd6]">
          検索掲載と広告掲載は別の基準で判断します。検索エンジンに掲載できる品質の投稿であっても、広告ポリシー上の確認が完了していないユーザー投稿には広告を表示しません。現在、ユーザー投稿の問題詳細は広告対象外です。
        </p>
      </section>

      <section className="mt-8">
        <h2 className="text-lg font-black">禁止事項と権利</h2>
        <p className="mt-3 text-sm leading-relaxed text-[#c5cdd6]">
          法令・公序良俗への違反、権利侵害、誹謗中傷、不適切な表現、なりすまし、無断の宣伝などは利用規約で禁止しています。投稿コンテンツの著作権は、投稿者その他の権利者に留保されます。
        </p>
        <Link href="/terms" className="mt-3 inline-flex min-h-11 items-center text-sm font-bold text-sky-400">
          利用規約を確認する
        </Link>
      </section>

      <section className="mt-8 rounded-2xl border border-gray-800 bg-white/[0.025] p-5">
        <h2 className="text-lg font-black">通報・訂正・著作権に関する連絡</h2>
        <p className="mt-3 text-sm leading-relaxed text-[#c5cdd6]">
          ログイン後は投稿メニューの「この投稿を報告」から連絡できます。未ログインの場合や、著作権・訂正に関する連絡はお問い合わせ窓口をご利用ください。内容を確認し、必要に応じて投稿の削除や利用制限などを検討します。
        </p>
        <a href={`mailto:${CONTACT_EMAIL}`} className="mt-3 inline-flex min-h-11 items-center text-sm font-bold text-sky-400">
          {CONTACT_EMAIL}
        </a>
      </section>
    </main>
  );
}
