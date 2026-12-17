# juanevillam.com — the website

Juan Villa's personal site: his GitHub and LinkedIn in one place, told in his
own voice. Astro, static output, deployed on Cloudflare Pages. Its own repo
since 2026-10-17 (`juanevillam/website`), extracted with its history from the
private `juanevillam/portfolio` monorepo, where it was `apps/web`. It is
cloned inside that monorepo's folder (gitignored there, pushed by its
pre-push hook), next to `sound-shaper/` and `space-explorer/`.

**LIVE SINCE 2026-10-17** at https://juanevillam.com — Cloudflare Pages
project `juanevillam`, built from `main` on every push (`npm run build` →
`dist`, Node from `.node-version`), `www` 301s to the apex with path and query
kept (a zone Redirect Rule), DNSSEC on. The domain is registered at Namecheap
with Cloudflare's nameservers. Sound Shaper's legal pages
(`/sound-shaper/privacy-policy`, `/support`, `/delete-account`,
`/terms-and-conditions`) are what its App Store listing points at.

## Working here

- Commit on `main`, conventional commits, signed (SSH key; `git commit` hangs
  if `ssh-add -l` is empty — never `--no-gpg-sign`). Don't push unless asked.
- `npm run dev` (dev server + the teleprompter's recorder), `npm run build`,
  `npm run typecheck` (`astro check`), `npm run narration` (the recording
  checklist), `npm run arcade` (refresh Space Explorer from `../space-explorer/`),
  `npm run tridi` (refresh the Tridi robot's two motions — the walk and the jumping jacks — from `../../tridi/`, or
  `TRIDI_DIR`).
- Easter eggs (`lib/eggs`, 2026-10-28). Space Explorer's ship is the
  star (`lib/ship`): three scenes that PLAY the game — a small copy of
  its own simulation, with its numbers and rules (cruise, eased yaw and
  pitch on a locked horizon, the dash, the shield, nitro, the cannon's
  cadence and auto-aim cone, missiles, the aces' AI and embers, the
  destroyer's entrance, salvo, turrets, domes and bridge) — where a scene
  adds only the stick and a camera. No flips (Juan, 2026-10-28): the
  hunt behind the hero's name (the shield eats the ace's embers), the
  escape over the game's card in More Work (the ship jinks through the
  game's dust; two kamikazes — flat out, never breaking off, the first
  firing as it comes — come in from off the right edge onto its tail;
  as one is about to ram it, a dash and nitro take it out to the left
  and they stream after it; no link there, so it never takes Play
  Game's tap) and the destroyer in the foot, brought in
  as the game does — dark, a flash, bow on you, its salvo — seen from
  behind the ship. The hero and the foot link to the game's card. They
  play behind the page's words, on canvases that reach the screen's
  edges, so a ship leaving is never cut off.
  **The landing's only** (Juan, 2026-12-09): More of Me's footer and the
  quieter pages carry none (`SiteFooter eggs`, set by `Landing` alone).
  **The wait counts from when scrolling STOPS**: each scene starts 1.2–4 s
  after its panel holds 60% of the screen, every scroll restarts that wait,
  and the panel must still hold the screen when it ends — so a panel passed
  on the way somewhere (down to the foot and straight back up) never plays
  and never spends its once-a-day turn (`nowAndThen` in `lib/eggs`).
  Tridi's robot (`lib/robot`, Tridi's own data) only on the Platanus
  card's photo frame, where the tracking points become the G1 (a link to
  Tridi). Each plays ONCE a visit (Juan, 2026-10-29); a reload brings it
  back. None starts while the voice plays or anything is open, but
  one already passing plays on when the voice starts or stops (Juan,
  2026-10-28): only something covering the page ends it. With reduced
  motion they stand still. Their drawing loads on first show.
- One dev server at a time. `.claude/launch.json`: `web` (dev, `--host` for
  the iPhone on the LAN) and `web-prod` (build + preview on :4322).
- **Verify on a real iPhone** for anything scroll- or motion-coupled: the
  Mac's responsive mode runs on the Mac's GPU and hides compositing cost.
- **A feed's pictures wait for its card** (`data-tile`, woken by `PanelDeck`,
  2026-12-16): every feed stands behind the one in front, and `loading="lazy"`
  loads what is near the window, seen or not. Opening Cosmos fetched 6.8 MB of
  the others; it is under 1 MB now. A new feed's `<img>` takes `data-tile`.
- **The page must load light** (Juan, 2026-10-18): measured on the
  production build it fetched 18.8 MB before anyone scrolled; it is ~2.3 MB
  now. Videos never preload ahead — they load when their card plays them;
  pictures ship at the size the page draws (WebP for screenshots, JPEG q80
  for photos). Re-measure with a production build and a throttled phone
  before adding media.
