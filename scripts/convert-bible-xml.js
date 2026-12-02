const fs = require("fs");
const path = require("path");

const BOOKS = [
  "Genesis",
  "Exodus",
  "Leviticus",
  "Numbers",
  "Deuteronomy",
  "Joshua",
  "Judges",
  "Ruth",
  "1 Samuel",
  "2 Samuel",
  "1 Kings",
  "2 Kings",
  "1 Chronicles",
  "2 Chronicles",
  "Ezra",
  "Nehemiah",
  "Esther",
  "Job",
  "Psalms",
  "Proverbs",
  "Ecclesiastes",
  "Song of Solomon",
  "Isaiah",
  "Jeremiah",
  "Lamentations",
  "Ezekiel",
  "Daniel",
  "Hosea",
  "Joel",
  "Amos",
  "Obadiah",
  "Jonah",
  "Micah",
  "Nahum",
  "Habakkuk",
  "Zephaniah",
  "Haggai",
  "Zechariah",
  "Malachi",
  "Matthew",
  "Mark",
  "Luke",
  "John",
  "Acts",
  "Romans",
  "1 Corinthians",
  "2 Corinthians",
  "Galatians",
  "Ephesians",
  "Philippians",
  "Colossians",
  "1 Thessalonians",
  "2 Thessalonians",
  "1 Timothy",
  "2 Timothy",
  "Titus",
  "Philemon",
  "Hebrews",
  "James",
  "1 Peter",
  "2 Peter",
  "1 John",
  "2 John",
  "3 John",
  "Jude",
  "Revelation",
];

const xmlPath = path.join(__dirname, "..", "data", "EnglishTLBible.xml");
const outPath = path.join(__dirname, "..", "data", "bible-tlb.json");
const xml = fs.readFileSync(xmlPath, "utf8");

const books = {};
let bookCount = 0;
let verseCount = 0;

const bookRe = /<book number="(\d+)">([\s\S]*?)<\/book>/g;
let bookMatch;
while ((bookMatch = bookRe.exec(xml))) {
  const num = Number(bookMatch[1]);
  const name = BOOKS[num - 1];
  if (!name) continue;
  bookCount += 1;

  const chapters = {};
  const chapterRe = /<chapter number="(\d+)">([\s\S]*?)<\/chapter>/g;
  let chapterMatch;
  const bookBody = bookMatch[2];
  while ((chapterMatch = chapterRe.exec(bookBody))) {
    const chapterNum = chapterMatch[1];
    const verses = {};
    const verseRe = /<verse number="(\d+)">([\s\S]*?)<\/verse>/g;
    let verseMatch;
    while ((verseMatch = verseRe.exec(chapterMatch[2]))) {
      verses[verseMatch[1]] = verseMatch[2].replace(/\s+/g, " ").trim();
      verseCount += 1;
    }
    chapters[chapterNum] = verses;
  }
  books[name] = chapters;
}

const out = {
  translation: "The Living Bible (TLB)",
  translationShort: "TLB",
  source: "Beblia/Holy-Bible-XML-Format EnglishTLBible.xml",
  books,
  bookNames: BOOKS,
};

fs.writeFileSync(outPath, JSON.stringify(out));
console.log(
  JSON.stringify(
    {
      bookCount,
      verseCount,
      bytes: fs.statSync(outPath).size,
      sample: books.John?.["3"]?.["16"] || null,
      psalms: books.Psalms?.["3"]?.["4"] || null,
    },
    null,
    2
  )
);
