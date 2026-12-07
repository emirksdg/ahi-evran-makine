const socket = io();

const screens = {
  lobby: document.querySelector("#lobby-screen"),
  queue: document.querySelector("#queue-screen"),
  match: document.querySelector("#match-screen"),
};
const nicknameLabel = document.querySelector("#nickname");
const startButton = document.querySelector("#start-button");
const connectionStatus = document.querySelector("#connection-status");
const connectionPulse = document.querySelector("#connection-pulse");
const connectionDot = document.querySelector("#connection-dot");
const categoryPicker = document.querySelector("#category-picker");
const lobbyEyebrow = document.querySelector("#lobby-eyebrow");
const lobbyTitle = document.querySelector("#lobby-title");
const lobbyDescription = document.querySelector("#lobby-description");
const queueDescription = document.querySelector("#queue-description");
const queueWaitTime = document.querySelector("#queue-wait-time");
const queueTitle = document.querySelector("#queue-title");
const queueEyebrow = document.querySelector("#queue-eyebrow");
const queueSpinner = document.querySelector("#queue-spinner");
const queueFoundIcon = document.querySelector("#queue-found-icon");
const queueOpponent = document.querySelector("#queue-opponent");
const queueOpponentName = document.querySelector("#queue-opponent-name");
const cancelButton = document.querySelector("#cancel-button");
const triviaPanel = document.querySelector("#trivia-panel");
const answerOptions = document.querySelector("#answer-options");
const estimatePanel = document.querySelector("#estimate-panel");
const estimateForm = document.querySelector("#estimate-form");
const estimateInput = document.querySelector("#estimate-input");
const estimateSubmit = document.querySelector("#estimate-submit");
const estimateQuestionText = document.querySelector("#estimate-question-text");
const estimateUnit = document.querySelector("#estimate-unit");
const estimateFeedback = document.querySelector("#estimate-feedback");
const resultPanel = document.querySelector("#result-panel");
const chatLog = document.querySelector("#chat-log");
const chatInput = document.querySelector("#chat-input");
const toast = document.querySelector("#toast");

const categoryNames = {
  history: "Tarih",
  science: "Bilim",
  film: "Film",
  series: "Dizi",
};
const estimateNumberFormatter = new Intl.NumberFormat("tr-TR", {
  maximumFractionDigits: 2,
});

function formatEstimate(value) {
  return estimateNumberFormatter.format(value);
}

let selectedMode = "trivia";
let selectedCategory = "history";
let guest = null;
let currentMatch = null;
let pendingMatch = null;
let answerPending = false;
let triviaFeedback = null;
let selectedTriviaIndex = null;
let estimatePending = false;
let answerDeadline = null;
let timerInterval = null;
let queueInterval = null;
let queueStartedAt = null;
let toastTimeout = null;
let connectedBefore = false;
let rematchReady = [];

function showScreen(name) {
  for (const [screenName, element] of Object.entries(screens)) {
    element.classList.toggle("hidden", screenName !== name);
  }
}

function showMobileMatchPanel(panelName) {
  const matchScreen = document.querySelector("#match-screen");
  matchScreen.dataset.mobileView = panelName;
  document.querySelectorAll("[data-mobile-panel]").forEach((button) => {
    const active = button.dataset.mobilePanel === panelName;
    button.setAttribute("aria-selected", String(active));
  });
}

function selection() {
  return { mode: selectedMode, category: selectedCategory };
}

function updateModeSelection() {
  const isTrivia = selectedMode === "trivia";
  const isEstimate = selectedMode === "estimate";
  for (const button of document.querySelectorAll("[data-mode]")) {
    const active = button.dataset.mode === selectedMode;
    button.setAttribute("aria-pressed", String(active));
  }
  categoryPicker.classList.toggle("hidden", !isTrivia && !isEstimate);
  lobbyEyebrow.textContent = isEstimate
    ? "5 soru · 2 oyuncu"
    : "8 soru · 2 oyuncu";
  lobbyTitle.textContent = isEstimate ? "Yakın tahmin" : "Bilgi düellosu";
  lobbyDescription.textContent = isTrivia
    ? "Aynı soruya aynı anda cevap ver. İlk doğru cevap puanı alır."
    : "Tam bilen anında kazanır; değilse en yakın tahmin 1 tam puan alır.";
}

