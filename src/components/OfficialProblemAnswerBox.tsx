"use client";

import { SolverAnswerField } from "@/components/AnswerFields";
import { LatexText } from "@/lib/latex";
import { useState } from "react";

type Status = "idle" | "correct" | "incorrect";

export function OfficialProblemAnswerBox({
  problemId,
  answerUnit,
  hints,
}: {
  problemId: string;
  answerUnit?: string;
  hints?: string[];
}) {
  const [answer, setAnswer] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [explanation, setExplanation] = useState("");
  const [confirmReveal, setConfirmReveal] = useState(false);
  const [gaveUp, setGaveUp] = useState(false);

  const submit = async () => {
    const value = answer.trim();
    if (!value || busy) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/challenge/grade", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ problemId, answer: value }),
      });
      const result = (await response.json()) as {
        correct?: boolean;
        error?: string;
        explanation?: string | null;
      };
      if (!response.ok) {
        setError(result.error || "採点できませんでした");
        return;
      }
      setStatus(result.correct ? "correct" : "incorrect");
      setExplanation(result.correct && typeof result.explanation === "string" ? result.explanation : "");
    } catch {
      setError("通信に失敗しました。時間をおいて再度お試しください。");
    } finally {
      setBusy(false);
    }
  };

  const revealExplanation = async () => {
    if (busy || gaveUp) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/official-problems/explanation", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ problemId }),
      });
      const result = (await response.json()) as {
        error?: string;
        explanation?: string | null;
      };
      if (!response.ok || typeof result.explanation !== "string") {
        setError(result.error || "解説を取得できませんでした");
        return;
      }
      setExplanation(result.explanation);
      setGaveUp(true);
      setConfirmReveal(false);
      setStatus("idle");
    } catch {
      setError("通信に失敗しました。時間をおいて再度お試しください。");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-2xl border border-aha/30 bg-aha/5 px-4 py-4">
      <p className="text-xs font-bold text-aha">ログインなしで挑戦</p>
      <label htmlFor={`official-answer-${problemId}`} className="mt-2 block text-sm font-black text-white">
        答え
      </label>
      <SolverAnswerField
        id={`official-answer-${problemId}`}
        value={answer}
        unit={answerUnit}
        disabled={busy || gaveUp}
        onChange={(value) => {
          setAnswer(value);
          setStatus("idle");
          setError("");
          setExplanation("");
          setConfirmReveal(false);
        }}
        onSubmit={submit}
      />
      {status === "correct" ? (
        <p className="mt-3 rounded-xl bg-emerald-500/10 px-3 py-2 text-sm font-black text-emerald-300">
          正解！ 下の解説で考え方を確かめてみよう。
        </p>
      ) : null}
      {status === "incorrect" ? (
        <p className="mt-3 rounded-xl bg-orange-500/10 px-3 py-2 text-sm font-bold text-orange-200">
          もう一度考えてみよう。ヒントも使えます。
        </p>
      ) : null}
      {error ? <p className="mt-3 text-xs text-red-400">{error}</p> : null}
      <button
        type="button"
        disabled={busy || gaveUp || !answer.trim()}
        onClick={submit}
        className="mt-3 min-h-11 w-full rounded-full bg-aha text-sm font-black text-black disabled:opacity-40"
      >
        {busy ? "採点中…" : "答え合わせ"}
      </button>
      <p className="mt-2 text-xs leading-relaxed text-muted">
        回答は保存されません。解説を見ても正解実績やランキングには反映されません。
      </p>
      {hints?.length ? (
        <details className="mt-4 rounded-2xl border border-gray-800 bg-panel px-4 py-3">
          <summary className="min-h-11 cursor-pointer list-none text-sm font-black">ヒントを見る</summary>
          <div className="mt-3 space-y-2">
            {hints.map((hint, index) => (
              <div key={hint} className="rounded-xl border border-gray-800 px-3 py-2 text-sm leading-relaxed">
                <p className="text-[11px] font-bold text-muted">ヒント{index + 1}</p>
                <LatexText text={hint} />
              </div>
            ))}
          </div>
        </details>
      ) : null}
      {!explanation && !confirmReveal ? (
        <button
          type="button"
          disabled={busy}
          onClick={() => setConfirmReveal(true)}
          className="mt-4 min-h-11 w-full rounded-full border border-gray-700 px-4 text-sm font-bold text-white hover:bg-white/5 disabled:opacity-40"
        >
          解答を諦めて解説を見る
        </button>
      ) : null}
      {!explanation && confirmReveal ? (
        <div className="mt-4 rounded-2xl border border-orange-400/30 bg-orange-500/5 px-4 py-4">
          <p className="text-sm font-bold text-orange-100">
            解説を表示すると、この画面では回答を続けられません。正解実績やランキングには反映されません。
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => setConfirmReveal(false)}
              className="min-h-11 rounded-full border border-gray-700 text-sm font-bold text-white disabled:opacity-40"
            >
              考え直す
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={revealExplanation}
              className="min-h-11 rounded-full bg-orange-300 text-sm font-black text-black disabled:opacity-40"
            >
              {busy ? "取得中…" : "解説を見る"}
            </button>
          </div>
        </div>
      ) : null}
      {gaveUp ? (
        <p className="mt-4 rounded-xl bg-orange-500/10 px-3 py-2 text-sm font-bold text-orange-100" aria-live="polite">
          解説を表示しました。この閲覧は正解として記録されません。
        </p>
      ) : null}
      {explanation ? (
        <section className="mt-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/5 px-4 py-4" aria-live="polite">
          <h2 className="text-sm font-black text-white">解説・考え方</h2>
          <div className="mt-3 text-sm leading-relaxed text-[#e7e9ea]">
            <LatexText text={explanation} />
          </div>
        </section>
      ) : (
        <p className="mt-4 text-xs leading-relaxed text-muted">
          解説は正解後、または確認のうえ解答を諦めた場合に取得します。正解データや解説は、回答前のページには含めません。
        </p>
      )}
    </div>
  );
}
