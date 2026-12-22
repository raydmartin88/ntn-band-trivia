const fs = require("fs");

const SEEDS = [
  { term: "60s classic rock", cat: "Classic Rock" },
  { term: "70s classic rock", cat: "Classic Rock" },
  { term: "70s arena rock", cat: "Classic Rock" },
  { term: "southern rock hits", cat: "Classic Rock" },
  { term: "blues rock classics", cat: "Classic Rock" },
  { term: "british invasion 60s", cat: "Classic Rock" },
  { term: "70s soft rock", cat: "Classic Rock" },
  { term: "80s hair metal", cat: "80s Rock" },
  { term: "80s arena rock", cat: "80s Rock" },
  { term: "80s pop hits", cat: "80s Rock" },
  { term: "80s new wave", cat: "80s Rock" },
  { term: "80s power ballads", cat: "80s Rock" },
  { term: "80s hard rock", cat: "80s Rock" },
  { term: "80s synth pop", cat: "80s Rock" },
  { term: "90s grunge", cat: "90s/2000s" },
  { term: "90s alternative rock", cat: "90s/2000s" },
  { term: "90s pop punk", cat: "90s/2000s" },
  { term: "2000s alt rock", cat: "90s/2000s" },
  { term: "2000s rock anthems", cat: "90s/2000s" },
  { term: "90s hip hop hits", cat: "90s/2000s" },
  { term: "2000s hip hop hits", cat: "90s/2000s" },
  { term: "90s r&b classics", cat: "90s/2000s" },
  { term: "canadian rock hits", cat: "Canadian Rock" },
  { term: "90s canadian rock", cat: "Canadian Rock" },
  { term: "canadian pop hits", cat: "Canadian Rock" },
  { term: "canadian country", cat: "Canadian Rock" },
  { term: "70s classic country", cat: "Country" },
  { term: "80s country hits", cat: "Country" },
  { term: "90s country hits", cat: "Country" },
  { term: "2000s country hits", cat: "Country" },
  { term: "modern country hits", cat: "Country" },
  { term: "outlaw country", cat: "Country" },
  { term: "motown classics", cat: "Motown" },
  { term: "60s soul hits", cat: "Motown" },
  { term: "70s soul hits", cat: "Motown" },
  { term: "70s funk hits", cat: "Motown" },
  { term: "70s disco hits", cat: "Motown" },
  { term: "50s oldies hits", cat: "Oldies" },
  { term: "60s oldies hits", cat: "Oldies" },
  { term: "60s doo wop", cat: "Oldies" },
  { term: "70s pop classics", cat: "Oldies" },
  { term: "yacht rock hits", cat: "Oldies" }
];

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const sleep = ms => new Promise(r => setTimeout(r, ms));

// Refuse to overwrite the live bank if Apple returned too little to be useful.
const MIN_NEW_SONGS = 500;
const MAX_PER_ARTIST = 8;
const JUNK = /karaoke|tribute|made famous|in the style of|originally performed|cover version|instrumental|backing track|workout|ringtone|lullaby|re-?recorded|\b(19|20)?[5-9]0'?s\b/i;

// Hand-written songs have no previewUrl, so they survive every rebuild.
function loadHandWritten() {
  const src = fs.readFileSync("songs.js", "utf8");
  return new Function(`${src}\nreturn TRACK_BANK;`)().filter(t => !t.previewUrl);
}

function usable(t) {
  if (!t.previewUrl || !t.artistName || !t.trackName) return false;
  if (/["<>]/.test(t.artistName)) return false; // would break the answer buttons
  return !JUNK.test(`${t.artistName} ${t.trackName} `) &&
    !/karaoke|tribute|made famous|in the style of/i.test(t.collectionName || "");
}

// Apple limits searches to roughly 20 a minute, so wait and retry when refused.
async function search(term) {
  const url = `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&entity=song&limit=50`;
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return (await res.json()).results || [];
    } catch (err) {
      if (attempt === 3) throw err;
      await sleep(20000 * attempt);
    }
  }
}

async function main() {
  const handWritten = loadHandWritten();
  const rawByCat = {};
  const perArtist = {};
  const keyOf = (artist, song) => `${artist.toLowerCase()}::${song.toLowerCase()}`;
  const seenTrackKeys = new Set(handWritten.map(t => keyOf(t.artist, t.song)));

  for (const seed of SEEDS) {
    try {
      const results = (await search(seed.term)).filter(usable);

      if (!rawByCat[seed.cat]) rawByCat[seed.cat] = [];
      for (const t of results) {
        const key = keyOf(t.artistName, t.trackName);
        const artist = t.artistName.toLowerCase();
        if (!seenTrackKeys.has(key) && (perArtist[artist] || 0) < MAX_PER_ARTIST) {
          perArtist[artist] = (perArtist[artist] || 0) + 1;
          seenTrackKeys.add(key);
          rawByCat[seed.cat].push(t);
        }
      }
    } catch (err) {
      console.warn(`Failed seed "${seed.term}": ${err.message}`);
    }
    await sleep(3200);
  }

  const finalBank = [...handWritten];
  let idCounter = Math.max(0, ...handWritten.map(t => t.id)) + 1;

  for (const [cat, tracks] of Object.entries(rawByCat)) {
    const uniqueArtists = [...new Set(tracks.map(t => t.artistName))];
    const uniqueSongs = [...new Set(tracks.map(t => t.trackName))];

    for (const t of tracks) {
      const artistDecoys = shuffle(uniqueArtists.filter(a => a !== t.artistName)).slice(0, 3);
      const songDecoys = shuffle(uniqueSongs.filter(s => s !== t.trackName)).slice(0, 3);
      if (artistDecoys.length < 3 || songDecoys.length < 3) continue;

      const year = t.releaseDate ? t.releaseDate.slice(0, 4) : "Unknown";
      const words = t.trackName.split(/\s+/).length;
      finalBank.push({
        id: idCounter++,
        cat,
        artist: t.artistName,
        song: t.trackName,
        options: [t.artistName, ...artistDecoys],
        songOptions: [t.trackName, ...songDecoys],
        clues: [
          `Released in ${year} • Genre: ${t.primaryGenreName || cat}`,
          `Album: "${t.collectionName || "Single"}"`,
          `Title starts with "${t.trackName[0].toUpperCase()}" (${words} word${words === 1 ? "" : "s"})`
        ],
        fact: `"${t.trackName}" by ${t.artistName} (${year}).`,
        previewUrl: t.previewUrl
      });
    }
  }

  const added = finalBank.length - handWritten.length;
  for (const cat of Object.keys(rawByCat)) {
    const list = finalBank.filter(t => t.cat === cat && t.previewUrl);
    console.log(`\n== ${cat}: ${list.length} new ==`);
    shuffle(list).slice(0, 15).forEach(t => console.log(`  ${t.artist} - ${t.song}`));
  }
  if (added < MIN_NEW_SONGS) {
    throw new Error(`Only ${added} new songs found; keeping the existing song bank.`);
  }

  const json = JSON.stringify(finalBank, null, 2);
  fs.writeFileSync("songs.json", json + "\n", "utf8");
  fs.writeFileSync("songs.js", `const TRACK_BANK = ${json};\n`, "utf8");
  console.log(`Generated songs.json and songs.js with ${finalBank.length} songs (${handWritten.length} hand-written, ${added} new).`);
}

main().catch(err => {
  console.error(err.message);
  process.exit(1);
});