function updateCategorySelection() {
  for (const button of document.querySelectorAll("[data-category]")) {
    button.setAttribute(
      "aria-pressed",
      String(button.dataset.category === selectedCategory),
    );
  }
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.remove("hidden");
  toast.classList.add("toast");
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.add("hidden"), 3_500);
}

function updateConnectionStatus(status, state) {
  connectionStatus.textContent = status;
  const classes = {
    amber: ["text-amber-200", "bg-amber-400"],
    emerald: ["text-emerald-200", "bg-emerald-400"],
    rose: ["text-rose-300", "bg-rose-400"],
  };
  for (const [color, [textClass, dotClass]] of Object.entries(classes)) {
    const active = color === state;
    connectionStatus.classList.toggle(textClass, active);
    connectionDot.classList.toggle(dotClass, active);
    connectionPulse.classList.toggle(dotClass, active);
  }
  connectionPulse.classList.toggle("hidden", state !== "emerald");
}

function clearTimer() {
  clearInterval(timerInterval);
  timerInterval = null;
  answerDeadline = null;
  document.querySelector("#timer-wrap").classList.add("hidden");
}

function startTimer(deadlineAt, roundDurationMs) {
  clearTimer();
  if (!deadlineAt) return;
  if (!Number.isFinite(roundDurationMs) || roundDurationMs <= 0) {
    showToast("Tur süresi alınamadı. Bu turda sayaç kullanılamıyor.");
    return;
  }

  answerDeadline = deadlineAt;
  const timerWrap = document.querySelector("#timer-wrap");
  const timerBar = document.querySelector("#timer-bar");
  const timerLabel = document.querySelector("#timer-label");
  timerWrap.classList.remove("hidden");

  const update = () => {
    const remaining = Math.max(0, answerDeadline - Date.now());
    const ratio = Math.min(1, remaining / roundDurationMs);
    timerBar.style.width = `${ratio * 100}%`;
    timerBar.classList.toggle("bg-rose-400", ratio < 0.25);
    timerBar.classList.toggle("bg-lime-300", ratio >= 0.25);
    timerLabel.textContent = `${Math.ceil(remaining / 1_000)} sn`;
  };

  update();
  timerInterval = setInterval(update, 200);
}

function makePlayerCard(player, isGuest) {
  const card = document.createElement("div");
  card.className =
    "flex min-w-0 items-center gap-2 rounded-xl border border-white/[0.07] bg-white/[0.025] px-2.5 py-2 sm:gap-3 sm:px-3";

  const avatar = document.createElement("span");
  const isFirstPlayer = currentMatch.players[0].id === player.id;
  avatar.className = `grid h-9 w-9 shrink-0 place-items-center rounded-xl font-display font-bold ${
    isFirstPlayer
      ? "bg-violet-300/10 text-violet-200"
      : "bg-teal-300/10 text-teal-200"
  }`;
  avatar.textContent = player.nickname.slice(0, 1).toLocaleUpperCase("tr-TR");
  avatar.setAttribute("aria-hidden", "true");

  const details = document.createElement("span");
  details.className = "min-w-0";
  const name = document.createElement("span");
  name.className = "block max-w-[112px] truncate text-xs font-semibold text-white sm:max-w-[140px]";
  name.textContent = `${player.nickname}${isGuest ? " (sen)" : ""}`;
  const score = document.createElement("span");
  score.className = "block text-[11px] text-slate-500";
  score.textContent = ["trivia", "estimate"].includes(currentMatch?.mode)
    ? `${currentMatch.scores[player.id] ?? 0} puan · ${currentMatch.answeredPlayers?.includes(player.id) ? "cevapladı" : "bekliyor"}`
    : isGuest
      ? "Sen"
      : "Rakibin";
  details.append(name, score);
  card.append(avatar, details);
  return card;
}

