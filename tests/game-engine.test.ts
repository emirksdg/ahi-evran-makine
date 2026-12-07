import { describe, expect, it } from "vitest";
import {
  ESTIMATE_ROUNDS,
  advanceTrivia,
  createMatch,
  expireEstimateRound,
  expireTriviaRound,
  getPublicMatch,
  submitEstimate,
  submitTriviaAnswer,
} from "../game-engine.js";

const players = [
  { id: "player-a", nickname: "MaviMarti" },
  { id: "player-b", nickname: "GeceKusu" },
];

describe("trivia", () => {
  it("uses eight curated questions with four valid choices in every category", () => {
    for (const category of ["history", "science", "film", "series"]) {
      const match = createMatch({
        id: `room-${category}`,
        mode: "trivia",
        category,
        players,
        random: () => 0,
      });

      expect(match.questions).toHaveLength(8);
      for (const question of match.questions) {
        expect(question.text.length).toBeGreaterThan(15);
        expect(question.options).toHaveLength(4);
        expect(new Set(question.options).size).toBe(4);
        expect(question.answerIndex).toBeGreaterThanOrEqual(0);
        expect(question.answerIndex).toBeLessThan(4);
      }
    }
  });

  it("hides answers until a valid answer is submitted", () => {
    const match = createMatch({
      id: "room-trivia",
      mode: "trivia",
      category: "science",
      players,
      random: () => 0,
    });
    const publicMatch = getPublicMatch(match);

    expect(publicMatch.question.options).toHaveLength(4);
    expect(publicMatch.question).not.toHaveProperty("answerIndex");
    expect(publicMatch.answeredPlayers).toEqual([]);
    expect(publicMatch).not.toHaveProperty("answers");
  });

  it("rewards faster correct answers with more points", () => {
    const match = createMatch({
      id: "room-speed",
      mode: "trivia",
      category: "science",
      players,
      random: () => 0,
    });
    const correctIndex = match.questions[0].answerIndex;
    const fast = submitTriviaAnswer(
      match,
      "player-a",
      correctIndex,
      19_000,
      20_000,
    );
    const slow = submitTriviaAnswer(
      createMatch({
        id: "room-slow",
        mode: "trivia",
        category: "science",
        players,
        random: () => 0,
      }),
      "player-a",
      correctIndex,
      0,
      20_000,
    );

    expect(fast.result.points).toBeGreaterThan(slow.result.points);
    expect(fast.result.points).toBe(195);
    expect(slow.result.points).toBe(100);
    expect(fast.match.scores["player-a"]).toBe(195);
    expect(fast.result.winnerId).toBe("player-a");
  });

  it("lets a wrong answer score zero and the opponent claim the same question", () => {
    let match = createMatch({
      id: "room-same-question",
      mode: "trivia",
      category: "science",
      players,
      random: () => 0,
    });
    const correctIndex = match.questions[0].answerIndex;
    const wrong = submitTriviaAnswer(
      match,
      "player-a",
      (correctIndex + 1) % 4,
      18_000,
      20_000,
    );

    expect(wrong.result.correct).toBe(false);
    expect(wrong.result.points).toBe(0);
    expect(wrong.match.phase).toBe("playing");
    expect(getPublicMatch(wrong.match).answeredPlayers).toEqual(["player-a"]);
    expect(() =>
      submitTriviaAnswer(wrong.match, "player-a", correctIndex, 18_000, 20_000),
    ).toThrow("Bu soruyu zaten cevapladin");

    const correct = submitTriviaAnswer(
      wrong.match,
      "player-b",
      correctIndex,
      12_000,
      20_000,
    );
    expect(correct.result.correct).toBe(true);
    expect(correct.result.points).toBe(160);
    expect(correct.result.winnerId).toBe("player-b");
    expect(correct.match.scores).toEqual({ "player-a": 0, "player-b": 160 });
    expect(correct.match.phase).toBe("revealing");
  });

  it("resolves two wrong answers with no points and opens the next shared question", () => {
    let match = createMatch({
      id: "room-both-wrong",
      mode: "trivia",
      category: "series",
      players,
      random: () => 0,
    });
    const correctIndex = match.questions[0].answerIndex;
    const first = submitTriviaAnswer(
      match,
      "player-a",
      (correctIndex + 1) % 4,
      19_000,
      20_000,
    );
    const second = submitTriviaAnswer(
      first.match,
      "player-b",
      (correctIndex + 2) % 4,
      18_000,
      20_000,
    );

    expect(second.result).toMatchObject({
      winnerId: null,
      correct: false,
      points: 0,
    });
    expect(second.match.scores).toEqual({ "player-a": 0, "player-b": 0 });
    match = advanceTrivia(second.match);
    expect(match.roundIndex).toBe(1);
    expect(match.answers).toEqual({});
    expect(match.phase).toBe("playing");
  });

  it("finishes after eight shared questions and awards the highest total score", () => {
    let match = createMatch({
      id: "room-trivia-finish",
      mode: "trivia",
      category: "science",
      players,
      random: () => 0,
    });

    for (let round = 0; round < 8; round += 1) {
      const correctIndex = match.questions[match.roundIndex].answerIndex;
      const winnerId = round % 2 === 0 ? "player-a" : "player-b";
      const otherId = winnerId === "player-a" ? "player-b" : "player-a";
      const wrong = submitTriviaAnswer(
        match,
        otherId,
        (correctIndex + 1) % 4,
        19_000,
        20_000,
      );
      const correct = submitTriviaAnswer(
        wrong.match,
        winnerId,
        correctIndex,
        round % 2 === 0 ? 20_000 : 10_000,
        20_000,
      );
      match = advanceTrivia(correct.match);
    }

    expect(match.status).toBe("finished");
    expect(match.correctAnswers).toEqual({ "player-a": 4, "player-b": 4 });
    expect(match.scores).toEqual({ "player-a": 800, "player-b": 600 });
    expect(match.winnerId).toBe("player-a");
  });

  it("awards no points if neither player answers before time runs out", () => {
    const match = createMatch({
      id: "room-timeout",
      mode: "trivia",
      category: "history",
      players,
      random: () => 0,
    });
    const timeout = expireTriviaRound(match);

    expect(timeout.result.timedOut).toBe(true);
    expect(timeout.result.points).toBe(0);
    expect(timeout.match.scores["player-a"]).toBe(0);
    expect(timeout.match.scores["player-b"]).toBe(0);
    expect(timeout.match.phase).toBe("revealing");
  });
});

