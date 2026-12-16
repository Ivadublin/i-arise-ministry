# I Arise Ministry website: notes for Claude

Claude reads this file automatically when working in this repository. It explains where the site lives, how it is built and the rules for changing it. Keep it up to date: when a change alters anything described here, update this file in the same commit.

The site belongs to Dr Iva Beranek (I Arise Ministry). It went live at https://iarise.ie on 21 November 2026. Donncha McKenna built it and handed it over on 27 November 2026.

## Where everything lives

| What | Where |
| --- | --- |
| Website | https://iarise.ie and https://www.iarise.ie |
| Domain registration | Hosting Ireland (Iva's account), renews 25 February 2027 |
| Code (the master copy) | GitHub repository `i-arise-ministry`, in Iva's GitHub account |
| Hosting | Cloudflare, Workers & Pages, project `i-arise-ministry`, in Iva's Cloudflare account |
| Domain settings (DNS) | Cloudflare, Domains, iarise.ie |
| Public contact email | iarise.ministry@gmail.com |
| Instagram | https://www.instagram.com/ivadublin/ |
| Google Search Console | Iva's Google account, domain property `iarise.ie` (set up 9 December 2026, sitemap `https://iarise.ie/sitemap-index.xml` submitted). Shows which Google searches find the site. |

Every push to the `main` branch on GitHub goes live by itself in about two minutes. If a build fails, Cloudflare keeps the last working version live, so check the live site after each change.

**DNS settings to keep:** the TXT record `google-site-verification=...` (keeps Search Console verified; never remove it). No A record for `iarise.ie` and no CNAME for `www` (Cloudflare adds its own when the site is connected to the domain). Keep the MX record. The `mail` record stays "DNS only".

## How Claude should work on the site

1. Read `README.md` and `docs/strategy.md` in the repository.
2. Make changes on a new branch. Build with `npm run build` and check the pages in a browser, on desktop and phone sizes.
3. Merge to `main` and push. That publishes the site.
4. Only work on the site from one chat at a time.

Iva often sends changes as screenshots with notes, or as a Word document with new words in red. Red means "add this" (it is black on the site). Struck-through text means "remove this". Keep her wording exactly unless she asks otherwise.

## How the site is built

- Astro, TypeScript and Tailwind. Fully static. Config for Cloudflare is in `wrangler.jsonc`.
- Fonts: Alegreya (headings) and Alegreya Sans (text).
- Colours: Restoration Red #CB5B59, Warm Coral #E1806F, Contemplative Blue #2C4681, Ivory #F8F1E8, Parchment #EFE4D4, Sage #426668, Gold #D9AD65.
- Written in Iva's first person.
- Link preview picture: `public/og-image.jpg` (1200 x 630, Iva's door under the night sky with "Underneath all pain, joy is hidden."), set for every page in `src/layouts/BaseLayout.astro`. LinkedIn, Facebook and WhatsApp show it when a link to the site is shared. An article can have its own picture (`shareImage` in `src/data/articles.ts`, files in `public/og/`); so far only the Jane Austen article does (its cameo and rose, made 15 December 2026 for her birthday post).
- Visitor numbers: Cloudflare Web Analytics (no cookies, no personal data), added by hand in `src/layouts/BaseLayout.astro` because Cloudflare's automatic setup does not reach a Workers site. Figures are in Iva's Cloudflare account under Analytics & Logs > Web Analytics, from 28 November 2026. The privacy page says so; keep it in step. Iva's own visits: opening `https://iarise.ie/?count=off` once on a device stops that browser being counted (a note kept on that device only; `?count=on` undoes it). Earlier visits on her devices before she did this are included in the figures.

**Settings in `src/config/site.ts`:**
- `url: 'https://iarise.ie'`
- `allowIndexing: true` (search engines can find the site)
- `showPlaceholders: false` (set to `true` temporarily to show gold "to confirm" notes for open items)
- `contact`: email, Instagram, LinkedIn (LinkedIn still empty)
- The main menu (`mainNav`) and the Journey dropdown (`journeyNav`)

## What is on the site

- **Menu:** Home, Journey with me (Spiritual Direction, Retreats & Speaking, Courses, Podcasts & Interviews), Books, Articles, Treasures, About. Vision is linked from the homepage and the footer. Contact sits at the bottom of every page; there is no contact page. Old `/writing/` links redirect to `/articles/` (`public/_redirects`).
- **Homepage (`src/pages/index.astro`):** a scrolling story "through the door". Iva's illustrated door (`src/assets/story/door-leaf.png`, boy removed) swings open as you scroll. Then nine chapters: I Through the door (snowflakes turn into roses), II The golden thread (3D shamrock), III The wounded heart (the crack fills with gold), IV The inner diamond, V The dark night, VI The battles, VII The key of forgotten dreams (3D key), VIII Companions on the way (St Philip Neri's flame and St Thérèse's heart, both taken from Iva's key artwork; St John of the Cross's glowing cross; St Patrick's shamrock), IX Arise. Then a welcome from Iva, the Journey with me cards and "Take your time". A link under the door skips to the welcome.
- **Golden thread (homepage):** two fine twisted gold strands with a soft glow, revealed as you scroll from chapter II down. Small glints of light travel down it. It moves like a hanging thread: swinging from the top of the screen (the gold loop moves most), leaning softly while scrolling and swinging back to rest like a pendulum when scrolling stops, with a tiny slow sway at rest (a damped spring in `index.astro`). It ends in a small golden ring with a twinkling sparkle (`#thread-end`), as in Iva's illustration in The Year of Celebrations; the whole thread, with its natural tapering end and the ring, slides down as the reader scrolls (as if being pulled; its end stays about 3/4 down the screen, Iva asked for it not to reach the bottom) and back up when scrolling up (done by the browser with a sticky holder, not by script, so the end glides steadily; a script-driven version trembled and lagged like a "nervous wagtail" on phones). The loop is the thread itself: the script (`shapeLoop`) carries the same strands, glow and glints on past the end and curls them once round, worked out in pixels so it stays round. There is no separate ring element (Iva: it must be all one thread). The loop is filled with gold (radial gradient) and has a small point of light on its right, as in her illustration. Iva rejected: a ring left detached, a ring that fades, a ring stuck onto the cut strands, and a thread drawn full length before scrolling. Driven by script in `index.astro` (not CSS animation) so it also shows on computers set to reduce motion; it runs only while on screen. Iva asked to try it and said it can be removed if it doesn't work.
- **Scroll animation:** each chapter gets a CSS variable `--p` from 0 to 1 as you scroll. It works even when a visitor's computer has "reduce animations" on (Iva's desktop does). Only the big zoom through the door is switched off for those visitors (`data-door-zoom`). Use units in CSS stroke values (for example `calc(... * 1px)`), because some desktop browsers ignore unitless values.
- **Back to top:** a quiet "Back to top" link with a small gold arrow in the last line of the footer on every page (`src/components/BackToTop.astro`, used in `Footer.astro`). Iva found a floating button distracting, so keep it in the footer. There is also a small gold arrow, bottom right (`src/components/ScrollUpArrow.astro`), that only appears when someone clearly scrolls back up (two or more upward scrolls covering most of a screen, or one long sweep of more than a screen, away from the top; on phones each new touch counts as a new scroll, because the page keeps gliding between quick swipes) and hides again after 4 seconds unused, on scrolling down, or near the top.
- **3D emblems:** Iva's golden shamrock and key spin, turn towards the mouse and burst into gold on tap. St Philip Neri's flame on the homepage is the left flame cut from the key artwork (`flame-face.webp` and `flame-edge.webp`) and uses the same effect. Component `src/components/Emblem3D.astro`, images in `public/emblems/`. Used on every page.
- **Courses (`src/pages/journey/courses.astro`):** "Love the Lord Your God", a four-week course on prayer, in person or on Zoom, with both posters and "Express your interest".
- **Events and retreats with dates:** one Markdown file each in `src/content/retreats/` (Iva's description as the text, her Ticket Tailor link as `registrationUrl`, shown as "Book your place"). `kind: event` puts it under "Upcoming events" at the top of Retreats & Speaking (that heading only shows while an event is coming up); otherwise it goes under "Upcoming retreats", which says "No retreats are scheduled just now" when empty. Finished events hide themselves after their end time. `banner: night` puts the date and title on the night sky from the homepage's Dark night chapter (twinkling stars kept off the words, dark hill; no moon: Iva felt a crescent looks like a Muslim symbol), as on the Advent prayer (that sky belongs with St John of the Cross). `image:` (a photo in `src/assets/retreats/`) shows Iva's own photo whole beside the date and title instead, never cropped so her signature stays; first used for the Alleluia day retreat, 13 February 2027, with her lily photo. `banner: green` puts the date and title on deep green with Iva's golden 3D shamrock (St Patrick day retreat, 13 March 2027; Iva asked for green and the shamrock). `banner: dawn` is a sunrise (deep blue to coral and gold, the sun over a dark hill), suggested by Claude for the January 2027 event "Begin the year with God" (Examen of the year and choosing a word for 2027, two parts with separate tickets). Iva makes her events on Ticket Tailor herself (pay as you go, no custom domain: it costs extra) and sends the link.
- **Podcasts & Interviews (`src/pages/journey/podcasts-interviews.astro`, under Journey with me; made 16 December 2026 because Retreats & Speaking was crowded):** "Watch": videos with Iva, listed in `src/data/videos.ts` (preview picture saved in `src/assets/videos/<id>.jpg`), played with `src/components/VideoEmbed.astro`: only the saved picture shows until someone presses play, then YouTube's privacy-enhanced player loads (no cookie banner needed; the privacy page says so). View counts are written by hand (`views`, rounded down so they stay true); plays on the site count as YouTube views. Preview pictures must show only Iva (the second video uses another frame, because YouTube's own picture shows a friar). "Listen and read": the Irish Jesuits podcast "Hope and Imagination" (with Pat Coyle, July 2025) and the Profiles in Catholicism written interview (Gordon Nary, September 2025), as cards with a summary in our words and a link that opens in a new tab (Iva prefers the interview to stay on their website; never copy their text). Retreats & Speaking keeps a short "Watch and listen" box linking here, and the About page's "watch me speak" links here. Not on the homepage (kept as a story). Iva did not want the Reclaim the Faith podcast featured (not her style).
- **Retreats & Speaking (`src/pages/journey/retreats-speaking.astro`):** under "Retreats I offer", a third card for the Alleluia day retreat (Lent; Iva's lily photo, Isaiah 35:1) stays hidden until its first date is over (13 February 2027, 5.30pm), then shows by itself (`data-show-after`, checked at build and in the browser), as Iva asked. The St Patrick retreat card (golden shamrock on green instead of a poster, `emblem` on `OfferCard`; quote from Fr Robert Kane SJ) follows after 13 March 2027. Iva's added intro line, "A Lenten retreat on the healing practice of not singing Alleluia, and a retreat on St Patrick.", shows now (Iva offers all four retreats); only the two cards wait for their dates. The first intro sentence stays (Parts 1 and 2 came from one two-part talk). Also two day retreats, "Where there is no love, put love" and "Healing past wounds: forgiveness and writing a new story with your life", with posters. The posters show past dates and prices, so the page text leaves those out. Also a list of talks given.
- **Books (`src/pages/books.astro`, one file per book in `src/content/books/`):** covers from Iva's print files, descriptions from the back covers, and Amazon links for the two children's books (Veronica's Bookstore and its sequel The Year of Celebrations).
- **Articles (`src/data/articles.ts`, page `src/pages/articles/[slug].astro`):** three published articles, each on a themed page (winter Narnia, Regency rose, or both): "My literary friendship with Jane Austen and C. S. Lewis", "When Oxford turns into Narnia", "Jane Austen: 250 years since the birth of the literary giant". Research articles (one file each in `src/data/research/`, `research: true`, theme `carmel`: night sky with St John of the Cross's glowing gold cross, section headings, numbered notes) also appear under Research on the Books page, above the books, each marked with the gold floral heart ❦ that ends every article (Iva preferred it to the cross). First: "St. John of the Cross – Hope for the Hopeless Places" (Teresianum 70, 2019/2, 569-582), typed from Iva's PDF without her email, signed "© Dr. Iva Beranek". Second: "Contemplation: the greatest work of all" (Beacon, CACS Oxford, Issue 7, Summer 2026), typed from photos of the magazine, with the 12 numbered notes taken from Iva's own Word file (she disliked how Beacon gave the sources), without the magazine's note about Iva, her email or the magazine's photos. It has its own look (theme `silence`: deep sage summer night, fireflies drifting down, a meadow, the floral heart ❦ in the dividers); Iva wants every article to look different at the top. One more research article to come.
- **About (`src/pages/about.astro`):** under "Beyond work", Iva's fox story with four of her own photos (`src/assets/foxes/`, signed "Iva Beranek Photography"; keep the signature, never crop it out). Photos are saved without hidden location or camera details.
- **Treasures (`src/pages/treasures.astro`):** what Iva treasures, in her words. Not a blog.
- **Vision (`src/pages/vision.astro`):** the fuller story and the ARISE values.

## Still open

**Next jobs Iva has asked for (as of 2 December 2026):**
- Colouring books for sale (built 4 December 2026, waiting for Iva's Stripe key before going live): Book 1 goes with Veronica's Bookstore, Book 2 with The Year of Celebrations. Each sits under its own book on the Books page (`colouring` in the book's Markdown file), showing only its title page, never a colouring page. €4.99 each, €7.99 for both (Iva's prices). Stripe card fees can't be added on top in the EU. How it works: `src/worker.ts` (runs only for `/api/*`, see `wrangler.jsonc`) sends the buyer to Stripe Checkout (Iva's existing Stripe account, also used by Ticket Tailor; promotion codes allowed, so 100%-off codes give free copies), then to `/colouring-books/download/` (kept out of search engines and the sitemap). Each book can be downloaded 3 times within 7 days; buyers are not told the number (Iva: "That is only for us to know"), only "For personal and family use only. Please don’t share it with others. No reproduction allowed." and the end date. The PDFs live only in Cloudflare KV (namespace `SHOP`, keys `file:veronica` and `file:celebrations`, uploaded from her Desktop folder "Iva books - 2021 & 2025 & 2026"); never put them in `public/` or in the code (the GitHub repository is public). Orders are kept in KV as `order:<Stripe session id>` with only the book and download times, so Claude can tell Iva how many downloads were used (`npx wrangler kv key list --binding SHOP --remote`). Each press of a Buy button is also counted, per day and per book, as `presses:<YYYY-MM-DD>` (for example `{"veronica":2,"both":1}`, nothing about the person; from 9 December 2026), so Claude can tell Iva how many people started to buy compared with how many paid (`npx wrangler kv key get presses:<date> --binding SHOP --remote`). Stripe's account-wide receipt emails stay off (they would also go to Ticket Tailor buyers); the site asks Stripe for a receipt for each paid colouring book order instead (`sendReceipt`, needs Charges: Write on the key). A sentence about the right to cancel ending once the download starts was offered; Iva is still thinking about it, so it is not on the checkout. The privacy page says so. Iva creates the Stripe key herself and adds it in Cloudflare as the secret `STRIPE_SECRET_KEY`; never handle it. To try the shop on a computer without Stripe, put `DEMO=1` in `.dev.vars` (never in Cloudflare) and run `npx wrangler dev`.
- Ticket Tailor: an online event on 12 December 2026. She may use a custom domain such as `tickets.iarise.ie` (a paid Ticket Tailor add-on). Ticket Tailor gives a CNAME record to add in Cloudflare DNS, set to "DNS only"; ask her before adding it. Then maybe a "Book your place" button on the right page of the site.
- Optional idea, not yet answered: on the Vision page, link "Love the Lord Your God" to the Courses page.

- LinkedIn link
- Dates for upcoming retreats and courses; how spiritual direction sessions work
- Which roles on the About page are still current
- Book reviews from the back covers (Ivana Han, Lauren Heithaus, Megan Madden and one more), if Iva wants them
- RTÉ "A Living Word" recordings
- A higher-resolution portrait
- What each part of the key stands for, for hover labels on the 3D key

**Wording choices still to confirm with Iva:** "where Heaven is a limit" on the Vision page (kept as written); the Oxford talk says "given yearly at Boars Hill, Oxford", though 2024 was in London; the Jane Austen article was typed from photos of the printed pages.

## Content rules

- Never invent reviews, qualifications, events, dates or prices.
- Don't publish Iva's private phone number or address. iarise.ministry@gmail.com is the public email.
- Spiritual healing is never presented as a substitute for medical or psychological care.
- Narnia, Lucy, Aslan, C. S. Lewis and Tolkien can be named in text but never drawn: no lion, lamppost or wardrobe.
- No photos of real people other than Iva.
- Quote modern writers in paraphrase, except inside Iva's own published articles.
- Never put passwords or keys in the code.

## Talking to Iva

Iva is not a developer. Explain things in plain English, in short sentences, without technical words. Tell her what changed on the site, not how the code changed. Before anything that can't easily be undone (deleting pages, changing domain or DNS settings), ask her first.