function renderPlayers() {
  const strip = document.querySelector("#player-strip");
  strip.replaceChildren();
  if (!currentMatch || !guest) return;

  const [first, second] = currentMatch.players;
  const separator = document.createElement("span");
  separator.className = "shrink-0 px-0.5 text-xs font-semibold text-slate-600";
  separator.textContent = "VS";
  separator.setAttribute("aria-hidden", "true");
  strip.append(
    makePlayerCard(first, first.id === guest.id),
    separator,
    makePlayerCard(second, second.id === guest.id),
  );
}

function renderTrivia() {
  estimatePanel.classList.add("hidden");
  triviaPanel.classList.remove("hidden");
  const question = currentMatch.question;
  if (!question) {
    document.querySelector("#question-text").textContent =
      "Bu düello tamamlandı.";
    answerOptions.replaceChildren();
    return;
  }

  document.querySelector("#question-text").textContent = question.text;
  answerOptions.replaceChildren();
  const answer = currentMatch.lastAnswer;
  const ownAnswered =
    currentMatch.answeredPlayers?.includes(guest.id) || answerPending;

  question.options.forEach((option, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className =
      "min-h-12 rounded-xl border border-white/10 bg-white/[0.025] px-4 py-3 text-left text-sm text-slate-200 transition hover:border-lime-300/40 hover:bg-lime-300/[0.05] disabled:cursor-not-allowed disabled:hover:border-white/10 disabled:hover:bg-white/[0.025]";
    button.textContent = option;
    button.disabled =
      currentMatch.status !== "playing" ||
      currentMatch.phase !== "playing" ||
      ownAnswered;

    if (answerPending && selectedTriviaIndex === index) {
      button.classList.add("border-lime-300/50", "bg-lime-300/[0.08]", "text-lime-100");
    } else if (answer && index === answer.correctIndex) {
      button.classList.add("border-emerald-300/50", "bg-emerald-300/[0.09]", "text-emerald-100");
    } else if (
      (answer?.playerId === guest.id && answer.selectedIndex === index && !answer.correct) ||
      (triviaFeedback?.playerId === guest.id && triviaFeedback.selectedIndex === index)
    ) {
      button.classList.add("border-rose-300/50", "bg-rose-300/[0.08]", "text-rose-100");
    }

    button.addEventListener("click", () => {
      answerPending = true;
      selectedTriviaIndex = index;
      socket.emit("trivia:answer", index);
      renderTrivia();
      renderStatus();
    });
    answerOptions.append(button);
  });
}

function renderEstimate() {
  triviaPanel.classList.add("hidden");
  estimatePanel.classList.remove("hidden");
  const question = currentMatch.question;
  if (!question) {
    estimateQuestionText.textContent = "Bu düello tamamlandı.";
    estimateFeedback.textContent = "";
    return;
  }

  estimateQuestionText.textContent = question.text;
  estimateUnit.textContent = `Tahminini ${question.unit} cinsinden gir`;
  const ownAnswered =
    currentMatch.answeredPlayers?.includes(guest.id) || estimatePending;
  const canAnswer =
    currentMatch.status === "playing" &&
    currentMatch.phase === "playing" &&
    !ownAnswered;
  estimateInput.disabled = !canAnswer;
  estimateSubmit.disabled = !canAnswer;
  estimateSubmit.textContent =
    currentMatch.phase === "revealing"
      ? "Tur tamamlandı"
      : ownAnswered
        ? "Tahmin gönderildi"
        : "Tahmin et";

  const result = currentMatch.lastAnswer;
  if (currentMatch.phase === "revealing" && result) {
    const ownGuess = result.guesses?.[guest.id];
    const opponent = currentMatch.players.find((player) => player.id !== guest.id);
    const opponentGuess = result.guesses?.[opponent.id];
    const ownDistance = result.distances?.[guest.id];
    const opponentDistance = result.distances?.[opponent.id];
    estimateFeedback.textContent = [
      `Doğru cevap: ${formatEstimate(result.correctAnswer)} ${question.unit}.`,
      ownGuess === undefined
        ? "Sen tahmin göndermedin."
        : `Sen: ${formatEstimate(ownGuess)} (fark ${formatEstimate(ownDistance)}).`,
      opponentGuess === undefined
        ? `${opponent.nickname} tahmin göndermedi.`
        : `${opponent.nickname}: ${formatEstimate(opponentGuess)} (fark ${formatEstimate(opponentDistance)}).`,
    ].join(" ");
  } else if (ownAnswered) {
    estimateFeedback.textContent = "Tahminin kilitlendi. Rakibinin tahmini bekleniyor.";
  } else if (currentMatch.answeredPlayers?.length) {
    estimateFeedback.textContent = "Rakibin tahmin gönderdi. Sen de tahminini kilitle.";
  } else {
    estimateFeedback.textContent = "İkiniz de tahmininizi gönderin; en yakın cevap 1 tam puan alır.";
  }
}

