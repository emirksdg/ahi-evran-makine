export const CATEGORIES = ["history", "science", "film", "series"];
export const TRIVIA_ROUNDS = 8;
export const ESTIMATE_ROUNDS = 5;
export const ESTIMATE_POINTS_PER_ROUND = 1;
const MAX_ESTIMATE = 1_000_000_000;

const QUESTION_BANK = {
  history: [
    {
      text: "Türkiye Cumhuriyeti hangi yıl ilan edildi?",
      options: ["1919", "1920", "1923", "1925"],
      answerIndex: 2,
    },
    {
      text: "İstanbul hangi yıl fethedildi?",
      options: ["1071", "1299", "1453", "1517"],
      answerIndex: 2,
    },
    {
      text: "Fransız Devrimi hangi yıl başladı?",
      options: ["1688", "1776", "1789", "1848"],
      answerIndex: 2,
    },
    {
      text: "İlk modern Olimpiyat Oyunları hangi şehirde düzenlendi?",
      options: ["Atina", "Paris", "Roma", "Londra"],
      answerIndex: 0,
    },
    {
      text: "Matbaanın Avrupa'da yaygınlaşmasını sağlayan isim kimdir?",
      options: [
        "Galileo Galilei",
        "Johannes Gutenberg",
        "Leonardo da Vinci",
        "Marco Polo",
      ],
      answerIndex: 1,
    },
    {
      text: "Türkiye Büyük Millet Meclisi ilk kez hangi tarihte açıldı?",
      options: ["19 Mayıs 1919", "23 Nisan 1920", "29 Ekim 1923", "30 Ağustos 1922"],
      answerIndex: 1,
    },
    {
      text: "Magna Carta hangi yıl imzalandı?",
      options: ["1066", "1215", "1492", "1648"],
      answerIndex: 1,
    },
    {
      text: "Berlin Duvarı'nın yıkılışı hangi yılda başladı?",
      options: ["1961", "1975", "1989", "1991"],
      answerIndex: 2,
    },
  ],
  science: [
    {
      text: "Kızıl Gezegen olarak bilinen gezegen hangisidir?",
      options: ["Venüs", "Mars", "Jüpiter", "Merkür"],
      answerIndex: 1,
    },
    {
      text: "Suyun kimyasal formülü nedir?",
      options: ["CO₂", "O₂", "H₂O", "NaCl"],
      answerIndex: 2,
    },
    {
      text: "Işığın boşluktaki hızı yaklaşık olarak kaç km/s'dir?",
      options: ["30.000", "150.000", "300.000", "1.000.000"],
      answerIndex: 2,
    },
    {
      text: "Bitkiler fotosentez sırasında atmosferden hangi gazı alır?",
      options: ["Oksijen", "Azot", "Karbondioksit", "Hidrojen"],
      answerIndex: 2,
    },
    {
      text: "İnsan vücudundaki en büyük organ hangisidir?",
      options: ["Karaciğer", "Deri", "Akciğer", "Kalp"],
      answerIndex: 1,
    },
    {
      text: "Güneş ışığı Dünya'ya yaklaşık ne kadar sürede ulaşır?",
      options: ["8 saniye", "8 dakika 20 saniye", "1 saat", "24 saat"],
      answerIndex: 1,
    },
    {
      text: "Elektrik akımının SI birimi hangisidir?",
      options: ["Volt", "Ohm", "Amper", "Watt"],
      answerIndex: 2,
    },
    {
      text: "Hücrede enerji üretiminin büyük bölümü hangi yapıda gerçekleşir?",
      options: ["Ribozom", "Mitokondri", "Golgi aygıtı", "Lizozom"],
      answerIndex: 1,
    },
  ],
  film: [
    {
      text: "Yüzüklerin Efendisi film üçlemesinin yönetmeni kimdir?",
      options: [
        "Peter Jackson",
        "Christopher Nolan",
        "James Cameron",
        "Ridley Scott",
      ],
      answerIndex: 0,
    },
    {
      text: "WALL·E hangi animasyon stüdyosunun filmidir?",
      options: ["DreamWorks", "Pixar", "Ghibli", "Illumination"],
      answerIndex: 1,
    },
    {
      text: "The Matrix filminde Neo karakterini kim canlandırır?",
      options: [
        "Tom Cruise",
        "Keanu Reeves",
        "Brad Pitt",
        "Johnny Depp",
      ],
      answerIndex: 1,
    },
    {
      text: "Parasite filminin yönetmeni kimdir?",
      options: ["Bong Joon-ho", "Park Chan-wook", "Kim Ki-duk", "Lee Chang-dong"],
      answerIndex: 0,
    },
    {
      text: "Finding Nemo filminin Türkçe adı hangisidir?",
      options: [
        "Kayıp Balık Nemo",
        "Denizden Gelen",
        "Mavi Yolculuk",
        "Okyanusun Sırrı",
      ],
      answerIndex: 0,
    },
    {
      text: "Inception filminin yönetmeni kimdir?",
      options: ["Denis Villeneuve", "Christopher Nolan", "David Fincher", "Wes Anderson"],
      answerIndex: 1,
    },
    {
      text: "Spirited Away hangi animasyon stüdyosunda üretildi?",
      options: ["Studio Ghibli", "Pixar", "Aardman", "Laika"],
      answerIndex: 0,
    },
    {
      text: "The Godfather filminde Vito Corleone'yi kim canlandırır?",
      options: ["Al Pacino", "Robert De Niro", "Marlon Brando", "James Caan"],
      answerIndex: 2,
    },
  ],
  series: [
    {
      text: "Breaking Bad dizisinin baş karakteri Walter White'ın mesleği nedir?",
      options: ["Kimya öğretmeni", "Doktor", "Avukat", "Gazeteci"],
      answerIndex: 0,
    },
    {
      text: "Friends dizisinde kahve içilen kafenin adı nedir?",
      options: ["Central Perk", "Monk's Café", "Luke's Diner", "MacLaren's"],
      answerIndex: 0,
    },
    {
      text: "Stranger Things dizisindeki kasabanın adı nedir?",
      options: ["Riverdale", "Hawkins", "Sunnydale", "Stars Hollow"],
      answerIndex: 1,
    },
    {
      text: "The Office dizisinin ABD versiyonunda şirketin adı nedir?",
      options: ["Sterling Cooper", "Dunder Mifflin", "Initech", "Pied Piper"],
      answerIndex: 1,
    },
    {
      text: "Sherlock dizisinde Sherlock Holmes'u kim canlandırır?",
      options: [
        "Martin Freeman",
        "Benedict Cumberbatch",
        "David Tennant",
        "Idris Elba",
      ],
      answerIndex: 1,
    },
    {
      text: "Game of Thrones evrenindeki kıtaların başlıcası hangisidir?",
      options: ["Essos", "Westeros", "Sothoryos", "Ulthos"],
      answerIndex: 1,
    },
    {
      text: "Dark dizisinin büyük bölümünde olaylar hangi kasabada geçer?",
      options: ["Winden", "Hawkins", "Banshee", "Bon Temps"],
      answerIndex: 0,
    },
    {
      text: "The Mandalorian'da Din Djarin'in yanında olan karakterin adı nedir?",
      options: ["BB-8", "Grogu", "Chopper", "R2-D2"],
      answerIndex: 1,
    },
  ],
};