- The audits are `.claude/commands/web-*.md`; their order and the ground
  rules they share are in [`docs/audit-playbook.md`](docs/audit-playbook.md).
  `/web-release-audit` runs before every deploy.

## Versions

**Tags and GitHub Releases mark real product milestones — NEVER every push** (Juan, 2026-11-13). `package.json`'s `version` is the site's; it went `1.0.0` at the public launch (`v1.0.0`, 2026-10-17) and follows the same disciplined cadence as Sound Shaper (`v1.0.0` → `v1.0.1` → `v1.1.0` → `v1.1.1` → `v1.1.2` → `v1.1.3` → `v1.2.0`, 2026-12-13: More of Me's What I Watch, My Tops and Photos and Videos → `v1.3.0`, 2026-12-16: Sound Shaper's Shape and the new DJ Juan in Songs). The 60 local commits behind `v1.2.0` were squashed into one before its push, so Past Projects, the CV and `/playlist` never reached the public history (Juan).

- **Day-to-day pushes take NO version bump and NO tag.** Push normal fixes, copy tweaks, layout adjustments, and small features directly to `main`; Cloudflare Pages deploys them continuously.
- **Cut a release only at a true milestone or when Juan explicitly asks.**
  - **Minor (`1.2.0`)**: a major new section or product surface on the site (e.g., launching More of Me with the Songs player and 3D easter eggs).
  - **Patch (`1.1.3`)**: a consolidated milestone bundling substantial improvements (e.g., full 9:16 companion video narration + DJ Juan modes) — never a single small fix or link change.
- **When cutting a release:** bump `version` in a `chore(release): vX.Y.Z` commit, tag THAT commit (`git tag -m "vX.Y.Z" vX.Y.Z`), push `main` and the tag together, and create a GitHub Release with concise user-facing notes (`/release-notes`).
- **Format — identical to Sound Shaper (Juan, 2026-11-13):** tag name `vX.Y.Z` (always the `v`); tag message just `vX.Y.Z`, nothing more — the story lives in the Release; Release title exactly `vX.Y.Z` (`gh release create vX.Y.Z --title vX.Y.Z`); body's first line is the channel, `Web`, then a blank line and `•` bullets in visitor language — the same body as every portfolio Release (Juan, 2026-12-09; it carried no channel line until then, and the six earlier Releases were given one). The tag and the Release are made the day the release is pushed, never later.

## What the site is

- **One snapped page**: hero → Sound Shaper (`AppsShowcase`) → Highlights
  (`EventsDeck` / `PanelDeck`: Space Explorer first, then Startup Summit &
  Platanus Hack combined with fullscreen event-section tabs in `PhotoViewer`,
  then AlegrIA Hackathon) → footer. Only Juan's own products and core moments
  ship on the landing (Crol, Maktub Art Fund, Salvalo, El Panal, OK 101.5 FM,
  and ILC Talks were removed on 2026-11-22; Book Highlighter is removed from
  landing and footer while still in internal development). `/more-of-me` ships
  Cosmos, Songs, Photos and Videos, What I Watch and My Tops. The phone layout is its own composition below
  48rem.
- **More of Me's feeds are ONE component** (Juan, 2026-12-09): Photos and
  Cosmos (a post per picture, square `-grid` covers) are both
  `PhotosFeed` — the same grid. **The grid is the
  only view** (Juan, 2026-12-09: the cards changed layout from one to the
  next, and each feed had a second, single-post layout inside it): a tile
  opens the full-screen viewer (`PhotoViewer`), which is where a post is
  read — its name and count. The viewer's arrows go on through every
  post's pictures as one run. **No feed has a header
  bar** (Juan, 2026-12-09): no handle, no profile picture, no sign-out —
  a visitor signs in once and stays signed in. Every More of Me card sits behind the same Google sign-in
  (What I Watch too; one sign-in unlocks all, `visitor:auth`) except the
  Songs player, which is meant to be used from here. `gate` gives each
  feed its own title and line.
  Tiles carry no "several pictures" mark (nearly every post has several);
  a post that is ONE video keeps its play glyph.
  Photos and Cosmos are three. Every tile caption — these and What I
  Watch's — is one line per row (name, then channel or year), ending in
  an ellipsis, on a desk and a phone.
