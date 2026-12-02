import { readFileSync } from "fs";
import path from "path";

let cached = null;

const BOOK_ALIASES = {
  gen: "Genesis",
  genesis: "Genesis",
  ex: "Exodus",
  exo: "Exodus",
  exod: "Exodus",
  exodus: "Exodus",
  lev: "Leviticus",
  leviticus: "Leviticus",
  num: "Numbers",
  numbers: "Numbers",
  deut: "Deuteronomy",
  deuteronomy: "Deuteronomy",
  josh: "Joshua",
  joshua: "Joshua",
  judg: "Judges",
  judges: "Judges",
  ruth: "Ruth",
  "1sam": "1 Samuel",
  "1 samuel": "1 Samuel",
  "1sa": "1 Samuel",
  "2sam": "2 Samuel",
  "2 samuel": "2 Samuel",
  "2sa": "2 Samuel",
  "1kgs": "1 Kings",
  "1 kings": "1 Kings",
  "1ki": "1 Kings",
  "2kgs": "2 Kings",
  "2 kings": "2 Kings",
  "2ki": "2 Kings",
  "1chr": "1 Chronicles",
  "1 chronicles": "1 Chronicles",
  "1ch": "1 Chronicles",
  "2chr": "2 Chronicles",
  "2 chronicles": "2 Chronicles",
  "2ch": "2 Chronicles",
  ezra: "Ezra",
  neh: "Nehemiah",
  nehemiah: "Nehemiah",
  esth: "Esther",
  esther: "Esther",
  job: "Job",
  ps: "Psalms",
  psa: "Psalms",
  psalm: "Psalms",
  psalms: "Psalms",
  prov: "Proverbs",
  proverb: "Proverbs",
  proverbs: "Proverbs",
  eccl: "Ecclesiastes",
  ecc: "Ecclesiastes",
  ecclesiastes: "Ecclesiastes",
  song: "Song of Solomon",
  songs: "Song of Solomon",
  "song of solomon": "Song of Solomon",
  "song of songs": "Song of Solomon",
  sos: "Song of Solomon",
  isa: "Isaiah",
  isaiah: "Isaiah",
  jer: "Jeremiah",
  jeremiah: "Jeremiah",
  lam: "Lamentations",
  lamentations: "Lamentations",
  ezek: "Ezekiel",
  eze: "Ezekiel",
  ezekiel: "Ezekiel",
  dan: "Daniel",
  daniel: "Daniel",
  hos: "Hosea",
  hosea: "Hosea",
  joel: "Joel",
  amos: "Amos",
  obad: "Obadiah",
  obadiah: "Obadiah",
  jona: "Jonah",
  jonah: "Jonah",
  mic: "Micah",
  micah: "Micah",
  nah: "Nahum",
  nahum: "Nahum",
  hab: "Habakkuk",
  habakkuk: "Habakkuk",
  zeph: "Zephaniah",
  zephaniah: "Zephaniah",
  hag: "Haggai",
  haggai: "Haggai",
  zech: "Zechariah",
  zechariah: "Zechariah",
  mal: "Malachi",
  malachi: "Malachi",
  matt: "Matthew",
  mat: "Matthew",
  matthew: "Matthew",
  mark: "Mark",
  mrk: "Mark",
  luke: "Luke",
  luk: "Luke",
  john: "John",
  jn: "John",
  joh: "John",
  acts: "Acts",
  act: "Acts",
  rom: "Romans",
  romans: "Romans",
  "1cor": "1 Corinthians",
  "1 corinthians": "1 Corinthians",
  "1co": "1 Corinthians",
  "2cor": "2 Corinthians",
  "2 corinthians": "2 Corinthians",
  "2co": "2 Corinthians",
  gal: "Galatians",
  galatians: "Galatians",
  eph: "Ephesians",
  ephesians: "Ephesians",
  phil: "Philippians",
  php: "Philippians",
  philippians: "Philippians",
  col: "Colossians",
  colossians: "Colossians",
  "1thess": "1 Thessalonians",
  "1 thessalonians": "1 Thessalonians",
  "1th": "1 Thessalonians",
  "2thess": "2 Thessalonians",
  "2 thessalonians": "2 Thessalonians",
  "2th": "2 Thessalonians",
  "1tim": "1 Timothy",
  "1 timothy": "1 Timothy",
  "1ti": "1 Timothy",
  "2tim": "2 Timothy",
  "2 timothy": "2 Timothy",
  "2ti": "2 Timothy",
  titus: "Titus",
  tit: "Titus",
  phlm: "Philemon",
  philemon: "Philemon",
  heb: "Hebrews",
  hebrews: "Hebrews",
  jas: "James",
  james: "James",
  "1pet": "1 Peter",
  "1 peter": "1 Peter",
  "1pe": "1 Peter",
  "2pet": "2 Peter",
  "2 peter": "2 Peter",
  "2pe": "2 Peter",
  "1john": "1 John",
  "1 john": "1 John",
  "1jn": "1 John",
  "2john": "2 John",
  "2 john": "2 John",
  "2jn": "2 John",
  "3john": "3 John",
  "3 john": "3 John",
  "3jn": "3 John",
  jude: "Jude",
  rev: "Revelation",
  revelation: "Revelation",
  re: "Revelation",
};