function updateResult() {
  const finished = currentMatch.status === "finished";
  resultPanel.classList.toggle("hidden", !finished);
  if (!finished) return;

  const winner = currentMatch.players.find(
    (player) => player.id === currentMatch.winnerId,
  );
  document.querySelector("#result-title").textContent = winner
    ? winner.id === guest.id
      ? "Bu düello senin!"
      : `${winner.nickname} kazandı`
    : "Berabere!";
  document.querySelector("#result-description").textContent =
    ["trivia", "estimate"].includes(currentMatch.mode)
      ? `${currentMatch.scores[currentMatch.players[0].id]} – ${currentMatch.scores[currentMatch.players[1].id]} puan`
      : winner
        ? "Güzel oyundu. Sohbete devam edebilir veya tekrar oynayabilirsiniz."
        : "Tahta doldu; bu turda kazanan çıkmadı.";
}

function renderStatus() {
  const status = document.querySelector("#game-status");
  const roundBadge = document.querySelector("#round-badge");
  const isTrivia = currentMatch.mode === "trivia";
  const isEstimate = currentMatch.mode === "estimate";
  const roundCount = currentMatch.roundCount;
  roundBadge.textContent = `${categoryNames[currentMatch.category]} · ${Math.min(currentMatch.roundIndex + 1, roundCount)} / ${roundCount}`;

  if (currentMatch.status === "finished") {
    status.textContent = "Maç tamamlandı · Sohbet odası açık";
    return;
  }

  if (isEstimate && currentMatch.phase === "revealing") {
    const answer = currentMatch.lastAnswer;
    const winner = currentMatch.players.find(
      (player) => player.id === answer?.winnerId,
    );
    if (answer?.timedOut && answer.winnerId === guest.id) {
      status.textContent = "Süre bitti; tek tahmin seninki olduğu için +1 tam puan aldın.";
    } else if (answer?.timedOut && winner) {
      status.textContent = `Süre bitti; ${winner.nickname} tek tahminiyle turu aldı.`;
    } else if (answer?.timedOut) {
      status.textContent = "Süre doldu. Tur puansız tamamlandı.";
    } else if (answer?.winnerId === guest.id) {
      status.textContent = answer.exact
        ? "Tam isabet! +1 tam puan."
        : "En yakın tahmin sendi. +1 tam puan.";
    } else if (winner) {
      status.textContent = answer.exact
        ? `${winner.nickname} tam isabet yaptı.`
        : `${winner.nickname} daha yakın tahmin etti.`;
    } else if (answer?.tied) {
      status.textContent = "Tahminler eşit uzaklıkta. Puan yok.";
    } else {
      status.textContent = "Süre doldu. Tur puansız tamamlandı.";
    }
  } else if (isEstimate) {
    const answeredPlayers = currentMatch.answeredPlayers ?? [];
    status.textContent = answeredPlayers.includes(guest.id) || estimatePending
      ? "Tahminin kilitlendi. Rakibinin tahmini bekleniyor."
      : answeredPlayers.length
        ? "Rakibin tahmin gönderdi. Sen de tahminini kilitle."
        : "Aynı sayıyı tahmin edin; doğru cevap veya en yakın tahmin puan alır.";
  } else if (isTrivia && currentMatch.phase === "revealing") {
    const answer = currentMatch.lastAnswer;
    if (answer?.timedOut) {
      status.textContent = "Süre doldu. Bu soruda puan yok.";
    } else if (answer?.winnerId === guest.id) {
      status.textContent = `İlk doğru cevap! +${answer.points} puan.`;
    } else if (answer?.winnerId) {
      const winner = currentMatch.players.find(
        (player) => player.id === answer.winnerId,
      );
      status.textContent = `${winner?.nickname ?? "Rakibin"} ilk doğru cevapladı (+${answer.points} puan).`;
    } else {
      status.textContent = "İkiniz de yanlış cevapladınız. Puan yok.";
    }
  } else if (isTrivia) {
    const answeredPlayers = currentMatch.answeredPlayers ?? [];
    if (triviaFeedback?.playerId === guest.id && !triviaFeedback.correct) {
      status.textContent = "Yanlış cevap. Puan yok; rakibin yanıtı bekleniyor.";
    } else if (answeredPlayers.includes(guest.id) || answerPending) {
      status.textContent = "Cevabın alındı. Rakibin cevabı bekleniyor.";
    } else if (answeredPlayers.some((playerId) => playerId !== guest.id)) {
      status.textContent = "Rakibin cevapladı. Sen de cevaplayabilirsin.";
    } else {
      status.textContent = "Aynı soru sende ve rakibinde.";
    }
  }
}

