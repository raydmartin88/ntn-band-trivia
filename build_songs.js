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
  { term: "honky tonk classics", cat: "Country" },
  { term: "50s country", cat: "Country" },
  { term: "60s country classics", cat: "Country" },
  { term: "bakersfield sound", cat: "Country" },
  { term: "classic country gold", cat: "Country" },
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

// Well-known artists searched by name. They also decide the category for their songs.
const ARTISTS = {
  "Classic Rock": ["Led Zeppelin", "The Rolling Stones", "The Beatles", "The Who", "Pink Floyd", "Queen", "Eagles", "Fleetwood Mac", "AC/DC", "Aerosmith", "Lynyrd Skynyrd", "Creedence Clearwater Revival", "The Doors", "Jimi Hendrix", "Deep Purple", "Black Sabbath", "Boston", "Kansas", "Styx", "Foreigner", "Journey", "Bad Company", "ZZ Top", "Tom Petty & The Heartbreakers", "Steve Miller Band", "Heart", "KISS", "The Cars", "Cheap Trick", "Thin Lizzy", "David Bowie", "Elton John", "Bruce Springsteen", "Bob Seger", "REO Speedwagon", "Steely Dan", "The Allman Brothers Band", "Jethro Tull", "Supertramp", "Electric Light Orchestra", "Santana", "Meat Loaf", "Dire Straits", "The Clash", "Ted Nugent"],
  "80s Rock": ["Bon Jovi", "Def Leppard", "Guns N' Roses", "Mötley Crüe", "Poison", "Van Halen", "Whitesnake", "Ratt", "Cinderella", "Skid Row", "Warrant", "Twisted Sister", "Quiet Riot", "Scorpions", "Europe", "Ozzy Osbourne", "Iron Maiden", "Judas Priest", "Metallica", "Billy Idol", "Duran Duran", "The Police", "U2", "INXS", "Depeche Mode", "The Cure", "Tears for Fears", "a-ha", "Eurythmics", "Pat Benatar", "Joan Jett & The Blackhearts", "John Mellencamp", "Huey Lewis & The News", "Phil Collins", "Genesis", "Toto", "Night Ranger", "Survivor", "Starship", "Madonna", "Michael Jackson", "Prince", "Cyndi Lauper", "Wham!", "Whitney Houston", "Culture Club"],
  "90s/2000s": ["Nirvana", "Pearl Jam", "Soundgarden", "Alice In Chains", "Stone Temple Pilots", "Foo Fighters", "Red Hot Chili Peppers", "Green Day", "The Offspring", "blink-182", "Weezer", "Oasis", "Radiohead", "R.E.M.", "The Smashing Pumpkins", "Bush", "Live", "Collective Soul", "Goo Goo Dolls", "Matchbox Twenty", "Third Eye Blind", "Counting Crows", "No Doubt", "Sublime", "Rage Against the Machine", "Linkin Park", "Limp Bizkit", "Korn", "System Of A Down", "Creed", "3 Doors Down", "The Killers", "Kings of Leon", "Coldplay", "Fall Out Boy", "My Chemical Romance", "Sum 41", "Evanescence", "Audioslave", "The White Stripes", "Eminem", "50 Cent", "OutKast", "Dr. Dre", "2Pac", "The Notorious B.I.G.", "JAY-Z", "Usher", "TLC", "Destiny's Child", "Backstreet Boys", "*NSYNC", "Britney Spears", "Spice Girls", "Beyoncé"],
  "Canadian Rock": ["The Tragically Hip", "Rush", "Bryan Adams", "Nickelback", "Our Lady Peace", "Barenaked Ladies", "Blue Rodeo", "Alanis Morissette", "The Guess Who", "Bachman-Turner Overdrive", "April Wine", "Triumph", "Loverboy", "Tom Cochrane", "Kim Mitchell", "Trooper", "Great Big Sea", "I Mother Earth", "Big Wreck", "The Tea Party", "Three Days Grace", "Billy Talent", "Simple Plan", "Finger Eleven", "Theory of a Deadman", "Hedley", "Arkells", "Metric", "Arcade Fire", "Neil Young", "Gordon Lightfoot", "Corey Hart", "Glass Tiger", "54-40", "Matthew Good Band", "Sloan", "Avril Lavigne", "Shania Twain", "Sarah McLachlan", "Moist", "The Watchmen", "Honeymoon Suite", "Burton Cummings"],
  "Country": ["Johnny Cash", "Willie Nelson", "Waylon Jennings", "Merle Haggard", "Dolly Parton", "Kenny Rogers", "George Jones", "Hank Williams Jr.", "Alabama", "George Strait", "Garth Brooks", "Alan Jackson", "Brooks & Dunn", "Tim McGraw", "Faith Hill", "Reba McEntire", "Toby Keith", "Kenny Chesney", "Brad Paisley", "Keith Urban", "Rascal Flatts", "Carrie Underwood", "Miranda Lambert", "Blake Shelton", "Luke Bryan", "Jason Aldean", "Eric Church", "Chris Stapleton", "Luke Combs", "Zac Brown Band", "Lady A", "Florida Georgia Line", "Dierks Bentley", "Vince Gill", "Travis Tritt", "Clint Black", "Randy Travis", "The Chicks", "Morgan Wallen", "Hank Williams", "Patsy Cline", "Loretta Lynn", "Tammy Wynette", "Conway Twitty", "Charley Pride", "Buck Owens", "Marty Robbins", "Ernest Tubb", "Lefty Frizzell", "Kitty Wells", "Webb Pierce", "Ray Price", "Faron Young", "Porter Wagoner", "Jim Reeves", "Eddy Arnold", "Hank Snow", "Roger Miller", "Tom T. Hall", "Don Williams", "Charlie Rich", "Glen Campbell", "Kris Kristofferson", "Johnny Paycheck", "David Allan Coe", "Merle Travis", "Tennessee Ernie Ford", "Johnny Horton", "Lynn Anderson", "Crystal Gayle", "Ronnie Milsap", "Mel Tillis", "Bobby Bare", "Jerry Reed", "Freddy Fender", "Barbara Mandrell", "The Statler Brothers", "The Oak Ridge Boys", "Emmylou Harris", "John Anderson", "Keith Whitley", "Ricky Skaggs", "Dwight Yoakam", "Gene Watson", "Vern Gosdin", "Eddie Rabbitt", "Earl Thomas Conley", "John Denver", "The Judds", "Charlie Daniels", "The Charlie Daniels Band", "Stompin' Tom Connors", "Bill Monroe", "Roy Acuff", "Connie Smith", "Dottie West", "Tanya Tucker", "Sonny James", "Don Gibson"],
  "Motown": ["Marvin Gaye", "Stevie Wonder", "The Temptations", "The Supremes", "Smokey Robinson & The Miracles", "Four Tops", "Jackson 5", "Gladys Knight & The Pips", "Martha Reeves & The Vandellas", "Aretha Franklin", "Otis Redding", "Al Green", "James Brown", "Sam Cooke", "Wilson Pickett", "Bill Withers", "Earth, Wind & Fire", "Kool & The Gang", "The O'Jays", "The Isley Brothers", "Diana Ross", "Lionel Richie", "Commodores", "Barry White", "Curtis Mayfield", "Sly & The Family Stone", "Donna Summer", "Bee Gees", "Chic", "Gloria Gaynor", "KC and the Sunshine Band", "The Spinners"],
  "Oldies": ["Elvis Presley", "Chuck Berry", "Buddy Holly", "Little Richard", "Jerry Lee Lewis", "Fats Domino", "Roy Orbison", "The Beach Boys", "The Everly Brothers", "Frankie Valli & The Four Seasons", "The Drifters", "The Platters", "Ritchie Valens", "Chubby Checker", "Neil Diamond", "Simon & Garfunkel", "The Monkees", "The Mamas & The Papas", "The Righteous Brothers", "The Hollies", "The Turtles", "Three Dog Night", "Carpenters", "Bobby Darin", "Paul Anka", "Neil Sedaka", "Del Shannon", "Dion", "Herman's Hermits", "The Animals", "The Kinks", "Hall & Oates", "Billy Joel", "Carole King", "Van Morrison"]
};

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
const MIN_NEW_SONGS = 1500;
const MAX_PER_ARTIST = 12;
const JUNK = /karaoke|tribute|made famous|in the style of|originally performed|cover version|instrumental|backing track|workout|ringtone|lullaby|re-?recorded|\b(19|20)?[5-9]0'?s\b/i;

