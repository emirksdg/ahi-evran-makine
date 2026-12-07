import { randomInt, randomUUID } from "node:crypto";
import { createServer as createHttpServer } from "node:http";
import { isIP } from "node:net";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import express from "express";
import { Server } from "socket.io";
import {
  advanceTrivia,
  CATEGORIES,
  createMatch,
  expireEstimateRound,
  expireTriviaRound,
  getPublicMatch,
  submitEstimate,
  submitTriviaAnswer,
} from "./game-engine.js";

const ROOT = dirname(fileURLToPath(import.meta.url));
const NICKNAME_STARTS = [
  "Mavi",
  "Gece",
  "Neon",
  "Sessiz",
  "Merakli",
  "Ucan",
  "Tatli",
  "Minik",
  "Coskulu",
  "Parlak",
];
const NICKNAME_ENDS = [
  "Marti",
  "Kedi",
  "Gezgin",
  "Yildiz",
  "Tilki",
  "Bulut",
  "KutupYildizi",
  "Panda",
  "Gezegen",
  "Kahraman",
];

function createNickname(sessions) {
  const activeNames = new Set(
    [...sessions.values()].map((session) => session.nickname),
  );
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const nickname = `${NICKNAME_STARTS[randomInt(NICKNAME_STARTS.length)]}${NICKNAME_ENDS[randomInt(NICKNAME_ENDS.length)]}${randomInt(10, 100)}`;
    if (!activeNames.has(nickname)) return nickname;
  }
  return `Misafir${randomUUID().replaceAll("-", "").slice(0, 8)}`;
}

function normalizeSelection(selection) {
  const mode = selection?.mode;
  const category = selection?.category;

  if (!["trivia", "estimate"].includes(mode)) {
    throw new Error("Gecerli bir oyun modu sec");
  }
  if (["trivia", "estimate"].includes(mode) && !CATEGORIES.includes(category)) {
    throw new Error("Gecerli bir bilgi kategorisi sec");
  }

  return {
    mode,
    category: ["trivia", "estimate"].includes(mode) ? category : "history",
  };
}

function normalizeIp(value) {
  if (typeof value !== "string") return null;
  const address = value.trim().replace(/^::ffff:/i, "");
  return isIP(address) ? address : null;
}