- **Photos and Videos** (Juan, 2026-12-13) is the Photos card's name
  ("Fotos y videos", "照片和视频") and address
  (`/more-of-me/photos-and-videos`; `/more-of-me/photos`, `/photos`,
  `/fotos` and `/videos` 301 there). Its words stay his recorded take:
  English already says "photos and stories", so only the Spanish ends
  "mis fotos (y videos)." (the read-along lights the added words at the
  take's end).
- **Photos has a Videos tab** (Juan, 2026-12-13): his travel videos,
  unlisted on YouTube, drawn as What I Watch's video tiles
  (`VideoTiles.astro`, global.css "FEED TILES") with the title alone
  ("Berlin - part 1" already names the place; a place line under it
  repeated it, Juan 2026-12-13), each opening on YouTube; the card takes the same pill and tab
  logic as What I Watch (`lib/feedTabs.ts`), and the page's light
  follows the tab. Juan sends the links place by place, A to Z, in
  parts; each batch goes in with `npm run travel-videos -- "Place"
  <link> …` (titles from YouTube's oEmbed, duplicates skipped, places
  kept A to Z with accents ignored) into `src/data/travel-videos.json`.
  With no videos the card is the grid alone, with no tabs. A playlist
  link brings in its whole list, in order. **His clips are VERTICAL**
  (the script marks `vertical`, read from the watch page's streams):
  YouTube's preview holds the 9:16 frame in the middle of a 4:3 picture
  with darkened copies either side, so a grid of MOSTLY vertical videos
  takes 3:4 tiles cut from the frame's middle (Instagram's crop of a
  Reel; 9:16 read too tall, Juan 2026-12-13), 4 across on a desk
  (164 × 219) and 3 on a phone (110 × 146); a wide clip among them
  (Prague part 3) fills its tile from its picture's middle (both
  measured centred to 0.01px). **A new random order every visit**
  (Juan: in order read boring; `VideoTiles shuffle`, dealt before the
  tab can be seen). These are a SELECTION Juan chose to share, not all
  his videos or photos. **The list IS his "Website" playlist** (Juan,
  2026-12-13): the videos he picked from several unlisted playlists, put
  into one; `npm run travel-videos -- --playlist <link>` makes the file
  exactly that playlist (all of it, past the page's first 100; each
  place read from its title). 144 videos in 14 places on 2026-12-13, 16
  of them wide, and "The Facebook Clone - part 1" among them by his
  choice; his 7 Beach videos on 2026-12-17 made it 151 in 15.
- **Every feed post has its own address** (Juan, 2026-12-09):
  `PhotosFeed`'s `param` — Cosmos
  `?image=pillars-of-creation`, Photos `?photo=andalusia`. Opening a post
  in the viewer (or turning to another post's picture) writes it with
  `replaceState` (`viewer:turn`); closing the viewer removes it. A shared
  address opens that post in the viewer once the visitor is signed in,
  whichever card's button they signed in with.
- **No "I hope you like it" in written copy** (Juan, 2026-12-09): he
  shares things, he does not hope for anything. A card with no recording
  never says it; Songs and Cosmos keep it only because their text is
  his recorded take, word for word.
- **A card's subtitle is two items at most** (Juan, 2026-12-09): what it
  is (or a second description), then an optional date — "Caracas · Oct
  2026", "James Webb · Hubble", "Projects". Never a date range, never what
  the title already says ("Hackathon" under Platanus Hack).
- **The full-screen viewer's caption** (`PhotoViewer`) is the name on one
  line, the post's words when it has any (3 lines at most on a desk, 2 on
  a phone, so a phone is never full of text), then the count, an even 0.5rem apart; its height is fixed for
  one opening so the frame never moves while it turns.
  The CV page and `/playlist` were built and removed on 2026-12-09 (Juan).