function renderMatch() {
  if (!currentMatch || !guest) return;
  renderPlayers();
  renderStatus();
  if (currentMatch.mode === "trivia") renderTrivia();
  else renderEstimate();
  updateResult();
  document.querySelector("#match-caption").textContent =
    currentMatch.mode === "trivia"
      ? `${categoryNames[currentMatch.category]} bilgi düellosu`
      : `${categoryNames[currentMatch.category]} yakın tahmin`;
}

function clearChat() {
  chatLog.replaceChildren();
  const empty = document.createElement("div");
  empty.id = "chat-empty";
  empty.className = "m-auto max-w-[220px] text-center";
  const icon = document.createElement("span");
  icon.className =
    "mx-auto mb-3 grid h-11 w-11 place-items-center rounded-2xl bg-violet-300/10 text-xl text-violet-200";
  icon.textContent = "✦";
  icon.setAttribute("aria-hidden", "true");
  const title = document.createElement("p");
  title.className = "text-sm font-medium text-slate-300";
  title.textContent = "İlk mesajı sen gönder.";
  const hint = document.createElement("p");
  hint.className = "mt-1 text-xs leading-5 text-slate-500";
  hint.textContent = "Tanışın, oyunu konuşun, yeni bir konu bulun.";
  empty.append(icon, title, hint);
  chatLog.append(empty);
}

