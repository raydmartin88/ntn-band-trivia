// Marks every song in rays_picks.txt as a Rays Pick, adding any the bank is missing.
const fs = require("fs");
const { ARTISTS, shuffle, sleep, search, usable, plain, baseTitle, makeSong, loadBank, saveBank } = require("./build_songs.js");

function readPicks() {
  let cat = "Classic Rock";
  const picks = [];
  for (const raw of fs.readFileSync("rays_picks.txt", "utf8").split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    if (/^\[.*\]$/.test(line)) { cat = line.slice(1, -1); continue; }
    const cut = line.indexOf(" - ");
    if (cut > 0) picks.push({ artist: line.slice(0, cut).trim(), song: line.slice(cut + 3).trim(), cat });
  }
  return picks;
}

// "Tom Petty" should match "Tom Petty & The Heartbreakers", and the reverse.
const sameArtist = (a, b) => plain(a).includes(plain(b)) || plain(b).includes(plain(a));
const words = s => baseTitle(s.replace(/^\s*\([^)]*\)\s*/, ""));
const sameSong = (a, b) => baseTitle(a) === baseTitle(b) || words(a) === words(b);

async function main() {
  const bank = loadBank();
  bank.forEach(t => { delete t.ray; });
  const catOf = {};
  for (const [cat, names] of Object.entries(ARTISTS)) names.forEach(n => { catOf[plain(n)] = cat; });
  let id = Math.max(...bank.map(t => t.id)) + 1;
  let had = 0, added = 0;
  const missing = [];

  for (const pick of readPicks()) {
    const known = bank.find(t => sameArtist(t.artist, pick.artist) && sameSong(t.song, pick.song));
    if (known) { known.ray = true; had++; continue; }
    try {
      const found = (await search(`${pick.artist} ${pick.song}`, "&limit=50"))
        .filter(t => usable(t) && sameArtist(t.artistName, pick.artist) && sameSong(t.trackName, pick.song))[0];
      if (found) {
        const cat = catOf[plain(found.artistName)] || pick.cat;
        const others = [...new Set(bank.filter(t => t.cat === cat && !sameArtist(t.artist, found.artistName)).map(t => t.artist))];
        bank.push({ ...makeSong(found, cat, id++, shuffle(others).slice(0, 3)), ray: true });
        added++;
      } else missing.push(`${pick.artist} - ${pick.song}`);
    } catch (err) {
      missing.push(`${pick.artist} - ${pick.song} (${err.message})`);
    }
    await sleep(3200);
  }

  saveBank(bank);
  console.log(`Rays Picks: ${had} already in the bank, ${added} added, ${missing.length} not found. Total songs: ${bank.length}`);
  missing.forEach(m => console.log(`  not found: ${m}`));
}

main().catch(err => {
  console.error(err.message);
  process.exit(1);
});