- **What I Watch** and **My Tops** (Juan, 2026-12-09) are two More of Me
  cards drawn by ONE component, `WatchFeed.astro` (`mode="youtube"` /
  `mode="tops"`), in the Photos card's frame. For part of that day they
  were one card, "What I Watch and Play", with YouTube, movies and games
  as three slides; Juan split them because YouTube's likes are not
  ordered and his tops are, and because the slide arrows were hard to see
  over YouTube's busy grid. `/more-of-me/what-i-watch-and-play` 301s to
  `/more-of-me/what-i-watch`.
  **Both are TABBED** (Juan, 2026-12-09, after a floating switch, slides
  and one long list of sections were each tried that day), and the tabs
  are a PILL AT THE FRAME'S FOOT (global.css `.feed-tabs`; titles above
  the media were tried first): glass, a hairline and mono chips at the site's floating height (`--float-h`, 40px,
  the deck's arrows), mono 12px chips 30px tall, centred 12px up from
  the foot on a desk. **On a phone the pill is FULL WIDTH AT THE FRAME'S
  HEAD** (Juan, 2026-12-10, after the foot and a line of text under the
  frame were both rejected): 12px in from the frame's top and sides, each
  chip starting at its own name and sharing what is left (measured on a
  375px phone: "Videos que me gustan" 173px and whole), panes starting
  12px under it and scrolling beneath its glass.
  The panes stand one over the other, cross-fade linearly on
  `--dur-quick`, each keeps its own scroll and scrolls clear of the pill
  (`--feed-switch-clear`); arrow keys move between tabs. **Their media
  touch the frame** (Juan: no inset, horizontal or vertical): the
  frame's rounded clip is the only corner, tiles 2px apart. My Tops'
  rows are words, so they keep `--feed-pad` (32px desk, 24px phone), and
  the list is NARROW and CENTRED IN THE ROOM ABOVE THE PILL (Juan,
  2026-12-10): 22rem at most, its pane ending at the pill's top edge
  (measured at 1440 × 900: 352px wide, 155.6px each side, 58.7px from
  the frame's top to the first art and from the last art to the pill); on a phone it is centred between the pill and the card's
  name (40.4px under the pill, 39.6px over the name's ink).
  **No `PhotosFeed` grid is inset** (Photos, Cosmos)
  (Juan): its tiles touch the frame's border, 2px apart, and the frame's
  own rounded clip is their only corner. A 2px inset there showed as a
  ring of ground at the frame's rounded edge (Juan's screenshot), and
  per-tile rounding was tried and removed the same day. **On a phone every feed ends just over the card's name**
  (`--feed-foot-clear`, 4.25rem; Juan, 2026-12-10: 7rem was too much
  scroll): the last row stops about 12px above the name's ink (measured
  11 in What I Watch and Cosmos); the scrim's faint top may lie over it.
  **The page's light follows the tab shown**: each pane carries its own
  scene (`data-group-scene`) and showing it writes that onto the card's
  `data-scene` — the Songs card's mechanism — so Top Movies and Top
  Video Games light the page differently. The card's own `scene`
  (`lib/likes.ts`) is its FIRST tab's, so the first paint already
  matches.
  - **What I Watch** (`/more-of-me/what-i-watch`, subtitle "YouTube")
    shows his liked videos ("Liked Videos"), then his subscriptions
    ("Subscriptions"). Videos are 16:9 tiles showing YouTube's
    `hqdefault` (480 × 360, the only size every video has) cropped to its
    16:9 picture, at their own size with nothing blurred behind; three
    across on a desktop and two on a phone. A subscription is a square
    tile, four across at every width (Juan: three read too big, five
    too small), the channel's picture filling it;
    every tile Photos' own (press scale, picture eases in on hover).
  - **My Tops** (`/more-of-me/my-tops`, subtitle "Movies · Games") is his
    top four movies and top four games, in his order (`TOP_MOVIES` /
    `TOP_GAMES` in `lib/watch.ts`, written by hand), as two groups, "Top
    Movies" then "Top Video Games" ("Top películas", "Top videojuegos"),
    each drawn AS TOPPER DREW A TOP: ranked rows — the rank at
    22px in Topper's `PODIUM_COLORS` (gold, silver, bronze, then muted),
    the art square at 0.15 radius, the name in regular weight on two lines
    at most, separators inset to the art. Until the groups (2026-12-09)
    they were two slides behind Photos' arrows and `1/2` count. A movie opens its studio's page (Warner
    Bros., Disney, Universal Pictures At Home), a game its US PlayStation
    Store page — never Wikipedia (Juan); only the
    pictures come from Wikimedia, linked, with the named User-Agent it
    asks for (`lib/scene.ts`). Its words say he made them in Topper,
    that had he kept Topper going they would be seen there, and that he
    shares them here instead ("Topper" is plain text, not a link).
  - Both sit behind the shared sign-in, each with its own gate line.
  A Photos-family grid's backdrop is computed from ALL its pictures
  (`sceneOf` on the whole list), never the first; these two cards light
  per group (above). `sceneOf` skips empty hue bins, so a build where
  Wikimedia refuses every fetch lights the neutral light, never
  "#NaNNaNNaN". The header over every
  feed was one component, `FeedHead.astro`, until the bar was removed.
  It sits behind the SAME Google sign-in (one sign-in unlocks all,
  through the `visitor:auth` event). It has no recording, so the narrator
  shows its switched-off variant there (`.is-voiceless`). Its data is `src/data/watch.json`,
  written by `npm run watch` (`scripts/sync-watch.mjs`) from a YouTube
  Takeout export left in `~/Downloads/Takeout`, never in a repo. Takeout
  leaves out Liked videos, so Juan copies them to a private "Liked"
  playlist first — the script's header has the steps. Channels in its
  `HIDDEN_FROM_LIKES` never show among the videos but stay in the subscriptions; channels in its
  `HIDDEN_FROM_SUBSCRIPTIONS` (by channel id) stay out of the
  subscriptions, though a video of theirs he liked still shows.
