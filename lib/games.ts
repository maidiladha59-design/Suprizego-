import type { SgIconName } from "@/components/ui/sg-icons";
import { PLANS } from "./plans";

export const GAME_TYPES = [
  "kuis",
  "jujur",
  "susun",
  "rencana",
  "kartu",
  "gosok",
  "roda",
  "pasangan",
  "tangkap",
  "ketuk",
  "kata",
  "angka",
  "sepaham",
  "puzzle",
] as const;
export type GameType = (typeof GAME_TYPES)[number];

export const MAX_QUESTIONS = 5;
export const MIN_CHOICES = 2;
export const MAX_CHOICES = 4;
export const MIN_PHOTOS_FOR_GAME = 2;
export const MAX_GAME_PHOTOS = 4;
export const MAX_QUESTION_LENGTH = 90;
export const MAX_CHOICE_LENGTH = 40;
export const MAX_STATEMENT_LENGTH = 90;
export const MAX_PROMPT_LENGTH = 100;
export const MIN_CARDS = 2;
export const MAX_CARDS = 4;
export const MIN_SEGMENTS = 3;
export const MAX_SEGMENTS = 6;
export const MAX_SEGMENT_LENGTH = 24;
export const MAX_SECRET_LENGTH = 140;
export const MIN_WORD_LENGTH = 3;
export const MAX_WORD_LENGTH = 10;
export const MAX_HINT_LENGTH = 60;
export const MAX_AGREE_ITEMS = 4;
export const MAX_GAMES = Math.max(...PLANS.map((plan) => plan.gameLimit));

export type QuizChoice = {
  id: string;
  text: string;
  correct: boolean;
};

export type QuizQuestion = {
  id: string;
  text: string;
  choices: QuizChoice[];
};

export type QuizGame = {
  id: string;
  type: "kuis";
  questions: QuizQuestion[];
};

export type TruthGame = {
  id: string;
  type: "jujur";
  prompt: string;
  statements: string[];
  lieIndex: number;
};

export type PhotoGame = {
  id: string;
  type: "susun";
};

export type PlanGame = {
  id: string;
  type: "rencana";
  prompt: string;
  choices: string[];
};

export type CardGame = { id: string; type: "kartu"; prompt: string; messages: string[] };
export type ScratchGame = { id: string; type: "gosok"; prompt: string; secret: string };
export type WheelGame = { id: string; type: "roda"; prompt: string; segments: string[] };
export type MemoryGame = { id: string; type: "pasangan" };
export type CatchGame = { id: string; type: "tangkap" };
export type TapGame = { id: string; type: "ketuk" };
export type WordGame = { id: string; type: "kata"; word: string; hint: string };
export type NumberGame = { id: string; type: "angka"; prompt: string; answer: number };
export type AgreeItem = { id: string; a: string; b: string; pick: 0 | 1 };
export type AgreeGame = { id: string; type: "sepaham"; items: AgreeItem[] };
export type PuzzleGame = { id: string; type: "puzzle" };

export type ExtraGame =
  | CardGame
  | ScratchGame
  | WheelGame
  | MemoryGame
  | CatchGame
  | TapGame
  | WordGame
  | NumberGame
  | AgreeGame
  | PuzzleGame;

export type Game = QuizGame | TruthGame | PhotoGame | PlanGame | ExtraGame;

export function isExtraGame(game: Game): game is ExtraGame {
  return (
    game.type !== "kuis" &&
    game.type !== "jujur" &&
    game.type !== "susun" &&
    game.type !== "rencana"
  );
}

export function getMinPhotos(type: GameType) {
  return type === "susun" ? MIN_PHOTOS_FOR_GAME : type === "puzzle" ? 1 : 0;
}

type GameMeta = { icon: SgIconName; label: string; description: string; addDescription: string };