function appendMessage(message) {
  document.querySelector("#chat-empty")?.remove();

  const item = document.createElement("article");
  const ownMessage = message.senderId === guest.id;
  item.className = `max-w-[88%] rounded-2xl px-3 py-2.5 ${
    ownMessage
      ? "ml-auto rounded-br-md bg-lime-300/[0.11] text-lime-50"
      : "mr-auto rounded-bl-md bg-white/[0.06] text-slate-100"
  }`;

  const header = document.createElement("div");
  header.className = "mb-1 flex items-center justify-between gap-4 text-[10px] text-slate-500";
  const sender = document.createElement("span");
  sender.className = "font-semibold text-slate-300";
  sender.textContent = ownMessage ? "Sen" : message.nickname;
  const time = document.createElement("time");
  time.dateTime = new Date(message.sentAt).toISOString();
  time.textContent = new Intl.DateTimeFormat("tr-TR", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(message.sentAt);

  const body = document.createElement("p");
  body.className = "break-words text-sm leading-5";
  body.textContent = message.body;
  header.append(sender, time);
  item.append(header, body);
  chatLog.append(item);
  chatLog.scrollTop = chatLog.scrollHeight;
}

function enterQueue() {
  if (!socket.connected) {
    showToast("Sunucuya bağlanılıyor. Birazdan tekrar dene.");
    return;
  }
  if (
    window.matchMedia("(max-width: 1023px)").matches &&
    document.documentElement.requestFullscreen &&
    !document.fullscreenElement
  ) {
    document.documentElement.requestFullscreen().catch(() => {});
  }
  clearQueueTimer();
  clearTimer();
  resetQueueState();
  pendingMatch = null;
  queueStartedAt = Date.now();
  updateQueueWaitTime();
  queueInterval = setInterval(updateQueueWaitTime, 1_000);
  queueDescription.textContent =
    selectedMode === "trivia"
      ? `${categoryNames[selectedCategory]} kategorisinde bir rakip aranıyor.`
      : `${categoryNames[selectedCategory]} yakın tahmin için bir rakip aranıyor.`;
  showScreen("queue");
  socket.emit("guest:start", selection());
}

function resetQueueState() {
  queueEyebrow.textContent = "Eşleşme aranıyor";
  queueTitle.textContent = "Rakip aranıyor";
  queueDescription.textContent =
    "Aynı modu seçen biri bulununca oyun başlayacak.";
  queueSpinner.classList.remove("hidden");
  queueFoundIcon.classList.add("hidden");
  queueOpponent.classList.add("hidden");
  cancelButton.classList.remove("hidden");
}

function updateQueueWaitTime() {
  if (!queueStartedAt) return;
  const elapsedSeconds = Math.floor((Date.now() - queueStartedAt) / 1_000);
  const minutes = Math.floor(elapsedSeconds / 60);
  const seconds = String(elapsedSeconds % 60).padStart(2, "0");
  queueWaitTime.textContent = `Bekleme: ${minutes}:${seconds}`;
}

function clearQueueTimer() {
  clearInterval(queueInterval);
  queueInterval = null;
  queueStartedAt = null;
  queueWaitTime.textContent = "Bekleme: 0:00";
}

document.querySelectorAll("[data-mode]").forEach((button) => {
  button.addEventListener("click", () => {
    selectedMode = button.dataset.mode;
    updateModeSelection();
  });
});

document.querySelectorAll("[data-category]").forEach((button) => {
  button.addEventListener("click", () => {
    selectedCategory = button.dataset.category;
    updateCategorySelection();
  });
});

document.querySelectorAll("[data-mobile-panel]").forEach((button) => {
  button.addEventListener("click", () => {
    showMobileMatchPanel(button.dataset.mobilePanel);
  });
});

startButton.addEventListener("click", enterQueue);
document.querySelector("#cancel-button").addEventListener("click", () => {
  socket.emit("guest:cancel");
});
document.querySelector("#new-opponent-button").addEventListener("click", enterQueue);
document.querySelector("#rematch-button").addEventListener("click", () => {
  socket.emit("game:rematch");
});

document.querySelector("#chat-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const body = chatInput.value;
  if (!body.trim()) return;
  socket.emit("chat:message", body);
  chatInput.value = "";
  chatInput.focus();
});

estimateForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!estimateForm.reportValidity()) return;

  const guess = Number(estimateInput.value);
  if (!Number.isInteger(guess) || guess < 0 || guess > 1_000_000_000) {
    estimateInput.setCustomValidity("0 ile 1.000.000.000 arasında tam sayı gir.");
    estimateInput.reportValidity();
    estimateInput.setCustomValidity("");
    return;
  }

  estimatePending = true;
  socket.emit("estimate:answer", guess);
  renderMatch();
});

socket.on("connect", () => {
  updateConnectionStatus("Bağlı", "emerald");
  if (connectedBefore) {
    clearQueueTimer();
    clearTimer();
    currentMatch = null;
    pendingMatch = null;
    resetQueueState();
    showScreen("lobby");
    clearChat();
    showToast("Bağlantı yenilendi. Yeniden eşleşebilirsin.");
  }
  connectedBefore = true;
});

socket.on("connect_error", (error) => {
  updateConnectionStatus("Bağlantı sorunu", "rose");
  showToast(error.message || "Sunucuya bağlanılamadı.");
});

socket.on("disconnect", () => {
  updateConnectionStatus("Yeniden bağlanıyor…", "rose");
  clearQueueTimer();
  clearTimer();
  showToast("Bağlantı kesildi. Yeniden bağlanmaya çalışıyoruz…");
});