- **The launch banner** (`LaunchBanner`, over the hero only) announces
  the newest thing on the site: Sound Shaper on the web until 2026-12-09,
  now the new More of Me SECTIONS ("New sections: What I Watch · My
  Tops", then "Take a Look"; on a phone the lead is
  "New:" and the button its chevron alone, so the line fits 390px in
  every language), opening What I Watch. Each announcement
  takes a new `localStorage` key, so someone who closed the last one
  sees it.
- **The Links modal's last row** is the copyright on the left and the
  profiles on the right, on a desk and a phone (Juan, 2026-12-09). **A
  column holds six links at most** (Juan, 2026-12-09; `MAX_LINKS` in
  `SiteFooter`, and the build fails on a seventh): a column that needs
  more is two subjects. Sound Shaper's column is its own pages only —
  Privacy Policy, Terms and Conditions (the Legal column's order), then
  Support and Delete Account. App Store, Web App and Try It Here links,
  under a second "Help and Legal" heading, were tried that day and
  removed. The labels stay one line on a 390px phone.
- **Dark only.** Language is an in-place preference (`html[data-lang]`, en / es
  / zh), never a URL; a link may carry `?lang=` for that visit only, and with
  none the browser's language wins over English.
- **Shareable addresses** (`lib/links.ts`): `/sound-shaper`, `/work/{slug}`,
  `/events/{slug}-{yyyy-mm}` — the whole landing with that one thing open as a
  modal from the first paint, with its own preview card. The link glyph beside
  each name copies it. `/work` and `/events` open the landing at their section.
- **Narration is Juan's voice and video, Spanish + English** (`lib/narration.ts`,
  Juan 2026-11-22): every narrated paragraph has audio + `9:16` video in
  `public/media/narration/es/` and `public/media/narration/en/`. Visitors in
  Spanish or English hear and watch their language's take word-by-word on its
  own clock (`{key}.words.json` for ES, `{key}.en.words.json` for EN), falling
  back to Spanish per clip while an English take is not yet recorded. Chinese
  plays the English take when present (falling back to Spanish before that) and
  reads along sentence by sentence on that clock. No "coming soon" banner.
  - Takes are kept **exactly as recorded** — only re-wrapped as AAC. No trim,
    levelling, filters or breath softening, ever. Cuts Juan asks for are made
    without re-encoding (`ffmpeg -c copy`). They PLAY at the speed they were
    recorded: 1.1× with the pitch kept was tried and sounded robotic (Juan,
    2026-10-17), so nothing time-stretches the voice.
  - **THE PARAGRAPH IS THE TAKE, AND IT READS ITSELF** (2026-10-17). Every
    narrated paragraph is Juan's own take, transcribed and tidied (repeats
    and filler out, names spelled right; English and Chinese written sentence
    for sentence). While its clip plays the whole box dims to
    `--ink-waiting` and each word lights up as it is said — two inks only.
    The timings are whisper.cpp's, per word, in
    `src/data/narration/{key}.words.json` (ES) and
    `src/data/narration/{key}.en.words.json` (EN); at build time recorded
    languages are aligned word by word and unrecorded translations sentence by
    sentence (same sentence count, or it falls back to the whole clip) and
    emitted as `data-read-{lang}`. There are NO subtitles in the narrator any
    more.
  - **The hero and the footer read along in a CAPTION** (2026-10-17): their
    clips have no paragraph on screen, so their words (`hero.caption`,
    `footer.caption`) stand under the narrator, three lines at most, the
    line being said always the last, shown only while the voice plays.
  - **A song a take introduces is a line of its own** (`SONGS` in
    `lib/narration.ts`): a note, the title and who it is by, under the
    paragraph. Its demo is NOT in the take any more (2026-10-18): it is
    Juan's screen recording of Sound Shaper shaping the song, with the app's
    own sound (`public/media/shaper/demo-{set}.mp4`), played over a frosted
    page on a phone exactly the screenshots' size, with no playback
    controls. **It is recorded on two of DJ Juan's sets** (033 Space,
    which opens, and 066 Sped Up; Juan, 2026-12-17: each set sounds and
    moves its pads its own way), and the feeds' pill under the phone
    switches between them, on a desk and on a phone. The second starts
    just before its set is chosen (`from`), and each keeps its place
    while the demo is open. **Juan
    records this video himself, and takes the Sound Shaper screenshots the
    site shows** (`ios-dark-*`, 2026-12-16): never record or retake either,
    only convert and place the files he gives; the waves
    draw its sound (`SongDemo.astro`). The song's line, the welcome's
    "Hear DÁKITI in Sound Shaper" link and the end of the take all open it,
    and the voice carries on after it. Today that is DÁKITI in
    `shaper.s3.p2`.
  - **The narrator is one fixed circle and never changes size**, and carries
    no controls of its own. A speed control and ten-second skips folded out
    of it for a day (2026-10-17) and were removed (Juan): the circle plays
    and pauses, and that is all.
  - `/dev/teleprompter` (`pages/dev/[tool].astro` + `scripts/narration-recorder.mjs`,
    dev only) records full camera (`9:16`) + audio takes in both Spanish and
    English (`lib/scripts.ts`). Saving a Spanish take transcribes it locally
    with `whisper-cli` into `src/data/narration/{key}.words.json` and
    immediately translates it to English (`narration-takes/en/{key}.draft.txt`)
    so Juan can flip to English (`E`) and record the matching English take
    right away (`{key}.en.words.json`). Afterwards, update the tidied copy in
    `src/i18n/ui.ts` (ES / EN / ZH).

