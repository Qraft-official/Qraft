import { CANONICAL_ORIGIN, CONTACT_EMAIL } from "@/lib/constants";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "お問い合わせ",
  description: `Qraftへのお問い合わせは ${CONTACT_EMAIL} までご連絡ください。`,
  alternates: { canonical: `${CANONICAL_ORIGIN}/contact` },
  robots: { index: true, follow: true },
  openGraph: {
    title: "お問い合わせ | Qraft",
    description: `Qraftへのお問い合わせは ${CONTACT_EMAIL} までご連絡ください。`,
    siteName: "Qraft",
    type: "website",
    locale: "ja_JP",
    url: `${CANONICAL_ORIGIN}/contact`,
  },
};

export default function ContactPage() {
  return (
    <main className="min-w-0 max-w-full overflow-x-hidden px-4 py-8">
      <p className="text-sm font-bold tracking-wide text-aha">Qraft（クラフト）</p>
      <h1 className="mt-2 text-2xl font-black text-white">お問い合わせ</h1>
      <p className="mt-4 text-sm leading-relaxed text-[#c5cdd6]">
        サービスに関するご質問、不具合の報告、投稿の通報、著作権に関する連絡、個人情報の開示等のご請求は、下記のメールアドレスで受け付けています。
      </p>
      <section className="mt-6 rounded-2xl border border-gray-800 bg-white/[0.025] p-5">
        <h2 className="text-base font-black text-white">連絡時に書いていただきたいこと</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-[#c5cdd6]">
          <li>不具合：発生した画面、操作、端末・ブラウザ</li>
          <li>投稿の報告：対象ページのURLと報告理由</li>
          <li>著作権に関する連絡：対象URL、権利者との関係、問題となる箇所</li>
          <li>個人情報の請求：請求内容（本人確認をお願いする場合があります）</li>
        </ul>
      </section>
      <p className="mt-6 text-sm font-bold text-white">Qraft運営事務局</p>
      <p className="mt-2">
        <a href={`mailto:${CONTACT_EMAIL}`} className="text-base font-bold text-sky-400">
          {CONTACT_EMAIL}
        </a>
      </p>
      <p className="mt-6 text-sm leading-relaxed text-muted">
        内容を確認のうえ、順次返信します。ログインの有無にかかわらずご連絡いただけます。緊急対応や個別の返信期限を保証するものではありません。
      </p>
    </main>
  );
}