const ESTIMATE_QUESTION_BANK = {
  history: [
    { text: "Türkiye Cumhuriyeti hangi yıl ilan edildi?", correctAnswer: 1923, unit: "yıl" },
    { text: "İstanbul hangi yıl fethedildi?", correctAnswer: 1453, unit: "yıl" },
    { text: "Fransız Devrimi hangi yıl başladı?", correctAnswer: 1789, unit: "yıl" },
    { text: "Magna Carta hangi yıl imzalandı?", correctAnswer: 1215, unit: "yıl" },
    { text: "Berlin Duvarı'nın yıkılışı hangi yılda başladı?", correctAnswer: 1989, unit: "yıl" },
  ],
  science: [
    { text: "Işığın boşluktaki hızı yaklaşık kaç kilometre/saniyedir?", correctAnswer: 299_792, unit: "km/s" },
    { text: "Dünya ile Ay arasındaki ortalama uzaklık yaklaşık kaç kilometredir?", correctAnswer: 384_400, unit: "km" },
    { text: "Dünyanın en yüksek binası Burj Khalifa'nın mimari yüksekliği kaç metredir?", correctAnswer: 828, unit: "metre" },
    { text: "Yetişkin insan vücudunda yaklaşık kaç kemik bulunur?", correctAnswer: 206, unit: "kemik" },
    { text: "Dünya'nın ekvator çevresi yaklaşık kaç kilometredir?", correctAnswer: 40_075, unit: "km" },
  ],
  film: [
    { text: "Titanic filmi ilk kez hangi yıl gösterime girdi?", correctAnswer: 1997, unit: "yıl" },
    { text: "The Matrix filmi hangi yıl gösterime girdi?", correctAnswer: 1999, unit: "yıl" },
    { text: "Inception filminin sinema gösterimi yaklaşık kaç dakika sürer?", correctAnswer: 148, unit: "dakika" },
    { text: "The Godfather filminin sinema gösterimi yaklaşık kaç dakika sürer?", correctAnswer: 175, unit: "dakika" },
    { text: "Parasite filmi hangi yıl gösterime girdi?", correctAnswer: 2019, unit: "yıl" },
  ],
  series: [
    { text: "Friends dizisi toplam kaç bölümden oluşur?", correctAnswer: 236, unit: "bölüm" },
    { text: "Breaking Bad dizisi toplam kaç bölümden oluşur?", correctAnswer: 62, unit: "bölüm" },
    { text: "Game of Thrones dizisi toplam kaç bölümden oluşur?", correctAnswer: 73, unit: "bölüm" },
    { text: "The Office dizisinin ABD versiyonu toplam kaç bölüm sürmüştür?", correctAnswer: 201, unit: "bölüm" },
    { text: "How I Met Your Mother dizisi toplam kaç bölümden oluşur?", correctAnswer: 208, unit: "bölüm" },
  ],
};

