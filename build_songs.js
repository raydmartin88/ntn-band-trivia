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

async function main() {
  const rawByCat = {};
  const seenTrackKeys = new Set();

  for (const seed of SEEDS) {
    try {
      const url = `https://itunes.apple.com/search?term=${encodeURIComponent(seed.term)}&entity=song&limit=50`;
      const res = await fetch(url);
      const data = await res.json();
      const results = (data.results || []).filter(t => t.previewUrl && t.artistName && t.trackName);

      if (!rawByCat[seed.cat]) rawByCat[seed.cat] = [];
      for (const t of results) {
        const key = `${t.artistName.toLowerCase()}::${t.trackName.toLowerCase()}`;
        if (!seenTrackKeys.has(key)) {
          seenTrackKeys.add(key);
          rawByCat[seed.cat].push(t);
        }
      }
    } catch (err) {
      console.warn(`Failed seed "${seed.term}": ${err.message}`);
    }
    await sleep(250);
  }

  const finalBank = [];
  let idCounter = 1;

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

  const json = JSON.stringify(finalBank, null, 2);
  fs.writeFileSync("songs.json", json + "\n", "utf8");
  fs.writeFileSync("songs.js", `const TRACK_BANK = ${json};\n`, "utf8");
  console.log(`Generated songs.json and songs.js with ${finalBank.length} unique songs.`);
}

main();