// Hand-written songs have no previewUrl, so they survive every rebuild.
function loadHandWritten() {
  return loadBank().filter(t => !t.previewUrl);
}

// Alternate takes: "(Live)", "- Remix", "[Demo]" and so on.
const ALT_TAKE = /[(\[-].*\b(live|remix|mix|demo|acoustic|commentary|interview|rehearsal|outtake|take \d+|reprise|a cappella|sped up|slowed)\b/i;

const plain = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
  .replace(/&/g, " and ").replace(/^the /, "").replace(/[^a-z0-9]+/g, "");
const baseTitle = s => plain(s.replace(/\s*[(\[].*$/, "").replace(/\s+-\s.*$/, "")) || plain(s) || s;

function usable(t) {
  if (!t.previewUrl || !t.artistName || !t.trackName) return false;
  if (/["<>]/.test(t.artistName)) return false; // would break the answer buttons
  if (ALT_TAKE.test(t.trackName)) return false;
  return !JUNK.test(`${t.artistName} ${t.trackName} `) &&
    !/karaoke|tribute|made famous|in the style of/i.test(t.collectionName || "");
}

// Apple limits searches to roughly 20 a minute, so wait and retry when refused.
async function search(term, extra = "&limit=50") {
  const url = `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&entity=song${extra}`;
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

function makeSong(t, cat, id, artistDecoys) {
  const year = t.releaseDate ? t.releaseDate.slice(0, 4) : "Unknown";
  const words = t.trackName.split(/\s+/).length;
  return {
    id,
    cat,
    artist: t.artistName,
    song: t.trackName,
    options: [t.artistName, ...artistDecoys],
    clues: [
      `Released in ${year} • Genre: ${t.primaryGenreName || cat}`,
      `Album: "${t.collectionName || "Single"}"`,
      `Title starts with "${t.trackName[0].toUpperCase()}" (${words} word${words === 1 ? "" : "s"})`
    ],
    fact: `"${t.trackName}" by ${t.artistName} (${year}).`,
    previewUrl: t.previewUrl
  };
}

function loadBank() {
  return new Function(`${fs.readFileSync("songs.js", "utf8")}\nreturn TRACK_BANK;`)();
}

function saveBank(bank) {
  // One song per line keeps the download small for phones.
  const json = `[\n${bank.map(t => JSON.stringify(t)).join(",\n")}\n]`;
  fs.writeFileSync("songs.json", json + "\n", "utf8");
  fs.writeFileSync("songs.js", `const TRACK_BANK = ${json};\n`, "utf8");
}

async function main() {
  const handWritten = loadHandWritten();
  const rawByCat = {};
  const perArtist = {};
  const keyOf = (artist, song) => `${plain(artist)}::${baseTitle(song)}`;
  const seenTrackKeys = new Set(handWritten.map(t => keyOf(t.artist, t.song)));

  const catOf = {};
  for (const [cat, names] of Object.entries(ARTISTS)) {
    rawByCat[cat] = [];
    for (const name of names) catOf[plain(name)] = cat;
  }

  const addAll = (tracks, fallbackCat) => {
    for (const t of tracks) {
      const artist = plain(t.artistName);
      const key = keyOf(t.artistName, t.trackName);
      if (seenTrackKeys.has(key) || (perArtist[artist] || 0) >= MAX_PER_ARTIST) continue;
      seenTrackKeys.add(key);
      perArtist[artist] = (perArtist[artist] || 0) + 1;
      rawByCat[catOf[artist] || fallbackCat].push(t);
    }
  };

  const jobs = [
    ...Object.entries(ARTISTS).flatMap(([cat, names]) => names.map(name => ({ term: name, cat, name }))),
    ...SEEDS
  ];
  for (const job of jobs) {
    try {
      const extra = job.name ? "&attribute=artistTerm&limit=100" : undefined;
      const found = (await search(job.term, extra)).filter(usable)
        .filter(t => !job.name || plain(t.artistName) === plain(job.name));
      if (job.name && !found.length) console.warn(`No songs matched ${job.name}`);
      addAll(found, job.cat);
    } catch (err) {
      console.warn(`Failed "${job.term}": ${err.message}`);
    }
    await sleep(3200);
  }

  const finalBank = [...handWritten];
  let idCounter = Math.max(0, ...handWritten.map(t => t.id)) + 1;

  for (const [cat, tracks] of Object.entries(rawByCat)) {
    const uniqueArtists = [...new Set(tracks.map(t => t.artistName))];

    for (const t of tracks) {
      const artistDecoys = shuffle(uniqueArtists.filter(a => a !== t.artistName)).slice(0, 3);
      if (artistDecoys.length < 3) continue;

      finalBank.push(makeSong(t, cat, idCounter++, artistDecoys));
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

  saveBank(finalBank);
  console.log(`Generated songs.json and songs.js with ${finalBank.length} songs (${handWritten.length} hand-written, ${added} new).`);
}

if (require.main === module) {
  main().catch(err => {
    console.error(err.message);
    process.exit(1);
  });
}

module.exports = { ARTISTS, shuffle, sleep, search, usable, plain, baseTitle, makeSong, loadBank, saveBank };