function shuffle(items, random) {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [
      shuffled[swapIndex],
      shuffled[index],
    ];
  }
  return shuffled;
}

export function createMatch({
  id,
  mode,
  category = "history",
  players,
  random = Math.random,
}) {
  if (!id || !Array.isArray(players) || players.length !== 2) {
    throw new Error("Bir mac icin iki oyuncu gereklidir");
  }
  if (!["trivia", "estimate"].includes(mode)) {
    throw new Error("Gecersiz oyun modu");
  }
  if (!CATEGORIES.includes(category)) throw new Error("Gecersiz kategori");
  if (
    players.some((player) => !player?.id || !player?.nickname) ||
    players[0].id === players[1].id
  ) {
    throw new Error("Oyuncu bilgileri gecersiz");
  }

  const startingPlayerIndex = Math.floor(random() * players.length);
  const gamePlayers = players.map((player) => ({ ...player }));
  const questions =
    mode === "trivia"
      ? shuffle(QUESTION_BANK[category], random).map((question) => {
          const options = shuffle(
            question.options.map((text, index) => ({ text, index })),
            random,
          );
          return {
            ...question,
            options: options.map((option) => option.text),
            answerIndex: options.findIndex(
              (option) => option.index === question.answerIndex,
            ),
          };
        })
      : mode === "estimate"
        ? shuffle(ESTIMATE_QUESTION_BANK[category], random)
      : [];

  return {
    id,
    mode,
    category,
    players: gamePlayers,
    status: "playing",
    phase: "playing",
    turn: null,
    startingPlayerIndex,
    board: null,
    answers: ["trivia", "estimate"].includes(mode) ? {} : null,
    scores: Object.fromEntries(gamePlayers.map((player) => [player.id, 0])),
    correctAnswers: Object.fromEntries(
      gamePlayers.map((player) => [player.id, 0]),
    ),
    winnerId: null,
    questions,
    roundCount: questions.length,
    roundIndex: 0,
    lastAnswer: null,
  };
}