## Songs

The Songs card (`SongsPlayer.astro`, Things I Like) is Sound Shaper's player in
miniature, with its Shape and its DJ Juan (2026-12-15): Styles, the speed and
the pitch, the six-tab inspector with its live curves, and the 70 sets with
their pads and light show.

**IT RUNS SOUND SHAPER'S OWN FILES, NOT A PORT OF THEM.** `src/sound-shaper/`
is copied by `npm run shaper` (the portfolio's `scripts/sync-shaper-website.mjs`)
and `npm run check:shaper`, which `typecheck` runs first, fails on any
difference. Never edit a copy: change it in `sound-shaper/`, then sync.

- `app/` is the app's `src/lib` (`@app/lib/…`, in both places): the engine, the
  scopes, the sets, the director, the show.
- `web/` is what its web does with them without React: the DJ's desk, the ear
  that finds where the music really is, the pads' touch and lights, the scopes.
- **Five files in `web/` are ours** and say so in their first line, where this
  is not the same site: `player.ts` (Juan's songs, the narrator, the waves),
  `library.ts`, `i18n.ts`, `appearance.ts` (dark, always) and `djFxUrls.ts`.
- **The words are the app's too**, under its own keys (`player.*` in
  `src/i18n/ui.ts`), and the check compares them. Only DJ Juan's modes and what
  he is reading say "song" where the app says "sound" (`OWN_WORDS` there).

What is drawn here is ours, at 15/17 of the app's size: `ShapeForm.astro`,
`DjSheet.astro` and `Segments.astro`, moved by `lib/songs/*`. DJ Juan's sheet
stacks inside Shape's, wherever that one stands (Juan, 2026-12-15):

- **On the card, a desk's:** it floats over the page, and THE PAGE WAITS UNDER
  IT: dimmed whole by the dialogs' own dark, held still (it used to scroll to the
  footer with Shape still open), and inert.
- **The full player on a desk is three columns, always there**, in the photo
  viewer's own room: the song, the list and Shape, at 5 : 4 : 4, Shape never
  under 18rem. Juan tried Shape in half of the room, over the list, as a column
  in a wider room, and the room growing as it opened, all on 2026-12-15, and came
  back to this. Do not propose them again.
- **A phone's:** sheets, which go down with a finger by their bar, and his from
  any pad.
- **His sheet STACKS as Sound Shaper Web's do** (Juan, 2026-12-16): Shape steps
  back under it, smaller, round and darker, its edge showing over his. So
  Shape's `.sheet` is only a place, and `.sheet-face` is what is seen of it.
- **His controls are never cut, and never squeezed to fit:** the pads take the
  height that is left and never less than the app's own rows; where that is more
  than there is, his whole sheet scrolls, This Song and All Songs with it. The
  air over the pads' heads and under the pads is one number (`--air`).

The rest of it:

- **Turned away, he stops** (2026-12-16): the card gone from the front, the song
  pauses and DJ Juan hands the shape back. Esc is the front sheet's wherever the
  focus is, and the last song ends the list, as in the app.
- **A window under 30rem tall** (a phone on its side) gives the full player
  nearly all of its height.
- **Nothing is fetched until it is wanted.** A Style reads the playing song and
  the next one, for their tempo; DJ Juan reads the playing one, or all of them
  in All Songs (~70 MB the first time). Only each song's map is kept, in
  `localStorage`.
- **The covers' drifting colours hold still under his pads**: both at once left
  WebKit 5 frames a second in the full player; one at a time it keeps 60. And
  ONLY THE COVER SHOWING IS DRAWN: the one that has faded out is `visibility:
  hidden`, or its blurred copies go on turning unseen. They did, the full player
  ran at 15 frames in Safari, and every fade of the buttons was a blink (Juan,
  2026-12-16). The copies are drawn at a quarter of their size and enlarged.
- **The songs are AAC, re-encoded from the app's MP3s**, so a few are read a
  little differently there: 26 of 31 agree to the beat, and 5 (HDMI, LEGACY,
  poster boy, SANYA TEKK, Team) take another first bar or tempo. Where no beat
  is certain the pads stay dark, as in the app: most of "Closed" is.