export const GAME_META: Record<GameType, GameMeta> = {
  kuis: {
    icon: "bulb",
    label: "Kuis Kenal Aku",
    description: "Kamu yang nulis pertanyaan soal dirimu. Dia yang nebak, skornya muncul untuknya.",
    addDescription: "Pertanyaan receh soal kamu, dia yang jawab.",
  },
  jujur: {
    icon: "search",
    label: "Dua Jujur Satu Bohong",
    description: "Tiga cerita tentang kalian. Satu cuma karangan, dia harus bisa ngebedain.",
    addDescription: "Dua fakta, satu karangan. Dia harus jeli.",
  },
  susun: {
    icon: "frame",
    label: "Susun Foto",
    description: "Dia bakal main urut-urutan foto dari bagian Kenangan.",
    addDescription: "Tambah foto dulu di bagian Foto.",
  },
  rencana: {
    icon: "ticket",
    label: "Rencana Bareng",
    description: "Siapin beberapa pilihan rencana. Dia pilih satu, pilihan itu jadi tiket janji.",
    addDescription: "Dia pilih satu rencana, jadinya tiket janji.",
  },
  kartu: {
    icon: "mail",
    label: "Kartu Rahasia",
    description: "Siapin 2–4 kartu tertutup berisi pesan. Dia cuma boleh buka satu.",
    addDescription: "Dia pilih satu kartu, pesannya terbuka.",
  },
  gosok: {
    icon: "coin",
    label: "Kartu Gosok",
    description: "Pesan rahasia ditutup lapisan perak. Dia harus menggosoknya sampai terbuka.",
    addDescription: "Pesan rahasia yang harus digosok dulu.",
  },
  roda: {
    icon: "wheel",
    label: "Roda Janji",
    description: "Isi 3–6 hadiah atau janji kecil. Dia putar roda, hasilnya jadi janjimu.",
    addDescription: "Putar roda, dapat janji dari kamu.",
  },
  pasangan: {
    icon: "cards",
    label: "Cocokkan Kartu",
    description: "Permainan memori: buka dua kartu, cari pasangan yang sama. Tanpa isian.",
    addDescription: "Game memori seru, tanpa isian.",
  },
  tangkap: {
    icon: "heart",
    label: "Tangkap Hati",
    description: "Hati berjatuhan, dia harus menangkap sebanyak mungkin dalam 20 detik. Tanpa isian.",
    addDescription: "Tap hati yang jatuh, hindari yang patah.",
  },
  ketuk: {
    icon: "bolt",
    label: "Ketuk Cinta",
    description: "Seberapa cepat dia mengetuk dalam 10 detik? Tanpa isian.",
    addDescription: "Adu cepat ketuk 10 detik.",
  },
  kata: {
    icon: "abc",
    label: "Teka-Teki Kata",
    description: "Kamu tulis satu kata rahasia dan petunjuknya. Dia tebak huruf demi huruf.",
    addDescription: "Tebak kata rahasia dengan petunjuk.",
  },
  angka: {
    icon: "hash",
    label: "Tebak Angka",
    description: "Kamu tentukan satu angka (1–999). Dia menebak dengan petunjuk lebih tinggi atau rendah.",
    addDescription: "Tebak angka spesial dengan petunjuk.",
  },
  sepaham: {
    icon: "match",
    label: "Kita Sepaham?",
    description: "Pilihan A atau B soal selera. Cocok nggak jawabanmu dan jawabannya?",
    addDescription: "A atau B, cocok nggak jawaban kalian?",
  },
  puzzle: {
    icon: "puzzle",
    label: "Puzzle Foto",
    description: "Foto pertamamu dipecah jadi 9 kotak geser. Dia harus menyusunnya kembali.",
    addDescription: "Tambah foto dulu di bagian Foto.",
  },
};

function fallbackId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function makeId() {
  return globalThis.crypto?.randomUUID?.() ?? fallbackId();
}

function readId(value: unknown) {
  return typeof value === "string" && value.trim() ? value.slice(0, 64) : makeId();
}

function readText(value: unknown, max: number) {
  return typeof value === "string" ? value.slice(0, max) : "";
}

export function createChoice(correct = false): QuizChoice {
  return { id: makeId(), text: "", correct };
}

export function createQuizQuestion(): QuizQuestion {
  return {
    id: makeId(),
    text: "",
    choices: [createChoice(true), createChoice(), createChoice()],
  };
}

export function createGame(type: GameType): Game {
  switch (type) {
    case "kuis":
      return { id: makeId(), type, questions: [createQuizQuestion()] };
    case "jujur":
      return {
        id: makeId(),
        type,
        prompt: "Mana yang bohong?",
        statements: ["", "", ""],
        lieIndex: 0,
      };
    case "susun":
      return { id: makeId(), type };
    case "rencana":
      return {
        id: makeId(),
        type,
        prompt: "",
        choices: ["", "", ""],
      };
    case "kartu":
      return { id: makeId(), type, prompt: "Pilih satu kartu rahasia", messages: ["", "", ""] };
    case "gosok":
      return { id: makeId(), type, prompt: "Gosok untuk buka kejutan", secret: "" };
    case "roda":
      return { id: makeId(), type, prompt: "Putar rodanya!", segments: ["", "", "", ""] };
    case "kata":
      return { id: makeId(), type, word: "", hint: "" };
    case "angka":
      return { id: makeId(), type, prompt: "Tebak angka favoritku", answer: 0 };
    case "sepaham":
      return { id: makeId(), type, items: [createAgreeItem()] };
    case "pasangan":
    case "tangkap":
    case "ketuk":
    case "puzzle":
      return { id: makeId(), type };
  }
}