socket.on("guest:ready", (data) => {
  guest = { id: socket.id, nickname: data.nickname };
  nicknameLabel.textContent = data.nickname;
  startButton.disabled = false;
});

socket.on("queue:waiting", () => {
  showScreen("queue");
});

socket.on("queue:cancelled", () => {
  clearQueueTimer();
  resetQueueState();
  showScreen("lobby");
});

socket.on("queue:unavailable", () => {
  clearQueueTimer();
  resetQueueState();
  showScreen("lobby");
});

socket.on("match:found", (data) => {
  clearQueueTimer();
  clearTimer();
  pendingMatch = data;
  queueEyebrow.textContent = "Eşleşme tamamlandı";
  queueTitle.textContent = "Rakip bulundu";
  queueDescription.textContent = "Oyun birazdan başlayacak.";
  queueSpinner.classList.add("hidden");
  queueFoundIcon.classList.remove("hidden");
  queueOpponent.classList.remove("hidden");
  queueOpponentName.textContent = data.opponent.nickname;
  queueWaitTime.textContent = "Eşleşme bulundu";
  cancelButton.classList.add("hidden");
  showScreen("queue");
});

socket.on("match:started", (data) => {
  if (!pendingMatch) return;
  currentMatch = data.match;
  guest = pendingMatch.you;
  pendingMatch = null;
  answerPending = false;
  triviaFeedback = null;
  selectedTriviaIndex = null;
  estimatePending = false;
  estimateForm.reset();
  rematchReady = [];
  clearChat();
  showScreen("match");
  showMobileMatchPanel("game");
  renderMatch();
  startTimer(data.deadlineAt, data.roundDurationMs);
});

socket.on("game:state", (data) => {
  if (!currentMatch) return;
  if (data.match.roundIndex !== currentMatch.roundIndex) {
    answerPending = false;
    triviaFeedback = null;
    selectedTriviaIndex = null;
    estimatePending = false;
    estimateForm.reset();
  } else if (data.match.answeredPlayers?.includes(guest.id)) {
    answerPending = false;
    estimatePending = false;
  }
  currentMatch = data.match;
  renderMatch();
  startTimer(data.deadlineAt, data.roundDurationMs);
});

socket.on("trivia:reveal", (answer) => {
  if (!currentMatch) return;
  currentMatch.lastAnswer = answer;
  currentMatch.phase = "revealing";
  answerPending = false;
  triviaFeedback = null;
  selectedTriviaIndex = answer.playerId === guest.id ? answer.selectedIndex : null;
  renderMatch();
});

socket.on("trivia:feedback", (feedback) => {
  triviaFeedback = feedback;
  renderStatus();
});

socket.on("estimate:reveal", (answer) => {
  if (!currentMatch) return;
  currentMatch.lastAnswer = answer;
  currentMatch.phase = "revealing";
  estimatePending = false;
  renderMatch();
});

socket.on("chat:message", appendMessage);

socket.on("rematch:status", (data) => {
  rematchReady = data.ready;
  const readyCount = rematchReady.length;
  document.querySelector("#rematch-status").textContent =
    rematchReady.includes(guest.id)
      ? `Hazırsın · Rakibin bekleniyor (${readyCount}/2)`
      : `Rakibin tekrar oynamak istiyor (${readyCount}/2)`;
});

socket.on("rematch:started", () => {
  rematchReady = [];
  estimatePending = false;
  estimateForm.reset();
  document.querySelector("#rematch-status").textContent = "";
  showToast("Yeni tur başladı!");
});

socket.on("opponent:left", () => {
  clearTimer();
  currentMatch = null;
  clearChat();
  showScreen("lobby");
  showToast("Rakibin ayrıldı. İstersen yeni bir eşleşme başlat.");
});

socket.on("app:error", (data) => {
  answerPending = false;
  estimatePending = false;
  showToast(data.message);
  if (["trivia", "estimate"].includes(currentMatch?.mode)) renderMatch();
});

document.querySelector("#timer-label").textContent = "20 sn";
startButton.disabled = true;
updateModeSelection();
updateCategorySelection();
