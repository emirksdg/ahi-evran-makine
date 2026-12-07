import { io as createSocketClient } from "socket.io-client";
import { afterEach, describe, expect, it } from "vitest";
import { createMatch } from "../game-engine.js";
import { createGameServer } from "../server.js";

const servers: ReturnType<typeof createGameServer>[] = [];
const clients: ReturnType<typeof createSocketClient>[] = [];

afterEach(async () => {
  for (const client of clients.splice(0)) client.disconnect();
  for (const server of servers.splice(0)) await server.close();
});

function waitForEvent<T = unknown>(
  socket: ReturnType<typeof createSocketClient>,
  event: string,
): Promise<T> {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(
      () => reject(new Error(`Timed out waiting for ${event}`)),
      3_000,
    );
    socket.once(event, (data: T) => {
      clearTimeout(timeout);
      resolve(data);
    });
  });
}

async function startTestServer(
  options: {
    answerTimeoutMs?: number;
    matchFoundDelayMs?: number;
    random?: () => number;
    maxConnectionsPerIp?: number;
    maxQueueSize?: number;
    chatLimit?: number;
    chatWindowMs?: number;
    trustedProxyAddresses?: string;
  } = {},
) {
  const instance = createGameServer({
    answerTimeoutMs: options.answerTimeoutMs ?? 1_000,
    revealDelayMs: 20,
    matchFoundDelayMs: options.matchFoundDelayMs ?? 40,
    trustedProxyAddresses: "",
    ...options,
  });
  servers.push(instance);
  await new Promise<void>((resolve, reject) => {
    instance.server.once("error", reject);
    instance.server.listen(0, resolve);
  });

  const address = instance.server.address();
  if (!address || typeof address === "string") {
    throw new Error("Test server did not bind a TCP port");
  }
  const url = `http://127.0.0.1:${address.port}`;

  async function connectGuest() {
    const socket = createSocketClient(url, {
      autoConnect: false,
      reconnection: false,
      transports: ["websocket"],
    });
    clients.push(socket);
    const ready = waitForEvent<{ nickname: string }>(socket, "guest:ready");
    socket.connect();
    const guest = await ready;
    return { socket, guest };
  }

  return { connectGuest, url };
}