export function createAgreeItem(): AgreeItem {
  return { id: makeId(), a: "", b: "", pick: 0 };
}

function normalizeChoice(value: unknown): QuizChoice | null {
  if (!value || typeof value !== "object") return null;
  const source = value as Record<string, unknown>;
  return {
    id: readId(source.id),
    text: readText(source.text, MAX_CHOICE_LENGTH),
    correct: source.correct === true,
  };
}

function normalizeQuestion(value: unknown): QuizQuestion | null {
  if (!value || typeof value !== "object") return null;
  const source = value as Record<string, unknown>;
  const rawChoices = Array.isArray(source.choices)
    ? source.choices
        .map(normalizeChoice)
        .filter((choice): choice is QuizChoice => choice !== null)
        .slice(0, MAX_CHOICES)
    : [];

  const choices = rawChoices.length > 0 ? rawChoices : [createChoice(true)];
  while (choices.length < MIN_CHOICES) choices.push(createChoice());

  let seenCorrect = false;
  const fixed = choices.map((choice) => {
    if (!choice.correct) return choice;
    if (seenCorrect) return { ...choice, correct: false };
    seenCorrect = true;
    return choice;
  });
  if (!seenCorrect) fixed[0] = { ...fixed[0]!, correct: true };

  return {
    id: readId(source.id),
    text: readText(source.text, MAX_QUESTION_LENGTH),
    choices: fixed,
  };
}

function normalizeQuiz(value: Record<string, unknown>): QuizGame {
  const rawQuestions = Array.isArray(value.questions)
    ? value.questions
        .map(normalizeQuestion)
        .filter((question): question is QuizQuestion => question !== null)
        .slice(0, MAX_QUESTIONS)
    : [];

  return {
    id: readId(value.id),
    type: "kuis",
    questions: rawQuestions.length > 0 ? rawQuestions : [createQuizQuestion()],
  };
}

function normalizeTruth(value: Record<string, unknown>): TruthGame {
  const statements = Array.isArray(value.statements)
    ? value.statements
        .filter((item): item is string => typeof item === "string")
        .slice(0, 3)
        .map((item) => item.slice(0, MAX_STATEMENT_LENGTH))
    : [];
  while (statements.length < 3) statements.push("");

  const lie =
    typeof value.lieIndex === "number" && value.lieIndex >= 0 && value.lieIndex <= 2
      ? Math.trunc(value.lieIndex)
      : 0;

  return {
    id: readId(value.id),
    type: "jujur",
    prompt: readText(value.prompt, MAX_PROMPT_LENGTH) || "Mana yang bohong?",
    statements,
    lieIndex: lie,
  };
}

function normalizePlan(value: Record<string, unknown>): PlanGame {
  const choices = Array.isArray(value.choices)
    ? value.choices
        .filter((item): item is string => typeof item === "string")
        .slice(0, MAX_CHOICES)
        .map((item) => item.slice(0, MAX_CHOICE_LENGTH))
    : [];
  while (choices.length < MIN_CHOICES) choices.push("");

  return {
    id: readId(value.id),
    type: "rencana",
    prompt: readText(value.prompt, MAX_PROMPT_LENGTH),
    choices,
  };
}

function readList(value: unknown, max: number, length: number, min: number) {
  const list = Array.isArray(value)
    ? value
        .filter((item): item is string => typeof item === "string")
        .slice(0, max)
        .map((item) => item.slice(0, length))
    : [];
  while (list.length < min) list.push("");
  return list;
}

export function cleanWord(value: unknown) {
  return typeof value === "string"
    ? value.toUpperCase().replace(/[^A-Z]/g, "").slice(0, MAX_WORD_LENGTH)
    : "";
}

export function cleanAnswer(value: unknown) {
  const n = typeof value === "number" ? value : typeof value === "string" ? Number(value) : NaN;
  return Number.isFinite(n) && n >= 1 && n <= 999 ? Math.trunc(n) : 0;
}

function normalizeAgree(value: Record<string, unknown>): AgreeGame {
  const items = Array.isArray(value.items)
    ? value.items
        .filter((item): item is Record<string, unknown> => !!item && typeof item === "object")
        .slice(0, MAX_AGREE_ITEMS)
        .map((item) => ({
          id: readId(item.id),
          a: readText(item.a, MAX_CHOICE_LENGTH),
          b: readText(item.b, MAX_CHOICE_LENGTH),
          pick: item.pick === 1 ? (1 as const) : (0 as const),
        }))
    : [];
  return {
    id: readId(value.id),
    type: "sepaham",
    items: items.length > 0 ? items : [createAgreeItem()],
  };
}

