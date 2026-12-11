import type { PublicProblemPreview } from "./public-catalog";

type RecommendationCandidate = Pick<PublicProblemPreview, "title" | "topic" | "body" | "photo" | "pages" | "isSprint">;

/** Keep unclear fragments out of the guest recommendations without changing publication status. */
export function isHomeRecommendationCandidate(problem: RecommendationCandidate) {
  if (problem.isSprint) return false;
  if (problem.photo || problem.pages?.length) return true;

  // The public catalog may prefix a topic label to the post body.
  const heading = problem.topic ? problem.topic + "\n\n" : "";
  const text = problem.body.startsWith(heading) ? problem.body.slice(heading.length) : problem.body;
  const body = text.normalize("NFKC").replace(/[$\s]/gu, "");
  if (!body) return false;

  const title = problem.title.normalize("NFKC").trim();
  const genericTitle = /^(?:問題|テスト|無題|test)?$/iu.test(title);
  const isolatedNumber = /^[+−-]?\d+(?:[.,/]\d+)?$/u.test(body);
  return !(genericTitle && isolatedNumber);
}