describe("closest-guess", () => {
  it("uses five curated numeric questions per category and hides the answer", () => {
    for (const category of ["history", "science", "film", "series"]) {
      const match = createMatch({
        id: `room-estimate-${category}`,
        mode: "estimate",
        category,
        players,
        random: () => 0,
      });

      expect(match.questions).toHaveLength(ESTIMATE_ROUNDS);
      for (const question of match.questions) {
        expect(question.text.length).toBeGreaterThan(15);
        expect(Number.isInteger(question.correctAnswer)).toBe(true);
        expect(question.correctAnswer).toBeGreaterThanOrEqual(0);
        expect(question.unit).toBeTruthy();
      }
      expect(getPublicMatch(match).question).not.toHaveProperty("correctAnswer");
    }
  });

  it("awards an exact answer immediately", () => {
    const match = createMatch({
      id: "room-estimate-exact",
      mode: "estimate",
      category: "science",
      players,
      random: () => 0,
    });
    const exactAnswer = match.questions[0].correctAnswer;
    const submitted = submitEstimate(match, "player-a", exactAnswer);

    expect(submitted.result).toMatchObject({
      winnerId: "player-a",
      correct: true,
      points: 1,
      correctAnswer: exactAnswer,
    });
    expect(submitted.match.phase).toBe("revealing");
    expect(submitted.match.scores["player-a"]).toBe(1);
    expect(getPublicMatch(submitted.match)).not.toHaveProperty("answers");
    expect(() => submitEstimate(submitted.match, "player-b", exactAnswer)).toThrow(
      "Soru cevaplamaya kapandi",
    );
  });

  it("awards the closest estimate and leaves equal-distance rounds tied", () => {
    const match = createMatch({
      id: "room-estimate-nearest",
      mode: "estimate",
      category: "science",
      players,
      random: () => 0,
    });
    const correctAnswer = match.questions[0].correctAnswer;
    const first = submitEstimate(match, "player-a", correctAnswer - 20);
    expect(first.match.phase).toBe("playing");
    expect(getPublicMatch(first.match).answeredPlayers).toEqual(["player-a"]);
    expect(getPublicMatch(first.match)).not.toHaveProperty("answers");

    const nearest = submitEstimate(first.match, "player-b", correctAnswer + 5);
    expect(nearest.result).toMatchObject({
      winnerId: "player-b",
      correct: false,
      points: 1,
      correctAnswer,
    });
    expect(nearest.match.scores).toEqual({ "player-a": 0, "player-b": 1 });

    const tie = submitEstimate(
      submitEstimate(match, "player-a", correctAnswer - 10).match,
      "player-b",
      correctAnswer + 10,
    );
    expect(tie.result).toMatchObject({ winnerId: null, points: 0, tied: true });
    expect(tie.match.scores).toEqual({ "player-a": 0, "player-b": 0 });
  });

  it("validates guesses, handles timeouts, and finishes after five rounds", () => {
    let match = createMatch({
      id: "room-estimate-complete",
      mode: "estimate",
      category: "science",
      players,
      random: () => 0,
    });
    expect(() => submitEstimate(match, "player-a", -1)).toThrow(
      "Tahmin 0 ile 1000000000 arasinda tam sayi olmali",
    );
    expect(() => submitEstimate(match, "player-a", 1.5)).toThrow(
      "Tahmin 0 ile 1000000000 arasinda tam sayi olmali",
    );
    expect(() => submitEstimate(match, "outsider", 1)).toThrow(
      "Oyuncu bulunamadi",
    );

    const solo = submitEstimate(
      match,
      "player-a",
      match.questions[0].correctAnswer + 1,
    );
    expect(() => submitEstimate(solo.match, "player-a", 1)).toThrow(
      "Bu soruyu zaten cevapladin",
    );
    const timeout = expireEstimateRound(solo.match);
    expect(timeout.result).toMatchObject({
      winnerId: "player-a",
      timedOut: true,
      points: 1,
    });
    match = advanceTrivia(timeout.match);

    for (let round = 1; round < ESTIMATE_ROUNDS; round += 1) {
      const correctAnswer = match.questions[match.roundIndex].correctAnswer;
      const firstGuess = submitEstimate(match, "player-a", correctAnswer + 1);
      const secondGuess = submitEstimate(firstGuess.match, "player-b", correctAnswer + 20);
      expect(secondGuess.result.winnerId).toBe("player-a");
      match = advanceTrivia(secondGuess.match);
    }

    expect(match.status).toBe("finished");
    expect(match.roundIndex).toBe(ESTIMATE_ROUNDS - 1);
    expect(match.scores).toEqual({ "player-a": ESTIMATE_ROUNDS, "player-b": 0 });
    expect(match.winnerId).toBe("player-a");
  });
});