function normalizeOne(type: GameType, source: Record<string, unknown>): Game {
  const id = readId(source.id);
  switch (type) {
    case "kuis":
      return normalizeQuiz(source);
    case "jujur":
      return normalizeTruth(source);
    case "rencana":
      return normalizePlan(source);
    case "susun":
    case "pasangan":
    case "tangkap":
    case "ketuk":
    case "puzzle":
      return { id, type };
    case "kartu":
      return {
        id,
        type,
        prompt: readText(source.prompt, MAX_PROMPT_LENGTH),
        messages: readList(source.messages, MAX_CARDS, MAX_STATEMENT_LENGTH, MIN_CARDS),
      };
    case "gosok":
      return {
        id,
        type,
        prompt: readText(source.prompt, MAX_PROMPT_LENGTH),
        secret: readText(source.secret, MAX_SECRET_LENGTH),
      };
    case "roda":
      return {
        id,
        type,
        prompt: readText(source.prompt, MAX_PROMPT_LENGTH),
        segments: readList(source.segments, MAX_SEGMENTS, MAX_SEGMENT_LENGTH, MIN_SEGMENTS),
      };
    case "kata":
      return {
        id,
        type,
        word: cleanWord(source.word),
        hint: readText(source.hint, MAX_HINT_LENGTH),
      };
    case "angka":
      return {
        id,
        type,
        prompt: readText(source.prompt, MAX_PROMPT_LENGTH),
        answer: cleanAnswer(source.answer),
      };
    case "sepaham":
      return normalizeAgree(source);
  }
}

export function normalizeGames(value: unknown, gameLimit = MAX_GAMES): Game[] {
  if (!Array.isArray(value)) return [];
  const maxGames = Math.max(0, Math.min(MAX_GAMES, Math.floor(gameLimit)));
  if (maxGames === 0) return [];

  const games: Game[] = [];
  const seen = new Set<GameType>();

  for (const item of value) {
    if (!item || typeof item !== "object") continue;
    const source = item as Record<string, unknown>;
    const type = source.type;
    if (typeof type !== "string" || !(GAME_TYPES as readonly string[]).includes(type)) continue;
    const gameType = type as GameType;
    if (seen.has(gameType)) continue;
    seen.add(gameType);
    games.push(normalizeOne(gameType, source));
    if (games.length >= maxGames) break;
  }

  return games;
}

export function getQuizQuestions(game: QuizGame): QuizQuestion[] {
  return game.questions
    .map((question) => {
      let seenCorrect = false;
      const choices = question.choices
        .filter((choice) => choice.text.trim().length > 0)
        .map((choice) => {
          if (!choice.correct) return choice;
          if (seenCorrect) return { ...choice, correct: false };
          seenCorrect = true;
          return choice;
        });
      return { ...question, choices };
    })
    .filter(
      (question) =>
        question.text.trim().length > 0 &&
        question.choices.length >= MIN_CHOICES &&
        question.choices.some((choice) => choice.correct),
    );
}

export function getTruthStatements(game: TruthGame): string[] {
  return game.statements.slice(0, 3).map((statement) => statement.trim());
}

export function getPlanChoices(game: PlanGame): string[] {
  return game.choices.map((choice) => choice.trim()).filter(Boolean);
}

export function getAgreeItems(game: AgreeGame): AgreeItem[] {
  return game.items.filter((item) => item.a.trim() && item.b.trim());
}

export function isPlayableGame(game: Game, photoCount: number) {
  switch (game.type) {
    case "kuis":
      return getQuizQuestions(game).length > 0;
    case "jujur":
      return getTruthStatements(game).every(Boolean);
    case "susun":
      return photoCount >= MIN_PHOTOS_FOR_GAME;
    case "rencana":
      return getPlanChoices(game).length >= MIN_CHOICES;
    case "kartu":
      return game.messages.filter((m) => m.trim()).length >= MIN_CARDS;
    case "gosok":
      return game.secret.trim().length > 0;
    case "roda":
      return game.segments.filter((m) => m.trim()).length >= MIN_SEGMENTS;
    case "kata":
      return game.word.length >= MIN_WORD_LENGTH;
    case "angka":
      return game.answer >= 1;
    case "sepaham":
      return getAgreeItems(game).length > 0;
    case "puzzle":
      return photoCount >= 1;
    case "pasangan":
    case "tangkap":
    case "ketuk":
      return true;
  }
}

export function getPlayableGames(
  games: Game[],
  photoCount: number,
  gameLimit = MAX_GAMES,
): Game[] {
  const maxGames = Math.max(0, Math.min(MAX_GAMES, Math.floor(gameLimit)));
  return games
    .filter((game) => isPlayableGame(game, photoCount))
    .slice(0, maxGames);
}
