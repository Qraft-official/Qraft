import assert from "node:assert/strict";
import official from "../src/content/official-problems.json";
import answers from "../src/content/official-problem-answers.json";
import { gradeProblemAnswerRecord } from "../src/lib/problem-grading";

const keys = new Map(answers.map((answer) => [answer.id, answer]));
for (const problem of official) {
  const answer = keys.get(problem.id);
  assert.ok(answer);
  assert.equal(answer.answerUnit, problem.answerUnit, problem.id);
  const grade = (given: string) => gradeProblemAnswerRecord({
    mode: "aha", correct_answer: answer.correctAnswer, accepted_answers: answer.acceptedAnswers,
    answer_unit: answer.answerUnit, answer_type: "answer",
  }, given);
  assert.deepEqual(grade(answer.correctAnswer), { graded: true, correct: true }, problem.id);
  for (const variant of answer.acceptedAnswers) assert.equal(grade(variant).correct, true, problem.id);
  if (answer.answerUnit) assert.equal(grade(answer.correctAnswer + answer.answerUnit).correct, true, problem.id);
  assert.equal(grade("誤答").correct, false, problem.id);
}
console.log("official grading and answer format: " + official.length + " problems");