## Copy

- First person, plain, short sentences — Juan's voice, never an AI's: no
  "elevate / seamless / passionate / dive into", no rule-of-three, no hype.
- Every claim matches what the product does today — check the code or Juan's
  own words (the narration transcripts are the best source) before writing.
- Strings live in `src/i18n/ui.ts` only; labels in title case (English),
  Apple's terms. What may and may not be said of his clients and
  past jobs is in the portfolio's private docs (`docs/internal/`).

## Brand & UI rules (infer by default — never wait to be told)

**EVERY RULE BELOW IS VERIFIED BY MEASUREMENT, NEVER BY EYE** (Juan,
2026-12-09). Consistency across every page, component and flow is the
product; a screenshot that "looks fine" proves none of it. Before calling
anything new done, measure it against the rule it falls under and against
its nearest neighbour already on the site, in a real browser
(`getComputedStyle`, `getBoundingClientRect`, a headless probe):

- **Type** — computed family, size, weight, line height, ink.
- **Shape and space** — radius, border, shadow, gaps, in the site's tokens.
- **Motion** — which token it moves on (`--dur-quick` / `--dur-turn`,
  `--ease`), and its timing sampled frame by frame.
- **Loading** — sample EVERY FRAME from navigation on a throttled CPU
  (4×), desktop and phone, and fail on any frame where something is
  visible but not yet where it settles: an element that appears and then
  moves is a flicker, even when the settled frame is perfect.
- **States** — each variant (hover, disabled, empty, locked, no
  recording) against the control it is a variant of.

Two misses that made this a rule, both found by Juan and both invisible in
a settled screenshot: "No audio" drew in Arial, and the narrator appeared
over the text and slid up to 120px into place while the page settled.

The `#F5F5F5` / `#222222` neutrals, the stroke-built "jv" mark, no webfonts.
The favicon (`public/favicon.svg`) and `src/components/AppTile.astro` are
ports of the apps' brand tile — when the palette changes, follow the brand
runbook in the portfolio's `AGENTS.md`, which lists these two files.

- **Every show/hide has an entrance and exit transition.** Never snap an
  element in or out with raw `[hidden]` alone: toggle a state class (e.g.
  `.is-dismissed` / `.is-open`) that transitions `opacity` (and `scale` where
  appropriate) on `--dur-quick` or `--dur-turn` (`var(--ease)`).
- **Corners are Apple's continuous curve, never a plain arc**: write Apple's own
  radius times the scale, always with the curve —
  `border-radius: calc(1.625rem * var(--corner-scale)); corner-shape: var(--corner-curve);`.
  The pair (1.44, `superellipse(1.64)`) was fitted to CoreGraphics' `.continuous`
  path (within 0.6% of the radius); the `squircle` keyword at the same radius is
  far too square. Browsers without `corner-shape` (Safari before 27.3) get the
  plain arc at the plain radius. Circles, pills and corners under 8px stay round.
- **The Songs player's Shape sheet is the app's grouped form at 15/17 of its
  size**: rows 46, content 18 in, cards 23, the app's system colors; DJ Juan's
  pads keep the app's own size, a finger's. Change a measure there only with
  Sound Shaper's own (`sound-shaper/docs/web.md`). On a phone its rows AND their
  corners are the app's own size, 52 and 26.
- **Every media frame uses the site's `rem` tokens (invariant under browser zoom).** Corner radius is always in `rem` (`--media-radius: 2.5rem` / `--media-radius-flat: 1.25rem` on desktop, `2rem` / `1rem` on mobile `<= 48rem` for screens and cards; `--nar-video-r: 0.75rem` on desktop and `0.625rem` on mobile for the compact `9:16` narration video companion, matching the Songs player's tighter web borders rather than an iOS screen bezel; never `svh`/`vw`, which invert under browser zoom) — paired with `border: 1px solid var(--hairline)`, `background: var(--surface)` and the two-layer shadow (`0 2rem 4rem rgba(0, 0, 0, 0.55), 0 0.5rem 1.25rem rgba(0, 0, 0, 0.4)`).
- **One face, everywhere** (Juan, 2026-12-09). Every word on the site is
  `--font-sans` (or `--font-mono` for labels). Controls inherit it from the
  base rule in `global.css` (`button, input, select, textarea {
  font-family: inherit }`), because browsers otherwise draw them in their
  own Arial.