describe("guest matchmaking and private chat", () => {
  it("exposes a health check for the public game service", async () => {
    const { url } = await startTestServer();
    const response = await fetch(`${url}/health`);

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ status: "ok" });
  });

  it("resolves a trivia timeout for both players without awarding points", async () => {
    const { connectGuest } = await startTestServer({ answerTimeoutMs: 50 });
    const [first, second] = await Promise.all([connectGuest(), connectGuest()]);
    const firstFound = waitForEvent(first.socket, "match:found");
    const secondFound = waitForEvent(second.socket, "match:found");
    const firstReveal = waitForEvent<{
      timedOut: boolean;
      points: number;
      playerId: string | null;
    }>(first.socket, "trivia:reveal");
    const secondReveal = waitForEvent(second.socket, "trivia:reveal");
    const firstState = waitForEvent<{
      match: { scores: Record<string, number>; phase: string };
    }>(first.socket, "game:state");
    const secondState = waitForEvent(second.socket, "game:state");

    first.socket.emit("guest:start", {
      mode: "trivia",
      category: "history",
    });
    second.socket.emit("guest:start", {
      mode: "trivia",
      category: "history",
    });
    await Promise.all([firstFound, secondFound]);
    const [answerA, answerB, stateA, stateB] = await Promise.all([
      firstReveal,
      secondReveal,
      firstState,
      secondState,
    ]);

    expect(answerA).toMatchObject({ timedOut: true, points: 0 });
    expect(answerB).toEqual(answerA);
    expect(stateA.match.phase).toBe("revealing");
    expect(stateA.match.scores).toEqual(stateB.match.scores);
    expect(Object.values(stateA.match.scores)).toEqual([0, 0]);
  });

  it("shows both guests the same question and awards it to the first correct answer", async () => {
    const { connectGuest } = await startTestServer({
      answerTimeoutMs: 1_000,
      matchFoundDelayMs: 50,
      random: () => 0,
    });
    const [first, second] = await Promise.all([connectGuest(), connectGuest()]);
    const waiting = waitForEvent(first.socket, "queue:waiting");
    first.socket.emit("guest:start", {
      mode: "trivia",
      category: "history",
    });
    await waiting;

    const firstFound = waitForEvent<{
      match: { question: { text: string; options: string[]; answerIndex?: number } };
      you: { id: string };
      opponent: { nickname: string };
    }>(first.socket, "match:found");
    const secondFound = waitForEvent<{
      match: { question: { text: string; options: string[]; answerIndex?: number } };
      you: { id: string };
      opponent: { nickname: string };
    }>(second.socket, "match:found");
    const firstMatchStarted = waitForEvent<{
      deadlineAt: number;
      roundDurationMs: number;
    }>(first.socket, "match:started");
    const secondMatchStarted = waitForEvent(second.socket, "match:started");
    const wrongFeedback = waitForEvent<{ correct: boolean; points: number }>(
      first.socket,
      "trivia:feedback",
    );
    const stateAfterWrong = waitForEvent<{
      roundDurationMs: number;
      match: {
        phase: string;
        scores: Record<string, number>;
        answeredPlayers: string[];
      };
    }>(first.socket, "game:state");
    const stateAfterWrongForOpponent = waitForEvent<{
      match: { phase: string; scores: Record<string, number> };
    }>(second.socket, "game:state");
    const firstReveal = waitForEvent<{
      winnerId: string;
      points: number;
      correct: boolean;
    }>(first.socket, "trivia:reveal");
    const secondReveal = waitForEvent(second.socket, "trivia:reveal");
    second.socket.emit("guest:start", {
      mode: "trivia",
      category: "history",
    });

    const [matchA, matchB] = await Promise.all([firstFound, secondFound]);
    const [started] = await Promise.all([firstMatchStarted, secondMatchStarted]);
    expect(started.roundDurationMs).toBe(1_000);
    expect(matchA.you.id).toBe(first.socket.id);
    expect(matchB.you.id).toBe(second.socket.id);
    expect(matchA.opponent.nickname).toBe(second.guest.nickname);
    expect(matchB.opponent.nickname).toBe(first.guest.nickname);
    expect(matchA.match.question).toEqual(matchB.match.question);
    expect(matchA.match.question).not.toHaveProperty("answerIndex");

    const expectedMatch = createMatch({
      id: "expected",
      mode: "trivia",
      category: "history",
      players: [
        { id: first.socket.id, nickname: first.guest.nickname },
        { id: second.socket.id, nickname: second.guest.nickname },
      ],
      random: () => 0,
    });
    const correctIndex = expectedMatch.questions[0].answerIndex;
    first.socket.emit("trivia:answer", (correctIndex + 1) % 4);
    const [feedback, pendingState, opponentPendingState] = await Promise.all([
      wrongFeedback,
      stateAfterWrong,
      stateAfterWrongForOpponent,
    ]);
    expect(pendingState.roundDurationMs).toBe(1_000);
    expect(feedback).toMatchObject({
      correct: false,
      points: 0,
      selectedIndex: (correctIndex + 1) % 4,
    });
    expect(pendingState.match.phase).toBe("playing");
    expect(pendingState.match.scores[first.socket.id]).toBe(0);
    expect(pendingState.match.answeredPlayers).toContain(first.socket.id);
    expect(opponentPendingState.match.phase).toBe("playing");

    const firstState = waitForEvent<{
      match: { scores: Record<string, number> };
    }>(first.socket, "game:state");
    const secondState = waitForEvent<{
      match: { scores: Record<string, number> };
    }>(second.socket, "game:state");
    second.socket.emit("trivia:answer", correctIndex);
    const [resultA, resultB, finalA, finalB] = await Promise.all([
      firstReveal,
      secondReveal,
      firstState,
      secondState,
    ]);
    expect(resultA).toMatchObject({
      correct: true,
      winnerId: second.socket.id,
      points: expect.any(Number),
    });
    expect(resultB).toEqual(resultA);
    expect(finalA.match.scores).toEqual(finalB.match.scores);
    expect(finalA.match.scores[second.socket.id]).toBeGreaterThan(0);
    expect(finalA.match.scores[first.socket.id]).toBe(0);
  });

  it("pairs closest-guess players on the same hidden answer and awards the nearer estimate", async () => {
    const { connectGuest } = await startTestServer({
      answerTimeoutMs: 1_000,
      matchFoundDelayMs: 50,
      random: () => 0,
    });
    const [first, second] = await Promise.all([connectGuest(), connectGuest()]);
    const waiting = waitForEvent(first.socket, "queue:waiting");
    first.socket.emit("guest:start", { mode: "estimate", category: "science" });
    await waiting;

    const firstFound = waitForEvent<{
      match: { question: { text: string; unit: string; correctAnswer?: number } };
    }>(first.socket, "match:found");
    const secondFound = waitForEvent<{
      match: { question: { text: string; unit: string; correctAnswer?: number } };
    }>(second.socket, "match:found");
    const firstStarted = waitForEvent<{ roundDurationMs: number }>(
      first.socket,
      "match:started",
    );
    const secondStarted = waitForEvent(second.socket, "match:started");
    second.socket.emit("guest:start", { mode: "estimate", category: "science" });
    const [foundA, foundB, started] = await Promise.all([
      firstFound,
      secondFound,
      firstStarted,
      secondStarted,
    ]);

    expect(foundA.match.question).toEqual(foundB.match.question);
    expect(foundA.match.question).not.toHaveProperty("correctAnswer");
    expect(started.roundDurationMs).toBe(1_000);

    const pendingA = waitForEvent<{
      match: { answeredPlayers: string[]; phase: string };
    }>(first.socket, "game:state");
    const pendingB = waitForEvent(second.socket, "game:state");
    first.socket.emit("estimate:answer", 384_300);
    const [firstPending] = await Promise.all([pendingA, pendingB]);
    expect(firstPending.match.phase).toBe("playing");
    expect(firstPending.match.answeredPlayers).toContain(first.socket.id);

    const revealA = waitForEvent<{
      winnerId: string;
      points: number;
      correctAnswer: number;
      guesses: Record<string, number>;
    }>(first.socket, "estimate:reveal");
    const revealB = waitForEvent(second.socket, "estimate:reveal");
    const stateA = waitForEvent<{ match: { scores: Record<string, number> } }>(
      first.socket,
      "game:state",
    );
    const stateB = waitForEvent(second.socket, "game:state");
    second.socket.emit("estimate:answer", 384_600);
    const [resultA, resultB, finalA, finalB] = await Promise.all([
      revealA,
      revealB,
      stateA,
      stateB,
    ]);

    expect(resultA).toMatchObject({
      winnerId: first.socket.id,
      points: 1,
      correctAnswer: 384_400,
      guesses: { [first.socket.id]: 384_300, [second.socket.id]: 384_600 },
    });
    expect(resultB).toEqual(resultA);
    expect(finalA.match.scores).toEqual(finalB.match.scores);
    expect(finalA.match.scores[first.socket.id]).toBe(1);
    expect(finalA.match.scores[second.socket.id]).toBe(0);
  });

  it("pairs compatible estimate guests, syncs answer state, and relays chat only in-room", async () => {
    const { connectGuest } = await startTestServer();
    const [first, second, outsider] = await Promise.all([
      connectGuest(),
      connectGuest(),
      connectGuest(),
    ]);

    expect(first.guest.nickname).toBeTruthy();
    expect(second.guest.nickname).toBeTruthy();

    const waiting = waitForEvent(first.socket, "queue:waiting");
    first.socket.emit("guest:start", {
      mode: "estimate",
      category: "science",
    });
    await waiting;

    const firstFound = waitForEvent<{
      match: { id: string; question: { text: string }; answeredPlayers: string[] };
      you: { id: string };
    }>(first.socket, "match:found");
    const secondFound = waitForEvent<{
      match: { id: string; question: { text: string }; answeredPlayers: string[] };
      you: { id: string };
    }>(second.socket, "match:found");
    const firstStarted = waitForEvent(first.socket, "match:started");
    const secondStarted = waitForEvent(second.socket, "match:started");
    second.socket.emit("guest:start", {
      mode: "estimate",
      category: "science",
    });
    const [firstMatch, secondMatch] = await Promise.all([firstFound, secondFound]);
    await Promise.all([firstStarted, secondStarted]);

    expect(firstMatch.match.id).toBe(secondMatch.match.id);
    expect(firstMatch.match.players).toHaveLength(2);
    expect(firstMatch.you.id).not.toBe(secondMatch.you.id);
    expect(firstMatch.match.question).toEqual(secondMatch.match.question);

    let cancelledMatchedRoom = false;
    first.socket.once("queue:cancelled", () => {
      cancelledMatchedRoom = true;
    });
    first.socket.emit("guest:cancel");
    await new Promise((resolve) => setTimeout(resolve, 25));
    expect(cancelledMatchedRoom).toBe(false);

    const firstState = waitForEvent<{
      match: { answeredPlayers: string[]; phase: string };
    }>(
      first.socket,
      "game:state",
    );
    const secondState = waitForEvent(second.socket, "game:state");
    first.socket.emit("estimate:answer", 100);
    const [stateA, stateB] = await Promise.all([firstState, secondState]);
    expect(stateA.match.phase).toBe("playing");
    expect(stateA.match.answeredPlayers).toContain(first.socket.id);
    expect(stateB.match.answeredPlayers).toContain(first.socket.id);

    const chatText = "  Damn, güzel hamle! <b>rakibin yazdığı metin</b>  ";
    const receivedByFirst = waitForEvent<{ body: string }>(
      first.socket,
      "chat:message",
    );
    const receivedBySecond = waitForEvent<{ body: string }>(
      second.socket,
      "chat:message",
    );
    first.socket.emit("chat:message", chatText);
    const [messageA, messageB] = await Promise.all([
      receivedByFirst,
      receivedBySecond,
    ]);
    expect(messageA.body).toBe(chatText);
    expect(messageB.body).toBe(chatText);

    const outsiderError = waitForEvent<{ message: string }>(
      outsider.socket,
      "app:error",
    );
    outsider.socket.emit("chat:message", "oda dışından mesaj");
    expect((await outsiderError).message).toContain("eslesmelisin");
  });

  it("keeps the room chat open after the game and starts a rematch only by mutual choice", async () => {
    const { connectGuest } = await startTestServer({ answerTimeoutMs: 50 });
    const [first, second] = await Promise.all([connectGuest(), connectGuest()]);
    const firstWaiting = waitForEvent(first.socket, "queue:waiting");
    first.socket.emit("guest:start", { mode: "trivia", category: "science" });
    await firstWaiting;
    type TestMatch = { id: string; status: string; mode: string };
    const firstFound = waitForEvent<{ match: TestMatch }>(first.socket, "match:found");
    const secondFound = waitForEvent(second.socket, "match:found");
    const firstStarted = waitForEvent(first.socket, "match:started");
    const secondStarted = waitForEvent(second.socket, "match:started");
    second.socket.emit("guest:start", { mode: "trivia", category: "science" });
    const state = (await firstFound).match;
    await secondFound;
    await Promise.all([firstStarted, secondStarted]);
    expect(state.status).toBe("playing");
    expect(state.mode).toBe("trivia");

    for (let round = 0; round < 8; round += 1) {
      const firstReveal = waitForEvent(first.socket, "trivia:reveal");
      const secondReveal = waitForEvent(second.socket, "trivia:reveal");
      const firstState = round === 7
        ? waitForEvent<{ match: { status: string } }>(first.socket, "game:state")
        : null;
      await Promise.all([firstReveal, secondReveal]);
      if (firstState) await firstState;
      if (round < 7) {
        await new Promise((resolve) => setTimeout(resolve, 30));
      }
    }
    await new Promise((resolve) => setTimeout(resolve, 40));

    const postGameMessage = waitForEvent<{ body: string }>(
      second.socket,
      "chat:message",
    );
    first.socket.emit("chat:message", "Oyun sonrası da buradayım.");
    expect((await postGameMessage).body).toBe("Oyun sonrası da buradayım.");

    const firstRematchStarted = waitForEvent(first.socket, "rematch:started");
    const secondRematchStarted = waitForEvent(second.socket, "rematch:started");
    const firstFreshState = waitForEvent<{ match: TestMatch }>(
      first.socket,
      "game:state",
    );
    const secondFreshState = waitForEvent<{ match: TestMatch }>(
      second.socket,
      "game:state",
    );
    first.socket.emit("game:rematch");
    await waitForEvent(first.socket, "rematch:status");
    second.socket.emit("game:rematch");

    await Promise.all([firstRematchStarted, secondRematchStarted]);
    const [freshA, freshB] = await Promise.all([
      firstFreshState,
      secondFreshState,
    ]);
    expect(freshA.match.status).toBe("playing");
    expect(freshA.match.mode).toBe("trivia");
    expect(freshB.match.mode).toBe("trivia");
  });

  it("removes a cancelled guest from the queue", async () => {
    const { connectGuest } = await startTestServer();
    const [cancelledGuest, nextGuest] = await Promise.all([
      connectGuest(),
      connectGuest(),
    ]);

    const waiting = waitForEvent(cancelledGuest.socket, "queue:waiting");
    cancelledGuest.socket.emit("guest:start", { mode: "trivia", category: "science" });
    await waiting;

    const cancelled = waitForEvent(cancelledGuest.socket, "queue:cancelled");
    cancelledGuest.socket.emit("guest:cancel");
    await cancelled;

    const nextWaiting = waitForEvent(nextGuest.socket, "queue:waiting");
    nextGuest.socket.emit("guest:start", { mode: "trivia", category: "science" });
    await nextWaiting;
  });

  it("bounds the waiting queue", async () => {
    const { connectGuest } = await startTestServer({
      maxQueueSize: 1,
    });
    const [first, second] = await Promise.all([connectGuest(), connectGuest()]);

    const firstWaiting = waitForEvent(first.socket, "queue:waiting");
    first.socket.emit("guest:start", { mode: "trivia", category: "science" });
    await firstWaiting;

    const queueError = waitForEvent<{ message: string }>(
      second.socket,
      "app:error",
    );
    const unavailable = waitForEvent(second.socket, "queue:unavailable");
    second.socket.emit("guest:start", {
      mode: "trivia",
      category: "film",
    });
    expect((await queueError).message).toContain("kuyruğu");
    await unavailable;
  });

  it("rate-limits chat without filtering message content", async () => {
    const { connectGuest } = await startTestServer({
      chatLimit: 1,
      chatWindowMs: 10_000,
    });
    const [first, second] = await Promise.all([connectGuest(), connectGuest()]);
    const waiting = waitForEvent(first.socket, "queue:waiting");
    first.socket.emit("guest:start", { mode: "trivia", category: "science" });
    await waiting;

    const found = waitForEvent(first.socket, "match:found");
    const secondFound = waitForEvent(second.socket, "match:found");
    const firstStarted = waitForEvent(first.socket, "match:started");
    const secondStarted = waitForEvent(second.socket, "match:started");
    second.socket.emit("guest:start", { mode: "trivia", category: "science" });
    await Promise.all([found, secondFound]);
    await Promise.all([firstStarted, secondStarted]);

    const delivered = waitForEvent<{ body: string }>(
      second.socket,
      "chat:message",
    );
    first.socket.emit("chat:message", "  rude words stay visible  ");
    expect((await delivered).body).toBe("  rude words stay visible  ");

    const limited = waitForEvent<{ message: string }>(
      first.socket,
      "app:error",
    );
    first.socket.emit("chat:message", "second message");
    expect((await limited).message).toContain("Cok hizli");
  });

  it("rejects excess concurrent connections from one address", async () => {
    const { connectGuest, url } = await startTestServer({
      maxConnectionsPerIp: 1,
    });
    await connectGuest();

    const blockedSocket = createSocketClient(url, {
      autoConnect: false,
      reconnection: false,
      transports: ["websocket"],
    });
    clients.push(blockedSocket);
    const connectionError = waitForEvent<{ message: string }>(
      blockedSocket,
      "connect_error",
    );
    blockedSocket.connect();
    expect((await connectionError).message).toContain("Sunucu su an dolu");
  });

  it("preserves event limits across reconnects and ignores untrusted forwarded IPs", async () => {
    const { connectGuest, url } = await startTestServer({
      maxConnectionsPerIp: 1,
    });
    const first = await connectGuest();

    for (let attempt = 0; attempt < 6; attempt += 1) {
      const waiting = waitForEvent(first.socket, "queue:waiting");
      first.socket.emit("guest:start", { mode: "trivia", category: "science" });
      await waiting;
    }

    const eventLimit = waitForEvent<{ message: string }>(
      first.socket,
      "app:error",
    );
    first.socket.emit("guest:start", { mode: "trivia", category: "science" });
    expect((await eventLimit).message).toContain("Cok hizli");

    const disconnected = waitForEvent(first.socket, "disconnect");
    first.socket.disconnect();
    await disconnected;
    await new Promise((resolve) => setTimeout(resolve, 25));

    const reconnected = await connectGuest();
    const reconnectLimit = waitForEvent<{ message: string }>(
      reconnected.socket,
      "app:error",
    );
    reconnected.socket.emit("guest:start", { mode: "trivia", category: "science" });
    expect((await reconnectLimit).message).toContain("Cok hizli");

    const spoofedSocket = createSocketClient(url, {
      autoConnect: false,
      reconnection: false,
      transports: ["websocket"],
      extraHeaders: { "x-forwarded-for": "203.0.113.8" },
    });
    clients.push(spoofedSocket);
    const spoofRejected = waitForEvent<{ message: string }>(
      spoofedSocket,
      "connect_error",
    );
    spoofedSocket.connect();
    expect((await spoofRejected).message).toContain("Sunucu su an dolu");
  });

  it("does not match guests who chose different trivia categories", async () => {
    const { connectGuest } = await startTestServer();
    const [historyPlayer, filmPlayer] = await Promise.all([
      connectGuest(),
      connectGuest(),
    ]);
    const historyWaiting = waitForEvent(historyPlayer.socket, "queue:waiting");
    historyPlayer.socket.emit("guest:start", {
      mode: "trivia",
      category: "history",
    });
    await historyWaiting;

    const filmWaiting = waitForEvent(filmPlayer.socket, "queue:waiting");
    filmPlayer.socket.emit("guest:start", {
      mode: "trivia",
      category: "film",
    });
    await filmWaiting;

    expect(historyPlayer.socket.connected).toBe(true);
    expect(filmPlayer.socket.connected).toBe(true);
  });
});