export function createGameServer({
  answerTimeoutMs = 20_000,
  revealDelayMs = 2_000,
  matchFoundDelayMs = 900,
  random = Math.random,
  chatLimit = 7,
  chatWindowMs = 5_000,
  maxConnections = 1_000,
  maxConnectionsPerIp = 20,
  maxQueueSize = 500,
  trustedProxyAddresses = process.env.TRUSTED_PROXY_IPS ?? "",
} = {}) {
  const app = express();
  app.disable("x-powered-by");
  app.get("/health", (_request, response) => {
    response.json({ status: "ok" });
  });
  app.use(express.static(join(ROOT, "public"), { extensions: ["html"] }));

  const server = createHttpServer(app);
  const io = new Server(server, { maxHttpBufferSize: 64 * 1024 });
  const queues = new Map();
  const sessions = new Map();
  const rooms = new Map();
  const connectionsByIp = new Map();
  const eventTimesByIp = new Map();
  // Trust forwarded addresses only from an exact, trusted proxy peer that overwrites this header.
  const trustedProxyIps = new Set(
    trustedProxyAddresses
      .split(",")
      .map(normalizeIp)
      .filter(Boolean),
  );
  const eventLimits = {
    "guest:start": { limit: 6, windowMs: 10_000 },
    "guest:cancel": { limit: 8, windowMs: 10_000 },
    "trivia:answer": { limit: 10, windowMs: 10_000 },
    "estimate:answer": { limit: 10, windowMs: 10_000 },
    "game:rematch": { limit: 4, windowMs: 10_000 },
    "chat:message": { limit: chatLimit, windowMs: chatWindowMs },
  };

  function clientAddress(socket) {
    const remoteAddress = normalizeIp(socket.handshake.address);
    if (remoteAddress && trustedProxyIps.has(remoteAddress)) {
      const forwardedFor = socket.handshake.headers["x-forwarded-for"];
      const forwardedAddress =
        typeof forwardedFor === "string" && !forwardedFor.includes(",")
          ? normalizeIp(forwardedFor)
          : null;
      if (forwardedAddress) return forwardedAddress;
    }
    return remoteAddress ?? "unknown";
  }

  function queueSize() {
    return [...queues.values()].reduce(
      (total, waiting) => total + waiting.length,
      0,
    );
  }

  function reportError(socket, error) {
    socket.emit("app:error", {
      message:
        error instanceof Error ? error.message : "Bir hata olustu. Tekrar dene.",
    });
  }

  function permitEvent(socket, eventName) {
    const session = sessions.get(socket.id);
    const limit = eventLimits[eventName];
    if (!session || !limit) return false;

    const now = Date.now();
    pruneIpEventTimes(now);
    const recent = (session.eventTimes.get(eventName) ?? []).filter(
      (timestamp) => now - timestamp < limit.windowMs,
    );
    const ipEvents = eventTimesByIp.get(session.clientAddress) ?? new Map();
    const ipRecent = (ipEvents.get(eventName) ?? []).filter(
      (timestamp) => now - timestamp < limit.windowMs,
    );
    const ipLimit = limit.limit * Math.max(1, maxConnectionsPerIp);

    if (recent.length >= limit.limit || ipRecent.length >= ipLimit) {
      if (now - session.lastRateNoticeAt > 2_000) {
        session.lastRateNoticeAt = now;
        reportError(socket, new Error("Cok hizli istek gonderiyorsun. Biraz bekle."));
      }
      session.eventTimes.set(eventName, recent);
      return false;
    }

    recent.push(now);
    session.eventTimes.set(eventName, recent);
    ipRecent.push(now);
    ipEvents.set(eventName, ipRecent);
    eventTimesByIp.set(session.clientAddress, ipEvents);
    return true;
  }

  function pruneIpEventTimes(now) {
    for (const [address, events] of eventTimesByIp) {
      for (const [eventName, timestamps] of events) {
        const windowMs = eventLimits[eventName].windowMs;
        const recent = timestamps.filter(
          (timestamp) => now - timestamp < windowMs,
        );
        if (recent.length) events.set(eventName, recent);
        else events.delete(eventName);
      }
      if (events.size === 0) eventTimesByIp.delete(address);
    }
  }

  function clearRoomTimers(room) {
    clearTimeout(room.matchStartTimer);
    clearTimeout(room.answerTimer);
    clearTimeout(room.revealTimer);
    room.matchStartTimer = null;
    room.answerTimer = null;
    room.revealTimer = null;
    room.deadlineAt = null;
  }

  function broadcastGameState(room) {
    io.to(room.id).emit("game:state", {
      match: getPublicMatch(room.game),
      deadlineAt: room.deadlineAt,
      roundDurationMs: answerTimeoutMs,
    });
  }

  function publishQuestionResolution(room, answer) {
    clearTimeout(room.answerTimer);
    room.deadlineAt = null;
    room.game = answer.match;
    io.to(room.id).emit(
      room.game.mode === "estimate" ? "estimate:reveal" : "trivia:reveal",
      answer.result,
    );
    broadcastGameState(room);
    scheduleQuestionAdvance(room);
  }

  function scheduleQuestionRound(room) {
    clearTimeout(room.answerTimer);
    if (
      !["trivia", "estimate"].includes(room.game.mode) ||
      room.game.status !== "playing" ||
      room.game.phase !== "playing"
    ) {
      room.deadlineAt = null;
      return;
    }

    room.deadlineAt = Date.now() + answerTimeoutMs;
    room.answerTimer = setTimeout(() => {
      if (
        rooms.get(room.id) !== room ||
        !room.started ||
        room.game.phase !== "playing"
      ) {
        return;
      }
      try {
        const answer =
          room.game.mode === "estimate"
            ? expireEstimateRound(room.game)
            : expireTriviaRound(room.game);
        publishQuestionResolution(room, answer);
      } catch (error) {
        console.error("[game] Failed to expire question round:", error);
      }
    }, answerTimeoutMs);
  }

  function scheduleQuestionAdvance(room) {
    clearTimeout(room.revealTimer);
    room.revealTimer = setTimeout(() => {
      if (rooms.get(room.id) !== room) return;
      try {
        room.game = advanceTrivia(room.game);
        if (room.game.status === "playing") scheduleQuestionRound(room);
        broadcastGameState(room);
      } catch (error) {
        console.error("[game] Failed to advance question round:", error);
      }
    }, revealDelayMs);
  }

  function leaveRoom(socket, reason = "opponent-left") {
    const session = sessions.get(socket.id);
    if (!session?.roomId) return;

    const room = rooms.get(session.roomId);
    session.roomId = null;
    if (!room) return;

    clearRoomTimers(room);
    rooms.delete(room.id);
    for (const playerId of room.players) {
      const playerSocket = io.sockets.sockets.get(playerId);
      const playerSession = sessions.get(playerId);
      if (playerSession) playerSession.roomId = null;
      if (playerSocket) {
        playerSocket.leave(room.id);
        if (playerId !== socket.id) {
          playerSocket.emit("opponent:left", { reason });
        }
      }
    }
  }

  function removeFromQueue(socketId) {
    const session = sessions.get(socketId);
    if (!session?.queueKey) return false;

    const queueKey = session.queueKey;
    const waiting = queues.get(queueKey) ?? [];
    const wasQueued = waiting.includes(socketId);
    queues.set(
      queueKey,
      waiting.filter((id) => id !== socketId),
    );
    if (queues.get(queueKey).length === 0) {
      queues.delete(queueKey);
    }
    session.queueKey = null;
    return wasQueued;
  }

  function sendMatchFound(room) {
    const publicMatch = getPublicMatch(room.game);
    for (const player of room.game.players) {
      const socket = io.sockets.sockets.get(player.id);
      const opponent = room.game.players.find((item) => item.id !== player.id);
      socket?.emit("match:found", {
        match: publicMatch,
        you: player,
        opponent,
        deadlineAt: null,
      });
    }

    room.matchStartTimer = setTimeout(() => {
      if (rooms.get(room.id) !== room) return;
      room.started = true;
      scheduleQuestionRound(room);
      io.to(room.id).emit("match:started", {
        match: getPublicMatch(room.game),
        deadlineAt: room.deadlineAt,
        roundDurationMs: answerTimeoutMs,
      });
    }, matchFoundDelayMs);
  }

  function startMatch(firstSocket, secondSocket, selection) {
    const firstSession = sessions.get(firstSocket.id);
    const secondSession = sessions.get(secondSocket.id);
    if (!firstSession || !secondSession) return;

    const id = randomUUID();
    const players = [firstSocket, secondSocket].map((socket) => ({
      id: socket.id,
      nickname: sessions.get(socket.id).nickname,
    }));
    const room = {
      id,
      players: players.map((player) => player.id),
      game: createMatch({ id, ...selection, players, random }),
      rematchReady: new Set(),
      started: false,
      matchStartTimer: null,
      answerTimer: null,
      revealTimer: null,
      deadlineAt: null,
    };

    rooms.set(id, room);
    for (const socket of [firstSocket, secondSocket]) {
      sessions.get(socket.id).roomId = id;
      socket.join(id);
    }
    sendMatchFound(room);
  }

  function enterQueue(socket, selection) {
    const session = sessions.get(socket.id);
    if (!session) return;

    removeFromQueue(socket.id);
    leaveRoom(socket);

    const key = `${selection.mode}:${selection.category}`;
    const waiting = queues.get(key) ?? [];
    let opponentSocket = null;
    while (waiting.length > 0 && !opponentSocket) {
      const candidateId = waiting.shift();
      if (candidateId !== socket.id) {
        opponentSocket = io.sockets.sockets.get(candidateId) ?? null;
        const candidateSession = sessions.get(candidateId);
        if (candidateSession) candidateSession.queueKey = null;
      }
    }

    if (waiting.length > 0) queues.set(key, waiting);
    else queues.delete(key);

    if (opponentSocket) {
      startMatch(opponentSocket, socket, selection);
      return;
    }

    if (queueSize() >= maxQueueSize) {
      socket.emit("app:error", {
        message: "Bekleme kuyruğu şu an dolu. Biraz sonra tekrar dene.",
      });
      socket.emit("queue:unavailable");
      return;
    }

    queues.set(key, [socket.id]);
    session.queueKey = key;
    socket.emit("queue:waiting", { mode: selection.mode, category: selection.category });
  }

  function handleChatMessage(socket, rawMessage) {
    const session = sessions.get(socket.id);
    const room = session?.roomId ? rooms.get(session.roomId) : null;
    if (!room?.started) throw new Error("Sohbet icin once bir rakiple eslesmelisin");
    if (typeof rawMessage !== "string") throw new Error("Mesaj metin olmali");

    if (!rawMessage.trim()) throw new Error("Bos mesaj gonderilemez");
    if (rawMessage.length > 500) {
      throw new Error("Mesaj en fazla 500 karakter olabilir");
    }

    const now = Date.now();

    io.to(room.id).emit("chat:message", {
      id: randomUUID(),
      nickname: session.nickname,
      senderId: socket.id,
      body: rawMessage,
      sentAt: now,
    });
  }

  io.use((socket, next) => {
    const address = clientAddress(socket);
    const ipConnections = connectionsByIp.get(address) ?? 0;
    if (sessions.size >= maxConnections || ipConnections >= maxConnectionsPerIp) {
      next(new Error("Sunucu su an dolu. Lutfen biraz sonra tekrar dene."));
      return;
    }
    socket.data.clientAddress = address;
    next();
  });

  io.on("connection", (socket) => {
    const address = socket.data.clientAddress;
    connectionsByIp.set(address, (connectionsByIp.get(address) ?? 0) + 1);
    const session = {
      nickname: createNickname(sessions),
      roomId: null,
      queueKey: null,
      clientAddress: address,
      eventTimes: new Map(),
      lastRateNoticeAt: 0,
    };
    sessions.set(socket.id, session);
    socket.emit("guest:ready", { nickname: session.nickname });

    socket.on("guest:start", (selection) => {
      if (!permitEvent(socket, "guest:start")) return;
      try {
        enterQueue(socket, normalizeSelection(selection));
      } catch (error) {
        reportError(socket, error);
      }
    });

    socket.on("guest:cancel", () => {
      if (!permitEvent(socket, "guest:cancel")) return;
      if (removeFromQueue(socket.id)) socket.emit("queue:cancelled");
    });

    socket.on("trivia:answer", (answerIndex) => {
      if (!permitEvent(socket, "trivia:answer")) return;
      try {
        const room = rooms.get(session.roomId);
        if (!room?.started) throw new Error("Oyun henuz baslamadi");
        if (!room.deadlineAt) throw new Error("Cevaplama suresi aktif degil");
        const remainingMs = room.deadlineAt - Date.now();
        if (remainingMs <= 0) {
          publishQuestionResolution(room, expireTriviaRound(room.game));
          return;
        }
        const answer = submitTriviaAnswer(
          room.game,
          socket.id,
          answerIndex,
          remainingMs,
          answerTimeoutMs,
        );
        room.game = answer.match;
        if (answer.match.phase === "revealing") {
          publishQuestionResolution(room, answer);
        } else {
          socket.emit("trivia:feedback", answer.result);
          broadcastGameState(room);
        }
      } catch (error) {
        reportError(socket, error);
      }
    });

    socket.on("estimate:answer", (guess) => {
      if (!permitEvent(socket, "estimate:answer")) return;
      try {
        const room = rooms.get(session.roomId);
        if (!room?.started) throw new Error("Oyun henuz baslamadi");
        if (!room.deadlineAt) throw new Error("Cevaplama suresi aktif degil");
        if (room.deadlineAt - Date.now() <= 0) {
          publishQuestionResolution(room, expireEstimateRound(room.game));
          return;
        }

        const answer = submitEstimate(room.game, socket.id, guess);
        room.game = answer.match;
        if (answer.match.phase === "revealing") {
          publishQuestionResolution(room, answer);
        } else {
          broadcastGameState(room);
        }
      } catch (error) {
        reportError(socket, error);
      }
    });

    socket.on("game:rematch", () => {
      if (!permitEvent(socket, "game:rematch")) return;
      const room = rooms.get(session.roomId);
      if (!room || room.game.status !== "finished") {
        reportError(socket, new Error("Tekrar oynamak icin mac bitmis olmali"));
        return;
      }

      room.rematchReady.add(socket.id);
      io.to(room.id).emit("rematch:status", {
        ready: [...room.rematchReady],
        total: room.players.length,
      });

      if (room.rematchReady.size === room.players.length) {
        clearRoomTimers(room);
        room.rematchReady.clear();
        room.game = createMatch({
          id: room.id,
          mode: room.game.mode,
          category: room.game.category,
          players: room.game.players,
          random,
        });
        io.to(room.id).emit("rematch:started");
        scheduleQuestionRound(room);
        broadcastGameState(room);
      }
    });

    socket.on("chat:message", (body) => {
      if (!permitEvent(socket, "chat:message")) return;
      try {
        handleChatMessage(socket, body);
      } catch (error) {
        reportError(socket, error);
      }
    });

    socket.on("disconnect", () => {
      removeFromQueue(socket.id);
      leaveRoom(socket);
      sessions.delete(socket.id);
      const remainingConnections = (connectionsByIp.get(address) ?? 1) - 1;
      if (remainingConnections > 0) {
        connectionsByIp.set(address, remainingConnections);
      } else {
        connectionsByIp.delete(address);
      }
    });
  });

  async function close() {
    for (const room of rooms.values()) clearRoomTimers(room);
    await new Promise((resolve) => io.close(resolve));
  }

  return { app, server, io, close };
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const port = Number(process.env.PORT) || 3000;
  const { server } = createGameServer();
  server.listen(port, () => {
    console.log(`Matchat is running at http://localhost:${port}`);
  });
}