- **The narrator is ONE circle with two variants** (Juan, 2026-12-09). On
  the page's first paint it fades and scales in from 0.9 on `--dur-quick`
  / `--ease` (`lib/narratorPresence.ts`: `is-booting`, `is-appearing`).
  Whether it is switched off follows WHICHEVER BLOCK OWNS IT
  (`syncVoiceless` in `director.ts`, from `showing` each render): a deck
  whose card in front has no recording, never the footer or the hero, so
  scrolling from What I Watch down to the footer turns it back to play.
  On a card with no recording it never leaves: it keeps its box and its
  glide between cards and turns DISABLED (`is-voiceless` +
  `aria-disabled`, never `disabled`, which would deafen it) — only its
  inside changes, the play glyph easing out as the SAME glyph struck
  through eases in (a slash, no X), in `--ink-3`. Hovered on a desk,
  focused, or tapped on a phone, a TOOLTIP beside it (`.nar-tip`, never a
  toast — a toast is far from what it explains) says `narration.none`
  ("This section has no audio."): 10px to its right, centred, on a desk;
  above it, right-aligned, where the right has no room (the phone's
  docked circle). It lives under `<body>` so no section's stacking hides
  it, and leaves on scroll. Juan rejected the words "No audio" in the
  circle (2026-12-09). Its hand-over with the 9:16 video is a choreographed morph
  and keeps its own timings. **It appears only where it settles**
  (`revealNarrator` in `director.ts`): after the page's `load`, once its
  place has held still for six frames (2.5 s at most), and on a desk its
  entrance scale rides inside its placing transform (`--nar-in`) so it
  grows around its own centre instead of drifting toward the corner.
- **A scroll box's cut edge never shows** (Juan, 2026-12-09). Every
  `[data-cap]` box keeps its six (or its phone's) clear lines and fades
  the next one through a DEEP bottom padding, `--cap-fade` 2.25em (was
  1.15em, and Juan still saw the cut), on a five-stop S curve; the top
  fade stays `--cap-fade-top` 1.15em so scrolling never dims more of the
  first line. A phone's `fill` boxes count only 1.15em of it against the
  room, so they keep the lines they had. These are the site's only scroll
  fades.
- **Words over a picture stand on ONE scrim** (Juan, 2026-12-09): `--scrim`
  in `global.css` (an eased curve to 0.82 black) under Photos' post caption,
  the Songs card's console and What I Watch's tiles; `--scrim-top` for words
  at a picture's head, `--scrim-ground` for a phone card's name fading into
  the page. A surface sets only its padding (how tall the scrim is), never
  its own gradient stops.
- **Media hand-overs cross-fade linearly on `--dur-quick`.** Whether switching
  photos in `PanelDeck`, `PhotosFeed` or `PhotoViewer`, the leaving and arriving
  layers use `transition: opacity var(--dur-quick) linear` (`220ms`, matching
  iOS's `duration.base`) so the two always add up to 1 and never lag or flash.
- **Scroll-driven floating elements never carry a CSS `transform` transition on
  desktop.** `[data-narrator]` and `[data-narr-video]` are positioned every
  frame by `requestAnimationFrame`; a CSS `transform` transition fights the
  render loop and causes lag. Only `html.is-stepped` (touch screens) enables
  `transition: transform var(--dur-turn) var(--ease)`.
- **Narration `9:16` video companion & 6-line `[data-cap]` (Juan, 2026-11-08 / 2026-11-10):**
  - `[data-cap]` shows **6 full lines** (`LINES = 6` in `Base.astro`) with the
    7th fading through the bottom padding, leaving vertical room below the text
    column.
  - Every `.narr-slot` and `.narr-anchor` on desktop keeps a fixed `margin-top: 3rem`
    below the last vertical UI element in its column (never reduced by short-height
    media queries), and `placeVideo` in `director.ts` places `[data-narr-video]` at
    `vy = ny - 1.75 * rem` on desktop (`vy = ny` when parked on the hero on mobile)
    without clamping `vy` upward against `innerHeight`, so the gap between the last
    vertical UI element and the narrator (`3rem`) / video (`1.25rem`) is invariant
    and never overlaps buttons or links above it on smaller windows or laptops. On
    mobile (`<= 48rem`), where the video docks in the bottom-right corner
    (`6rem × 10.67rem`), `dockReserve()` in `Base.astro` reserves `--nar-video-h`
    and `--shot-h` / `--screen-max-m` reserve `22.5rem` so the text and action rows
    stay clear above the video. On desktop in the footer (`SiteFooter.astro`),
    `.lead .narr-caption` sits to the right of the video (`left: calc(7.25rem + 1.75rem)`,
    gliding to `left: calc(var(--narrator-w) + 1.25rem)` when the video is collapsed)
    so the video never covers the footer's live read-along text. It shows ONLY while
    narration audio is actively playing (`running === true`, hiding with `.is-dismissed`
    on pause or stop so no paused frame is ever shown), reveals `×` and `1× / 2× / 3×`
    (`preservesPitch = true`) on hover, keeps raw `.webm` takes untouched in
    `narration-takes/`, and never applies audio filters, EQ, denoiser or volume
    boost to the voice.