export function submitTriviaAnswer(
  match,
  playerId,
  answerIndex,
  remainingMs = 0,
  answerTimeoutMs = 20_000,
) {
  if (match.mode !== "trivia") throw new Error("Bu oyun bilgi duellosu degil");
  if (match.status !== "playing" || match.phase !== "playing") {
    throw new Error("Soru cevaplamaya kapandi");
  }
  if (!match.players.some((player) => player.id === playerId)) {
    throw new Error("Oyuncu bulunamadi");
  }
  if (match.answers[playerId]) throw new Error("Bu soruyu zaten cevapladin");

  const question = match.questions[match.roundIndex];
  if (
    !Number.isInteger(answerIndex) ||
    answerIndex < 0 ||
    answerIndex >= question.options.length
  ) {
    throw new Error("Cevap secimi gecersiz");
  }

  const correct = answerIndex === question.answerIndex;
  const answers = {
    ...match.answers,
    [playerId]: { selectedIndex: answerIndex, correct },
  };
  if (!correct) {
    const allAnswered = match.players.every((player) => answers[player.id]);
    if (!allAnswered) {
      return {
        match: { ...match, answers },
        result: {
          playerId,
          selectedIndex: answerIndex,
          correct: false,
          timedOut: false,
          points: 0,
        },
      };
    }

    const result = {
      playerId: null,
      winnerId: null,
      selectedIndex: null,
      correctIndex: question.answerIndex,
      correct: false,
      timedOut: false,
      points: 0,
      speedBonus: 0,
    };
    return {
      match: { ...match, answers, phase: "revealing", lastAnswer: result },
      result,
    };
  }

  const safeTimeoutMs =
    Number.isFinite(answerTimeoutMs) && answerTimeoutMs > 0
      ? answerTimeoutMs
      : 20_000;
  const safeRemainingMs = Number.isFinite(remainingMs)
    ? Math.max(0, Math.min(remainingMs, safeTimeoutMs))
    : 0;
  const speedBonus = Math.floor((safeRemainingMs / safeTimeoutMs) * 100);
  const points = 100 + speedBonus;
  const scores = { ...match.scores, [playerId]: match.scores[playerId] + points };
  const correctAnswers = {
    ...match.correctAnswers,
    [playerId]: match.correctAnswers[playerId] + 1,
  };
  const result = {
    playerId,
    winnerId: playerId,
    selectedIndex: answerIndex,
    correctIndex: question.answerIndex,
    correct: true,
    timedOut: false,
    points,
    speedBonus,
  };

  return {
    match: {
      ...match,
      answers,
      scores,
      correctAnswers,
      phase: "revealing",
      lastAnswer: result,
    },
    result,
  };
}

export function submitEstimate(match, playerId, guess) {
  if (match.mode !== "estimate") throw new Error("Bu oyun yakin tahmin degil");
  if (match.status !== "playing" || match.phase !== "playing") {
    throw new Error("Soru cevaplamaya kapandi");
  }
  if (!match.players.some((player) => player.id === playerId)) {
    throw new Error("Oyuncu bulunamadi");
  }
  if (Object.hasOwn(match.answers, playerId)) {
    throw new Error("Bu soruyu zaten cevapladin");
  }
  if (
    !Number.isInteger(guess) ||
    guess < 0 ||
    guess > MAX_ESTIMATE
  ) {
    throw new Error(`Tahmin 0 ile ${MAX_ESTIMATE} arasinda tam sayi olmali`);
  }

  const question = match.questions[match.roundIndex];
  const answers = { ...match.answers, [playerId]: guess };
  const correct = guess === question.correctAnswer;
  const guesses = Object.fromEntries(
    match.players
      .filter((player) => Object.hasOwn(answers, player.id))
      .map((player) => [player.id, answers[player.id]]),
  );
  const distances = Object.fromEntries(
    Object.entries(guesses).map(([id, value]) => [
      id,
      Math.abs(value - question.correctAnswer),
    ]),
  );

  if (correct) {
    const scores = {
      ...match.scores,
      [playerId]: match.scores[playerId] + ESTIMATE_POINTS_PER_ROUND,
    };
    const correctAnswers = {
      ...match.correctAnswers,
      [playerId]: match.correctAnswers[playerId] + 1,
    };
    const result = {
      playerId,
      winnerId: playerId,
      correct: true,
      exact: true,
      points: ESTIMATE_POINTS_PER_ROUND,
      correctAnswer: question.correctAnswer,
      unit: question.unit,
      guesses,
      distances,
      timedOut: false,
    };
    return {
      match: { ...match, answers, scores, correctAnswers, phase: "revealing", lastAnswer: result },
      result,
    };
  }

  const allAnswered = match.players.every((player) =>
    Object.hasOwn(answers, player.id),
  );
  if (!allAnswered) {
    return {
      match: { ...match, answers },
      result: { playerId, guess, correct: false, points: 0, waiting: true },
    };
  }

  const [first, second] = match.players;
  const firstDistance = distances[first.id];
  const secondDistance = distances[second.id];
  const winnerId =
    firstDistance === secondDistance
      ? null
      : firstDistance < secondDistance
        ? first.id
        : second.id;
  const scores = winnerId
    ? {
        ...match.scores,
        [winnerId]:
          match.scores[winnerId] + ESTIMATE_POINTS_PER_ROUND,
      }
    : match.scores;
  const result = {
    playerId,
    winnerId,
    correct: false,
    exact: false,
    tied: winnerId === null,
    points: winnerId ? ESTIMATE_POINTS_PER_ROUND : 0,
    correctAnswer: question.correctAnswer,
    unit: question.unit,
    guesses,
    distances,
    timedOut: false,
  };
  return {
    match: { ...match, answers, scores, phase: "revealing", lastAnswer: result },
    result,
  };
}