function loadBible() {
  if (cached) return cached;
  const filePath = path.join(process.cwd(), "data", "bible-tlb.json");
  cached = JSON.parse(readFileSync(filePath, "utf8"));
  return cached;
}

function normalizeBookKey(input = "") {
  return String(input)
    .trim()
    .toLowerCase()
    .replace(/\./g, "")
    .replace(/\s+/g, " ");
}

export function resolveBookName(input = "") {
  const bible = loadBible();
  const key = normalizeBookKey(input);
  if (!key) return null;

  if (BOOK_ALIASES[key]) return BOOK_ALIASES[key];

  const compact = key.replace(/\s+/g, "");
  if (BOOK_ALIASES[compact]) return BOOK_ALIASES[compact];

  const exact = bible.bookNames.find(
    (name) => normalizeBookKey(name) === key || normalizeBookKey(name).replace(/\s+/g, "") === compact
  );
  return exact || null;
}

export function parseBibleReference(input = "") {
  const raw = String(input)
    .trim()
    .replace(/\s+/g, " ")
    .replace(/\s*:\s*/g, ":")
    .replace(/\s*-\s*/g, "-");

  if (!raw) return null;

  const match = raw.match(
    /^((?:\d\s+)?[A-Za-z]+(?:\s+[A-Za-z]+)*)\s+(\d+)(?::(\d+)(?:-(\d+))?)?$/i
  );
  if (!match) return null;

  const book = resolveBookName(match[1]);
  if (!book) return null;

  const chapter = Number(match[2]);
  if (!Number.isFinite(chapter) || chapter < 1) return null;

  const verseStart = match[3] ? Number(match[3]) : null;
  const verseEnd = match[4] ? Number(match[4]) : verseStart;

  if (verseStart != null && (!Number.isFinite(verseStart) || verseStart < 1)) {
    return null;
  }
  if (
    verseEnd != null &&
    (!Number.isFinite(verseEnd) || verseEnd < verseStart)
  ) {
    return null;
  }

  return { book, chapter, verseStart, verseEnd };
}

export function lookupBibleReference(input = "") {
  const bible = loadBible();
  const parsed = parseBibleReference(input);
  if (!parsed) {
    return {
      error:
        "Could not parse reference. Try John 3:16 or Psalms 3:4-5.",
    };
  }

  const bookData = bible.books[parsed.book];
  if (!bookData) {
    return { error: `Book not found: ${parsed.book}` };
  }

  const chapterData = bookData[String(parsed.chapter)];
  if (!chapterData) {
    return {
      error: `${parsed.book} chapter ${parsed.chapter} was not found.`,
    };
  }

  const verseNumbers = Object.keys(chapterData)
    .map(Number)
    .sort((a, b) => a - b);

  let start = parsed.verseStart;
  let end = parsed.verseEnd;

  // Chapter-only reference: return the whole chapter
  if (start == null) {
    start = verseNumbers[0];
    end = verseNumbers[verseNumbers.length - 1];
  }

  const selected = [];
  for (let n = start; n <= end; n += 1) {
    const text = chapterData[String(n)];
    if (text) selected.push({ verse: n, text });
  }

  if (!selected.length) {
    return {
      error: `No verses found for ${parsed.book} ${parsed.chapter}:${start}${
        end !== start ? `-${end}` : ""
      }.`,
    };
  }

  const reference =
    start === end
      ? `${parsed.book} ${parsed.chapter}:${start}`
      : `${parsed.book} ${parsed.chapter}:${start}-${end}`;

  return {
    reference,
    text: selected.map((item) => item.text).join(" ").replace(/\s+/g, " ").trim(),
    translation: bible.translation || "The Living Bible (TLB)",
    translationShort: bible.translationShort || "TLB",
    verses: selected,
  };
}

export function getBibleMeta() {
  const bible = loadBible();
  return {
    translation: bible.translation,
    translationShort: bible.translationShort,
    source: bible.source,
    bookNames: bible.bookNames,
  };
}
