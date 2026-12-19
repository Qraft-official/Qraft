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

const FAQS = [
  {
    q: "返信はどのくらいで来ますか？",
    a: "通常2〜3営業日以内にご返信します。内容によっては1週間程度いただく場合があります。",
  },
  {
    q: "アカウントなしでも連絡できますか？",
    a: "はい。ログインの有無にかかわらず、どなたでもご連絡いただけます。",
  },
  {
    q: "不適切な投稿を見つけたのですが？",
    a: "ログイン後は投稿メニューの「この投稿を報告」からも連絡できます。メールの場合は対象ページのURLと報告理由を明記してください。内容を確認のうえ対応します。",
  },
  {
    q: "自分の投稿を削除したいです。",
    a: "ログイン中は投稿メニューから自分で削除できます。メールで依頼する場合は削除対象のURLと理由をご連絡ください。本人確認をお願いする場合があります。",
  },
  {
    q: "個人情報の開示を請求できますか？",
    a: "はい。プライバシーポリシー第9条に従い、開示・訂正・削除・利用停止等を受け付けています。請求内容をご連絡ください。本人確認のうえ法令に従い対応します。",
  },
] as const;

export default function ContactPage() {
  return (
    <main className="min-w-0 max-w-full overflow-x-hidden px-4 py-8">
      <p className="text-sm font-bold tracking-wide text-aha">Qraft（クラフト）</p>
      <h1 className="mt-2 text-2xl font-black text-white">お問い合わせ</h1>
      <p className="mt-4 text-sm leading-relaxed text-[#c5cdd6]">
        サービスに関するご質問、不具合の報告、投稿の通報、著作権に関する連絡、個人情報の開示等のご請求は、下記のメールアドレスで受け付けています。
      </p>
      <section className="mt-6 rounded-2xl border border-gray-800 bg-white/[0.025] p-5">
        <h2 className="text-base font-black text-white">連絡先</h2>
        <p className="mt-3 text-sm font-bold text-white">Qraft開発部（森 太一）</p>
        <p className="mt-2">
          <a href={`mailto:${CONTACT_EMAIL}`} className="text-base font-bold text-sky-400 hover:underline">
            {CONTACT_EMAIL}
          </a>
        </p>
        <p className="mt-3 text-xs leading-relaxed text-muted">
          返信目安: 2〜3営業日（内容によっては1週間程度）。緊急対応や個別の返信期限を保証するものではありません。
        </p>
      </section>
      <section className="mt-6 rounded-2xl border border-gray-800 bg-white/[0.025] p-5">
        <h2 className="text-base font-black text-white">連絡時に書いていただきたいこと</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-[#c5cdd6]">
          <li>不具合：発生した画面、操作、端末・ブラウザ</li>
          <li>投稿の報告：対象ページのURLと報告理由</li>
          <li>著作権に関する連絡：対象URL、権利者との関係、問題となる箇所</li>
          <li>個人情報の請求：請求内容（本人確認をお願いする場合があります）</li>
        </ul>
      </section>
      <section className="mt-6">
        <h2 className="text-lg font-black">よくある質問</h2>
        <div className="mt-3 space-y-3">
          {FAQS.map((faq) => (
            <details
              key={faq.q}
              className="rounded-xl border border-gray-800 bg-white/[0.025] p-4 open:border-aha/40"
            >
              <summary className="cursor-pointer text-sm font-bold text-white">{faq.q}</summary>
              <p className="mt-2 text-sm leading-relaxed text-[#c5cdd6]">{faq.a}</p>
            </details>
          ))}
        </div>
      </section>
      <p className="mt-6 text-sm leading-relaxed text-muted">
        内容を確認のうえ、順次返信します。ログインの有無にかかわらずご連絡いただけます。
      </p>
    </main>
  );
}