export function expireEstimateRound(match) {
  if (match.mode !== "estimate") throw new Error("Bu oyun yakin tahmin degil");
  if (match.status !== "playing" || match.phase !== "playing") {
    throw new Error("Soru cevaplama suresi aktif degil");
  }

  const question = match.questions[match.roundIndex];
  const answers = match.answers ?? {};
  const guesses = Object.fromEntries(
    match.players
      .filter((player) => Object.hasOwn(answers, player.id))
      .map((player) => [player.id, answers[player.id]]),
  );
  const distances = Object.fromEntries(
    Object.entries(guesses).map(([id, value]) => [
      id,
      Math.abs(value - question.correctAnswer),
    ]),
  );
  const answeredPlayers = Object.keys(guesses);
  const winnerId = answeredPlayers.length === 1 ? answeredPlayers[0] : null;
  const points = winnerId ? ESTIMATE_POINTS_PER_ROUND : 0;
  const scores = winnerId
    ? { ...match.scores, [winnerId]: match.scores[winnerId] + points }
    : match.scores;
  const result = {
    winnerId,
    correct: false,
    exact: false,
    tied: false,
    points,
    correctAnswer: question.correctAnswer,
    unit: question.unit,
    guesses,
    distances,
    timedOut: true,
  };
  return {
    match: { ...match, scores, phase: "revealing", lastAnswer: result },
    result,
  };
}

export function expireTriviaRound(match) {
  if (match.mode !== "trivia") throw new Error("Bu oyun bilgi duellosu degil");
  if (match.status !== "playing" || match.phase !== "playing") {
    throw new Error("Soru cevaplama suresi aktif degil");
  }

  const result = {
    playerId: null,
    winnerId: null,
    selectedIndex: null,
    correctIndex: match.questions[match.roundIndex].answerIndex,
    correct: false,
    timedOut: true,
    points: 0,
    speedBonus: 0,
  };
  return {
    match: { ...match, phase: "revealing", lastAnswer: result },
    result,
  };
}

export function advanceTrivia(match) {
  if (!["trivia", "estimate"].includes(match.mode) || match.phase !== "revealing") {
    throw new Error("Sonraki soruya gecilemiyor");
  }

  if (match.roundIndex === match.questions.length - 1) {
    const [first, second] = match.players;
    const winnerId =
      match.scores[first.id] === match.scores[second.id]
        ? null
        : match.scores[first.id] > match.scores[second.id]
          ? first.id
          : second.id;
    return { ...match, status: "finished", phase: "finished", turn: null, winnerId };
  }

  const roundIndex = match.roundIndex + 1;
  return {
    ...match,
    roundIndex,
    phase: "playing",
    turn: null,
    answers: {},
    lastAnswer: null,
  };
}

export function getPublicMatch(match) {
  const { questions, answers, ...publicMatch } = match;
  const currentQuestion = questions?.[match.roundIndex];
  const question = match.status !== "playing" || !currentQuestion
    ? null
    : match.mode === "trivia"
      ? {
        text: questions[match.roundIndex].text,
        options: questions[match.roundIndex].options,
      }
      : match.mode === "estimate"
        ? {
            text: currentQuestion.text,
            unit: currentQuestion.unit,
          }
        : null;

  return {
    ...publicMatch,
    question,
    ...(answers ? { answeredPlayers: Object.keys(answers) } : {}),
  };
}

