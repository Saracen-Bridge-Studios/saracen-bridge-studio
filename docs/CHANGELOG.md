# Saracen Bridge Studio: revisions

Every change to the Studio gets an entry here, newest first, in the release that carries it. Each line points to its row in the issues register (`CIPHER_SARACEN_BRIDGE_ISSUES_REGISTER`, S-numbers), where the evidence and the test are. Installers are identified by their SHA-256; only the first 8 characters are shown.

Revisions before 0.3.1 are recorded only in the register (S-01 to S-23).

## 2.4.13 (25 Dec 2026), the emblem in your colours
Tim: "on the saracen brige logo button in the upper left ofd the working page have it stgill there but chaneg colors to match the theme color choice".
- New: the bridge emblem is back at the top left of every page, above "The Bridge", in the colours of the theme you pick. (S-202)

## 2.4.12 (25 Dec 2026), pick your colours at the gate
Tim: "also have the theme color choice on the log screen as well".
- New: a Theme button at the top right of the sign-in page, with the same eight themes. The gate, the pass and Jonny change as you pick, and the Studio opens in the same colours. (S-200)
- New: a Bug list button in the top bar, for Tim and Jon only, headed "For Jon and Tim's eyes only". Open reports come first; patched ones are crossed out. Tick one to cross it out. Tim: "for admin like jon and i have a botton on the top right that shows bug report items anbd have a mark through them if they are patched". (S-201)

## 2.4.11 (25 Dec 2026), shooting in more than one place
Jon, 23 Dec: "We need to account for more than one location country city, state region for schedule & budgeting".
- New: add as many countries, regions or cities as the film shoots in, and choose where each of the script's locations is shot. Each place is scheduled as one block. (S-199)
- New: each place is priced on its own country's rate card for the days shot there, converted into the main budget's currency, and shown on its own row on the page and on a Places sheet in the workbook.
- Travel, accommodation and per diems, and local prep and wrap, are listed as lines to price for each place, never counted as zero. The plan assumes the crew is hired locally.
- A film shot in one place gets exactly the same schedule and budget as before.

## 2.4.10 (25 Dec 2026), nothing you type is lost, and Jon's list
Tim: "for the auto sign out make sure to save anything if someone is typing into a window ... so it reloads and avoids lost work". Jon's bug reports, 22 Dec.
- New: what you're typing is saved a second after you pause, and put back when you sign in again or reload, on the page and tab you were on, chat with Jonny included. It's kept in your own folder on the server, not in the browser. Never passwords, keys or anything in Settings; a file you'd chosen has to be chosen again. (S-192)
- New: Rename, on any project's page and in the Library. It covers every item with that name and its Word reports, and the Studio never changes it back. (S-193, Jon)
- New: notes on each project, with name and date. (S-194, Jon)
- New: a Setup guide that ticks itself off, in the menu and on Home until it's done or hidden. (S-195, Jon)
- Changed: the line on the sign-in page is now "Bridging the gap from script to screen". (S-196, Jon)
- Fixed: an empty Library on the web said everything stays on this computer. (S-197)
- Fixed: the cast package for a sales estimate was kept per computer, so a second person signing in on the same browser would have seen it. It's now kept per person. Tim: "no one should be able to see other users info other than jon and i". Checked with a second member trying every address on the site: nothing of anyone else's came back. (S-198)

## 2.4.9 (25 Dec 2026), the music plays every time
Tim: "the sound still cuts out and only works half the time  im on my 5090 so thats not the issue".
- Fixed: the music is loaded whole and made ready while the page opens, ahead of the 3D, and starts with your first click, tap or key wherever it is. Before, a player not ready 0.4 seconds after signing in left the ride silent. (S-191)
- Fixed: the last chord dies away on its own; it used to be faded, then cut, as the page changed. (S-191)
- Fixed: Mute and Play music carry on from the same place. (S-191)

## 2.4.8 (25 Dec 2026), straight to Home
Tim: "take out the first bridge crossing after you go through the studio its not needed".
- Removed: the bridge crossing between the lot and Home. The drive goes through the gate, down the lot and straight to Home, about four seconds sooner, and the music is cut to end with it. (S-190)

## 2.4.7 (25 Dec 2026), signed out after 30 minutes away
Tim: "make sure log in time out to the log in page when no use for 30 min that way updates get oushed to every user and better security".
- New: thirty minutes with no mouse, key, touch or scroll in any open tab signs you out to the sign-in page, with a minute's warning and a Stay signed in button. The server enforces it too. It was 12 hours, and an open page never counted as unused. (S-189)
- Changed: this update signs everyone out once, so every open page picks up the new version. (S-189)
- AI work carries on after you're signed out, and now keeps the server awake until it's finished. (S-189)

## 2.4.6 (25 Dec 2026), The Bridge
Tim: "we are calling it The Bridge now not saraacen bridge so lets make that chane everywhere  take out the opurple saracen brisge logoi for now too".
- Changed: the name is The Bridge on every page, the 3D gate and water tower, Jonny, the Room, the AI's instructions, Word reports and the sales workbook's titles. (S-188)
- Removed: the purple and gold logo, from the pages, the opening screen, the browser tab, the Room's icon and new Word reports. The name stands in type until there is a new logo. (S-188)
- Kept: Jon's own files, folder names, web and email addresses, links into the iPhone app, and anything already saved. The desktop installers and the iPhone app change with their next build. (S-188)

## 2.4.5 (25 Dec 2026), happy holidays
Tim: "can we have a happy holidays message on the studio message today for the saracen bridge", then "put some christmas lights around as well make it feel like chritms  maybe a tree and some snow".
- New: the sign over the studio gate, the line on the sign-in page and the greeting on Home say "Happy holidays" from 24 December to 1 January, then go back to normal by themselves. (S-186)
- New, for the same days: a lit tree with presents by the gate, wreaths, coloured lights on the gate, walls and stages, and falling snow with drifts and white rooftops. The snow follows the ride in, and Home's bridge has snow and coloured lights. (S-187)

## 2.4.4 (22 Dec 2026), music on, and kinder to ordinary laptops
Tim: "Flawless but this is a 5090 laptop", "No music though", "Maybe a little button that says animations off", "where did the book opening animation and the bridge crossing animations go?".
- Back: the bridge crossing. The studio gate (2.4.0) had replaced it; the ride now goes through the gate, down the lot, onto the deck and across the bridge, and the music's last chord lands over the water. (S-182)
- New: after the ride in, Home glides down to the script and it opens. Any click, key or scroll stops the glide. (S-182)
- Changed: the cello plays for everyone, rising quietly from the first click or key (browsers allow no sound before that). "Mute" stays in the corner, also during the ride, and is remembered. (S-180)
- Changed: "Stop motion" is now called "Animations off". (S-180)
- Fixed: on a computer that couldn't keep up, the bridge on Home stopped dead. It now draws fewer pictures a second and leaves room for the page. (S-181)
- Fixed: a slower computer stuttered its way down to a setting it could manage on every visit. What it managed is now remembered for a day. (S-181)
- Fixed: every ride after the day's first was cut from 7 seconds to under 4, and one slow moment could cut it further or make it jump ahead. It is the whole drive every time now; Skip is there for a hurry. (S-183)

## 2.4.3 (22 Dec 2026), the show plays for everyone
Tim, on his laptop: "Where did the whole 3 d going into yeh gates being greeted by Johnny ... It just logged into this", "It's a still image", then
"I want everyone to see the animations by default".
- Changed: the entrance, the 3D bridge, Jonny and the page turns now play by default on every computer, including those with Windows animations off.
- New: "Stop motion" on the sign-in page, for anyone who needs it still. It is remembered in that browser, and the pass then offers "Play the entrance". On a computer that asks for less motion, Home shows the same button once. Settings has the choice as before.
- The email typed so far is carried over when the page starts again. The password never is. (S-179)

## 2.4.2 (22 Dec 2026), Bach at the gate
Tim, 22 Dec: "the muic sucks i weanted more magical maybe something like a cello and a calssical piece", then "one of my favorite songs can we not get better version this is heavily synthised and not doing it justice".
- Changed: the music on the sign-in page is the Prelude from Bach's Cello Suite No. 1 in G (BWV 1007), a real recording by Philip Milman. The whole piece plays at the gate; when the gate opens it goes to its own last bars, and the final chord lands as you reach the bridge. A wrong password drops the music back instead of buzzing.
- The recording is licensed CC BY 3.0: business use is allowed, with credit. The credit shows beside the Sound button while it plays and is kept in ui/music/CREDITS.txt. (S-178)

## 2.4.1 (22 Dec 2026), actors first in Casting Director
Tim, 22 Dec: "under casting director you only have directors listed where did actgors go or is my version old".
- Fixed: the Director card stood above every part, so the actors were far down the page, and a script with no lead or supporting part showed no actors at all. Casting Director now has two tabs, Actors (first) and Directors.
- New: "Actors for this film": the best eight women and eight men for the budget and genre, and a search of the whole actor database, whatever the script's parts. Suggestions for each part follow underneath, as before. (S-177)

## 2.4.0 (22 Dec 2026), the way in
Tim, 22 Dec: "I want the log in page to make you feel like your logging into a virtual studio. Surprise me with creativity ... The log in page is your entrance it should feel like an experience. Think Disney land".
- New: signing in is arriving at the studio lot at night, in 3D. The lights come on from the far bridge towards you, the gate stands under the bridge's own arch, and the real bridge is framed in the gate at the end of the boulevard.
- New: the form is a studio pass on a lanyard, with Jonny on the gate. Sign in and he claps the slate, the pass is stamped, the gate lamp goes from red to green, your first name goes up on the marquee, the gate opens, and you ride past Stages 1 to 6 to the bridge under fireworks. A wrong password says so in words, and on the marquee.
- New: one searchlight follows the pointer, and clicking the sky sets off a firework. The marquee greets you by the time of day.
- New: Sound, off until switched on: an original arrival tune, the gate and the fireworks, all made in the browser.
- The full ride is about 8 seconds, once a day; after that about 5. Skip or Esc ends it. Motion off signs in straight away; no 3D shows a picture of the lot; it wears all eight themes. (S-176)

## 2.3.3 (22 Dec 2026), 3D on every computer, and a satin black
Tim, 22 Dec, on his laptop: "None of the 3d worked on my laptop everything is 2d and flat ... I wanted like a satin or matte black".
- Fixed: a computer with Windows' animations turned off, or a browser with graphics acceleration off, got flat drawings instead of the 3D and was never told. Now animations-off shows the real 3D bridge, script and Jonny standing still; no graphics acceleration shows a picture of them; and Home says why, with "Turn on motion" where one click fixes it.
- Changed: Settings > Display > Motion: Full now works even when the computer's own animations are off. A slow computer sees Jonny move less often instead of losing him.
- Changed: the white theme's panels and buttons have a satin finish: light rolls off the top edge and fades down over the matte black. (S-175)

## 2.3.2 (22 Dec 2026), white pages on the white bridge
Tim, 22 Dec: "Did you change the animation color on the bridge for yeh themes?"
- Changed: in the white and graphite themes the script pages crossing the bridge are clean white; the others keep cream paper. The drawn bridge, shown with motion off or without 3D, now takes each theme's metal too. (S-174)

## 2.3.1 (22 Dec 2026), white is the default
Tim, 22 Dec: "Make number three the default".
- Changed: everyone starts on Matte black & fluorescent white, now first in the list. Anyone who picks another theme keeps it. The loading screen matches the theme. (S-173)

## 2.3.0 (21 Dec 2026), themes
Tim, 21 Dec: "Could we have a small selector that says theme somewhere and have these as options and I think we do one a straight up matte black and clean fluorescent white".
- New: a Theme button in the top bar of every page, and the same list in Settings > Display. It changes as you click. Seven matte and satin themes: Matte black & champagne, Matte black & fluorescent white, Graphite & platinum, Aubergine & gold, Midnight blue & brass, Bottle green & old gold, Oxblood & champagne. Classic gold & purple is the look as it was, and is what everyone sees until they choose.
- The 3D bridge, the sign-in page, the script on Home and Jonny change with it. The logo keeps its own colours.
- Each person's choice is kept in their own browser.
- Fixed: Jonny's spotlight darkened the page behind him instead of lighting it. (S-172)

## 2.2.0 (21 Dec 2026), Jonny's chat is a small window
Tim, 21 Dec: "I think maybe a chat window is a better way to go for talking to him not a one third page".
- Changed: the chat is a small window in the corner, with Jonny standing on top of it. The page underneath stays usable while it's open.
- New: drag it by its top bar; it remembers where you left it and can't leave the screen. Double-click the bar to put it back. A button makes it bigger for long answers. On a phone it's a sheet at the bottom.
- Fixed: the hint in the typing box sat too low. (S-171)

## 2.1.0 (21 Dec 2026), Jonny in 3D
Tim, 21 Dec: "Could we animate Johnny more give him a Hollywood voice maybe make this magical. It's Hollywood".
- New: Jonny is a real 3D character: the same clapperboard, now lacquer and gold with white gloves, patent shoes and a bow tie. He breathes, blinks, glances at your pointer, straightens his tie, taps his foot and waves when you point at him.
- New: he acts out what he's doing. He leans in while you type, thinks with a hand to his chin and stars circling, talks with his mouth and hands, looks worried when something fails, jumps when something works, and snaps his clapper when an answer is finished.
- New: once a day, on Home, he walks on in a spotlight, takes a bow and calls "action" in a burst of gold dust. Click anything and he gets out of the way. With his tips off, he doesn't do it.
- Changed: he writes with a touch of old Hollywood, in one short phrase at most, never in steps, figures, notes or bad news.
- Motion: Still, a computer set to reduce motion, or one that can't draw him keeps the drawn Jonny. He runs at half rate when idle to save the battery. (S-170)
- Not in this version: his speaking voice, which needs Tim's yes to download a voice model.

## 2.0.1 (21 Dec 2026), tool pages and Settings laid out properly again
- Fixed: on 2.0.0 the main panel on the tool pages sat on top of the panels below it, and Settings lost its two columns. The new script on Home used three style names (`wide`, `stack`, `pg`) that those pages already had. They now have their own names, and a test stops new styles from borrowing a page's names. (S-169)
- Cause: the names came in with 2.0.0's last fix, after the check of every page. Every page was checked again for this release.

## 2.0.0 (21 Dec 2026), the bridge in 3D, and a script that turns its pages
Tim, 21 Dec: "can we bring 3d, or book like animation to this site, it still has an older look to it isnt there ways to make this look like its from the future".
- New: a real 3D bridge on the sign-in page and Home: gold arches, moving water that reflects them, and script pages drifting across. It follows the pointer, and scrolling Home moves you along it. Signing in flies you over the deck and into the Studio.
- New: the Suite is a screenplay lying open on Home, a spread per department, set the way scripts are. Pages bend as they turn: use the arrows, the coloured tabs (a script's revision colours), the arrow keys, or drag a page across. Every tool is a real link, and what you last worked on is on the left page.
- New: going from one page to another turns the page you're leaving.
- Settings › Display › Motion: Full or Still. A computer set to reduce motion gets Still by itself. A computer that can't draw the bridge smoothly gets less detail, then a still picture, and one that can't draw it at all keeps the drawn bridge. Small windows and phones keep the plain list of tools.
- Nothing loads from outside: three.js (MIT) and Courier Prime (OFL) are bundled. The scene is about 150 KB to download, only on the two pages that show it. (S-168)
- Checked in a browser with software graphics. Speed on a real graphics card is not measured yet.

## 1.6.0 (21 Dec 2026), a better Jonny
Tim, 21 Dec: "what anout johnny can he be improved?  rule 1".
- Fixed: on the web version Jonny told people everything runs on their own computer, with no server or sign-in behind it, and to send a log file that web users don't have. He now knows which version he's in, and so does the "Something went wrong" message.
- He understands everyday questions. His document search only matched exact words, so "how much can I borrow against presales" missed. Measured on 41 everyday questions: the right tool's document came first for 12 before and 39 now (19 of 20 on a set written before the change).
- He reads the whole saved result you have open, not only the first part of the screen: priced totals, biggest lines, what isn't priced, and warnings. Cast allowances are kept apart from the priced total, as the budget keeps them. Only while "Reads this page" is on, and only from your own Library; the Cloud notice says so.
- He's briefed only on the tools your question is about, which halves what the AI has to read before answering (about 4,450 to 2,150 tokens).
- Answers now have Copy, "Not right?" (opens a bug report with the question and answer filled in) and suggested ways to go on. Suggested questions fit the page. Admins can open the document sections he looked at; the label says "From Saracen Bridge's documents" only when his answer names one, otherwise "Where Jonny looked".
- The conversation survives a reload in the same tab, and is cleared when you sign out.
- Checked in a browser with a stand-in AI. Not yet checked with a live model. (S-167)

## 1.5.1 (21 Dec 2026), Report a bug, on every page
Tim, 21 Dec: "i need a small button somewhere for bug report sections each page should have its own button so we know what page it was an issue and have an area where someone can type the bug and attach a scrfeenshot".
- New: a small Report a bug button in the top bar of every page, and in Jonny's panel. It fills in the page, the open tab and the film, takes up to 5,000 characters and three screenshots (attach, paste or drop; PNG, JPEG or WebP, 10 MB each), and keeps what's typed if the box is closed. It also sends the Studio version, browser, window size and any error the page hit, and says so.
- New: Bug reports in the menu, for admins only on the web: open and fixed, with a link to the page, the screenshots, and Mark fixed. Members see their own reports and whether they're fixed. Reports are saved with the team's files, so they're backed up with everything else. On the desktop Studio they stay on that computer.
- Not yet: the daily email of reports to Tim and Jon (it needs a sending service). (S-166)

## 1.5.0 (21 Dec 2026), a new look: the bridge, and a lot less noise
Tim, 21 Dec: "do a nice pass on the site and lets see if we can modernize and make it look a little clasier rule 1 on future looking sites".
- Sign-in and Home open on a bridge drawn in fine gold lines with purple light under it (ui/brand/span.svg, an original drawing; Jon's logo is unchanged). The new-password page matches and is still unlisted.
- Home greets you by first name on the web, with one search bar and one gold button. The tools are set like a film's credits, by department, instead of fourteen matching cards; the filter buttons went with them, because every tool now shows under its department.
- Solid gold means "press this"; a soft gold gradient means "you are here" (his 13 Oct gradient rule, quieter). Gone: the metal shine, sweeps, glows, film grain, spaced-out capitals, and boxes inside boxes. Figures sit in a ruled line instead of separate boxes.
- Nothing in the menu moved, and every page works as it did. Jonny is a size smaller, and pages end with room for him. (S-165)
- Checked: all 18 pages at 1440 px, the signed-in web version, the Room, a saved script, search, a pop-up and Jonny's panel; sign-in, Home, Scheduling and Casting at phone width.

## 1.4.0 (21 Dec 2026), a Director category, and 55,000 actors and directors from Wikidata
Tim, 21 Dec: "we need a director catagory just like cast we need the db fi9lled in with cast and directors from imdb and other sites"; "go ahead".
- New: Casting Director has a Director card above the roles, like a cast part. Directors come from the Saracen Bridge Director database (500, with scorecard and fee model), matched to the film's budget and genre: out of reach when their proven minimum budget is higher or their lowest modelled fee is over 15% of the budget (the database's own fees average about 6%), a stretch at 10–15% or above their largest proven budget; best core score first, the film's genre first. Each shows tier, score, fee range (and the budget it's modelled on), proven budget range, genres, why, and what to watch. Search by name; add to the package as Wish list. (S-163)
- New: 28,036 actors and 27,712 directors credited on feature films with an IMDb ID since 2015 (actors with two or more films), from Wikidata, which is free for commercial use. IMDb's own terms forbid scraping and its free files are non-commercial, so IMDb data needs a licence; every name keeps its IMDb ID so licensed figures can be joined later. 880 of the 1,004 valued actors and 461 of the 500 valued directors were found and linked, not duplicated. The new names are facts only (born, nationality, films, latest year, IMDb link), marked "not yet valued" until the Saracen Bridge formulas score them; they appear under the actor and director name searches and can go into the package as Wish list, where they count for nothing. Built by tools/build_talent_people.py. (S-164)
- Tested: a $5m horror film's director shortlist holds nobody over budget, genre first; without a budget, best score first; the Wikidata names are there, linked to the valued, with IMDb IDs, and valued names stay in the valued search; the Casting page checked in a browser.

## 1.3.21 (9 Dec 2026), the budget's top sheet in full, and Jonny Bravo
Tim, 9 Dec: "scrolling through schedule and budget budget top sheet is clipping when scrolling and displaying incorrectly"; "its with johnny lets also call johnny johnny bravo on the first time you interact with him".
- Fixed: the top sheet sat in its own box capped at about three-quarters of the window, so it was cut off mid-row while the page scrolled. It now shows in full, down to the totals. (S-162)
- Fixed: "Lines to price" showed "[object HTMLDivElement],[object HTMLDivElement]" instead of the lines, and other budget tabs could show the word "null"; every tab now draws what it holds. (S-162)
- Fixed: Jonny's dock and his tips sat on top of the table's right-hand column. While you scroll he fades back and lets clicks through, and a tip he's showing closes. (S-162)
- New: the first time you meet him, Jonny introduces himself as "Jonny Bravo, but call me Jonny". (S-162)
- Tested: a real budget built and scrolled in a browser here: the top sheet runs to its totals, Lines to price lists its lines, Jonny steps back while scrolling.

## 1.3.20 (9 Dec 2026), the laptop's data loads from a "Seed" folder too
Tim, 9 Dec: "Jon's [login isn't working either]".
- Fixed: the laptop's zip was uploaded into a folder named "Seed"; R2's names are case-sensitive and the Studio looked only for "seed", so it started empty and no one could sign in. It now finds the folder and SaracenStudioWeb.zip whatever their capitals, or a lone .zip in that folder. (S-161)
- Changed: the reset page has Show buttons for the reset code and the new password.
- Tested: the seed is found as Seed/, SEED/ or seed/, with the zip in any capitals; a folder with two unnamed zips is left alone.

## 1.3.19 (9 Dec 2026), the password reset is off the public sign-in page
Tim, 9 Dec: "This should not be listed on our public sign in area."
- Changed: the sign-in page no longer mentions a reset (1.3.17 also showed the form open, because the page's own style overrode "hidden"). The reset form has its own page at /reset, linked from nowhere, on Cloudflare only; it still needs the reset code, checked at Cloudflare's front door, one password per code. (S-160)
- Tested: the sign-in page has no reset wording; /reset answers on Cloudflare and nowhere else.

## 1.3.18 (9 Dec 2026), a deploy replaces the running web Studio straight away
Tim, 9 Dec: "Why are you taking 15 min to push this ?"
- Fixed: after a deploy, Cloudflare kept the old Studio running until it went to sleep, so 1.3.17 wasn't served for over 20 minutes. Now the first visit after a deploy checks the running Studio's version against the deploy's; if it's older, the old one is stopped (told to save first, so its last changes go up to R2) and the new one starts. (S-159)
- Tested: a test fails unless wrangler.jsonc's STUDIO_VERSION matches the Studio's own version, so the check can't compare against a stale number; the Worker type-checks.

## 1.3.17 (9 Dec 2026), "Forgot your password?" on the web Studio
Tim, 9 Dec: "we need to enable to reset passwords there is no option here".
- New: the sign-in page on Cloudflare has "Forgot your password?". You give your email, the reset code and a new password. The reset code is a setting Tim or Jon makes in Cloudflare (Workers › saracen-studio › Settings › Variables and secrets, a secret named STUDIO_RESET_CODE, at least 16 characters). Only Cloudflare's front door sees the code; each code sets one password, and every session of that person ends. Without the setting, the option says it's switched off. (S-158)
- Unchanged: admins are still made only on the host; this changes a password, never who is an admin. An admin can still give a member a new password from the Team page. The desktop and a web host on a computer have no such option.
- Tested: the reset works once per code, refuses a used code, refuses without the check from the front door, ends the person's sessions, and doesn't exist outside Cloudflare; the Worker's code type-checks.

## 1.3.16 (9 Dec 2026), the Cloudflare deploy runs when the deploy branch moves
Tim, 9 Dec: "Laptop isn't an option anymore let's update the server and get it up".
- Changed: the GitHub workflow that builds the web Studio and deploys it to Cloudflare now runs by itself whenever the cloudflare-deploy branch is updated. It could only be started by hand before, and GitHub hides a by-hand workflow that isn't on main, which we never merge into, so there was no button to press. Cloudflare's own Git connection can't see this repository from Jon's GitHub, so this workflow is the deploy route. (S-157)
- Tested: a test reads the workflow and fails unless it deploys on a push to cloudflare-deploy and still allows a run by hand.

## 1.3.15 (3 Dec 2026), admins see everyone's projects, and the 1.3.14 audit's fixes
Tim, 3 Dec: "jon and i have admin meaning we see everything including everyones projects that will always stay that way".
- New: on the web, an admin (Tim or Jon) can look at any person's Library, including people whose sign-in was later removed: a "Whose Library" picker on the Library page, and a gold band on every page while looking that says whose it is, with "Back to mine". Scripts, coverage, films, files and AI history all open as that person sees them. Looking is look-only, so nothing is run, changed or removed in someone else's Library and a member's own AI key is never spent by someone else; the admin's own sign-in and AI settings stay theirs. (S-150)
- Unchanged: a member still sees only their own work. The picker and the switch answer admins only, and a hand-made cookie does nothing for a member.
- Fixed (audit, critical): the Agreement builder's draft name was used as a file path and pattern, so a member could copy any file on the server into their own run, the sign-ins and other people's scripts included, and drop files into other folders. The name now keeps safe characters only. (S-151)
- Fixed (audit, critical): on Cloudflare, a failed look at R2 at start-up was taken for an empty bucket; the Studio started blank and its next copy-up would have erased everyone's data. R2 must now answer before the Studio starts (it asks again for about half a minute, then the container stops and the next visit tries again), a container whose restore didn't finish never copies up, and a folder missing the sign-ins is never copied over R2. (S-152)
- Fixed (audit): an upload's name as sent (with ../ in it) was kept and read back by the AI jobs, so a member could feed a server file to their AI. Only the file's own name is kept, and older runs are read the same way. (S-153)
- Fixed (audit): a member with no AI key of their own fell through to the host computer's engine; now they're told to add their own. Members no longer receive the team engine's address and access key from the settings, and their AI status says "your own account". (S-154)
- Fixed (audit): wrong passwords are counted per address they come from, so guessing from elsewhere can't lock Tim or Jon out of signing in; only two password checks run at once, so a flood of sign-ins can't use up the container's memory. (S-155)
- Fixed (audit): some long titles made an item impossible to open or remove; downloads failed for titles in other alphabets (東京物語, Żywot); an uploaded file ending in .db went up to R2 empty; settings, keys and AI choices are now written whole, so a stop mid-write can't leave them cut short. (S-156)
- Tested: each fix has a test that fails on 1.3.14 and passes now; the R2 protections were run against a real rclone with R2 made to fail. 366 tests pass.

## 1.3.14 (3 Dec 2026), members bring their own AI key
Tim, 3 Dec: "only jon and i can use the open api no one else they need to use their own".
- Changed: on the web, only admins (Tim and Jon) run on the company's AI account. A member's writing tools and Ask Jonny run on their own Claude, ChatGPT or Gemini key, added under Settings › AI brain; it's checked with the provider, kept sealed in that member's own folder, used for their work only, and never shown to anyone. Members can't pick Gemma on the host or change the company's setup. (S-149)
- Checked: each person's Library stays private (1.3.11), and the desktop's own key settings stay closed on the web.

## 1.3.13 (3 Dec 2026), the web Studio on Cloudflare Containers
Tim, 3 Dec: "we need to get the containers working".
- New: packaging/cloudflare runs the web Studio in a Cloudflare Container behind a small Worker, so the laptop no longer has to host it. The data folder lives in an R2 bucket: brought down at start, copied back every two minutes and at stop (databases through SQLite's own backup), and the laptop's data comes across from one zip on first start. A manual GitHub workflow builds and deploys it. (S-148)
- Changed: in a container, sign-ins are kept on disk as hashes of the cookie ids, so people stay signed in when the container sleeps; the web host can listen on all addresses when STUDIO_BIND says so, with Cloudflare in front. (S-148)
- Tested: the container image built and ran here; a login and a script survived the container being replaced, the same cookie stayed signed in, and a seed zip unpacked on first start. 356 tests pass.

## 1.3.12 (30 Nov 2026), only Tim and Jon are admins, and Jon's other fixes
Tim, 30 Nov, passing on Jon: anyone who signs up can see Jon's private films and quotes; "no one but Jon and I should have admin access".
- Changed: the website now adds member logins only. A member uses the tools and sees only their own work (the 1.3.11 private Libraries). An admin login can be made only on the host computer, and a new host command, make-member, takes admin away from a login; the last admin always stays. (S-145)
- Changed: the Team card no longer offers an Admin choice and says who sees what. (S-145)
- Fixed: a script could be listed under debris from its title page, such as '4"(3' (Jon's Library, 25 Nov). A title must now be mostly words; otherwise the file's name is used, and titles already saved that way are put right on start. (S-146)
- Changed: lines the budget can't price (rights, producers, director, casting and the rest) now have their Amount box right in All lines as well as in Lines to price, with Update the budget under the table; the two boxes stay in step. (S-147)
- Changed: when Gemma isn't ready on the host, the AI brain card says how to switch to Claude, ChatGPT or Gemini. (S-147)

## 1.3.11 (28 Nov 2026), everyone's work is private on the web
Tim, 28 Nov: "Anyone who logs in to web Saracen can see Jon or my full files and history and films. User permissions need to be set."
- Fixed: on the web version every sign-in now has its own Library: their scripts, coverage, schedules, budgets, casting, sales estimates, brand shortlist, agents list, Removed list and AI queue. Nobody else sees them, admins included. Asking for someone else's item by its address gets the same "isn't in your Library" answer as an item that never existed. (S-144)
- Changed: the AI queue still runs one job at a time on the one engine, taking turns between people, so one person's long list doesn't hold everyone up. Someone waiting behind another person's job sees "Another person's work", never its title. Scanned scripts being read show only to the person who sent them. (S-144)
- Changed: the Library everyone could see before 1.3.11 was Tim's and Jon's work, so on first start it is copied to each admin's own Library (each can remove what isn't theirs) and the shared copy is moved aside into a backup folder on the host that the page can't reach. Members start empty. Waiting AI work is kept in one admin's copy only, so it doesn't run twice. (S-144)
- Changed: on the web, the team-wide settings can be changed by an admin only. (S-144)
- Fixed: the budget's summary line read "Spain, , crew tier 2" when no region was set; a blank region is now left out. (S-143)

## 1.3.10 (22 Nov 2026), a key is checked before it's kept
Tim, 22 Nov, after a key's ID was pasted, "Key added" showed and nothing worked: "build a working piece of software".
- Fixed: Add now asks the provider's account before keeping a key, on the web version and the desktop. A refused key isn't saved, and the message says why; when it doesn't start the way that provider's keys do (sk- for OpenAI, sk-ant- for Anthropic, AIza for Google), it says it may be the key's name or ID and to copy the secret. "Key checked and added" means the account accepted it. (S-142)
- Changed: Remove key asks first. (S-142)
- Fixed: every save on the page (the AI brain, the cloud card, casting, agents, settings) treated a refused save as a success, because the page's save call never checked the answer. A refused save now shows "Not saved" with the reason. This is how a rejected key could show as added. (S-142)

## 1.3.9 (22 Nov 2026), the provider's real reason gets through Cloudflare
Tim, 22 Nov: step 3 said "bad gateway" while the Studio itself was running.
- Fixed: when a cloud AI account or an AI engine fails, the Studio now answers 424 with the reason (a wrong key, no API access) in place of 502. Cloudflare swaps a 502 from the Studio for its own "bad gateway" page, which hid the real reason. (S-141)

## 1.3.8 (22 Nov 2026), no more gpt-5.5
Tim, 22 Nov: "stop using gpt 5.5 it's discontinued", "fix the model 5.5 to actual mini model".
- Changed: the Studio's ChatGPT model is now gpt-6.1-terra, OpenAI's current mini model (named on OpenAI's deprecations page as the replacement for the mini line), and it's used only if the account lists it. With no model chosen, the Studio uses the first model the account itself lists, so a retired name is never sent. (S-140)
- Changed: the desktop Model box lists only the account's own models (no "Studio's default" entry); when nothing is saved, or the saved model is gone, it picks from the list and saves it. Each provider's main family is listed first. (S-140)
- Fixed: on the web version, outside links (such as Open the ChatGPT key page) did nothing: they were sent to the desktop's link opener, which the web version switches off. The browser now opens them. (S-140)
- Fixed: a failed step showed a warning with no words when the host sent no reason (a bad gateway, for one). Every failed call now says what happened in plain words. If the account can't list its models, step 3 says why, with Try again and a box to type the model's name. (S-140)
- Tests: tests/test_web_host.py (8).

## 1.3.7 (22 Nov 2026), the desktop model list fills as soon as a key is pasted
Tim, 22 Nov, on the desktop Cloud AI card: "still won't show the api".
- Fixed: the desktop Cloud AI card waited for Save before asking the account for its models. A pasted key is now saved at once and the list fills by itself; if the account doesn't answer, the reason shows on the card; Refresh the list with no key says to paste one. (S-139)

## 1.3.6 (22 Nov 2026), choose the model from the account's own list
Tim, 22 Nov: "i need the models listed from the api for the cloud ai, we don't know what models to put and it's not
working, so ping the api, api tells us what models are available and we choose it".
- Added: step 3 of the AI brain picker asks the cloud account which models it offers today and lists them to choose from (Refresh the list; plain message and Try again if the account doesn't answer). Step 4, OK, saves the provider and the chosen model together. The old separate model box is gone. (S-139)
- Fixed: the server's own key was missed for the default provider when STUDIO_AI_PROVIDER was left unset. (S-139)
- Tests: tests/test_web_host.py (7).

## 1.3.5 (22 Nov 2026), a reload always gets the newest Studio
Tim, 22 Nov: "make sure the reload button kills cache so they get the latest updates when using the web version".
- Fixed: pages now name the Studio's files with the release stamp, and pages and files are sent as "check with the server first", so a reload gets the newest version through the browser and through Cloudflare. (S-138)
- Added: when a newer Studio is put on the server, open pages show "A new version of the Studio is ready" with Reload now (checked once a minute). (S-138)
- Tests: tests/test_web_host.py (6).

## 1.3.4 (22 Nov 2026), pick the AI brain in Settings
Tim, 22 Nov: "we need a better way to add our cloud compute like before, the three main ones with a button then an add
button with clear tabs and an ok so it's easy for ten year olds".
- Added: Settings › AI brain on the web version, for admins: four tabs (Gemma on the host computer, Claude, ChatGPT, Gemini), each showing whether it's in use or has a key; three numbered steps (open the provider's key page, paste the key and press Add, press OK to use it); Remove key. Members see what's in use and can't change it. (S-136)
- Changed: an admin's choice in Settings now comes before the server's own setting (STUDIO_AI_PROVIDER and STUDIO_AI_KEY), which stays as the fallback. Keys added in Settings are kept on the host computer, sealed as the desktop keeps its keys (DPAPI on Windows), and never sent back to a browser. (S-136)
- Added: Team, for admins: type the password when adding someone or resetting theirs (or leave it blank and the Studio makes one). The new login shows the address, email and password in plain view with Copy login, and stays until closed. Show buttons on every password box, the sign-in page included. Your own row points to My account, so you can't reset yourself out by mistake. (S-137)
- Fixed: Jonny's Set up button, and any link to Settings pressed while already on Settings, did nothing. They now close Jonny's panel, scroll to the AI part of Settings and light it up. (S-137)
- Tests: tests/test_web_host.py (5).

## 1.3.3 (22 Nov 2026), the web host can use its own Gemma
Tim, 22 Nov: "temp ill host the web, have it so jon or woever can use my gemma for now and ill make sure my laptop stays
on".
- Added: the web host's AI can be the Gemma on the hosting computer (`STUDIO_AI_PROVIDER=local` in `web-settings.txt`, and the default whenever no cloud key is set). The team's writing tools and Ask Jonny then run there, one job at a time; nothing goes to a cloud AI. Settings and the sidebar say so. (S-135)
- Added: while the web host is running, Windows is asked not to sleep on its own. Closing the lid or pressing the power button still sleeps it. (S-135)
- Tests: tests/test_web_host.py (3).

## 1.3.2 (22 Nov 2026), the web version hosted from your own PC
Tim, 20 to 22 Nov: "could i just host it here and give him a log in?", then, with Jon's Cloudflare account, "lets set it
all up for private access".
- Added: web host mode in the desktop app (`--web`): the web version served from this computer on 127.0.0.1:8787, for a tunnel to carry. It keeps its own data folder (SaracenStudioWeb), so the team never sees this computer's own Library, and reads the company's cloud AI settings from `web-settings.txt` in that folder. A box stays open while it runs; OK stops it. (S-134)
- Added: `--web-user EMAIL "Name" [--web-admin]` and `--web-reset EMAIL`: a login's password is shown once in a box on screen and written nowhere. (S-134)
- Fixed: behind an https tunnel or proxy the sign-in cookie is now marked Secure (the forwarded scheme from 127.0.0.1 is honoured). (S-134)
- Fixed: Import data left its temporary file open, so Windows could not delete it afterwards. (S-134)
- Tests: tests/test_web_host.py (2).

## 1.3.1 (18 Nov 2026), AI work you can see and stop
Tim, 18 Nov, from Jon's Mac in London: "saracen bridge is stuck in an ai que and we can escape it", "we cant fid the
origninal job thats running". Then the list: "eta on completion for taggin elements and schedule budget", "option to
choose api models as they become discontinued for cloud compute", "cancel old work so it doesn't affect AI que",
"delete history and projects option", "a stop all button on main page", "the search button back in casting ... not
picking up the gender and age from the orignial and no option to manually searrch for cast ... using the data base to
pair best castr to the role and tier level".
- Fixed: the queue screens and the top-bar count showed script coverage only, so element tagging, a role reading, a look book, a BFI read or a shooting-order job could hold the one AI lane with nothing on screen to stop. Every kind now shows everywhere. (S-129)
- Added: **AI work** (the reel in the top bar, and a strip on Home while anything runs): what is running, what waits behind it and in what order, **Stop**, **Cancel**, **Stop all**, the finished list and **Clear history**. A waiting job's own page says what is ahead of it, with **Stop what's ahead**. A stopped job that is still ending its step shows as stopping. (S-129)
- Added: time left on running AI work. Element tagging and role reading count the scenes done; other jobs use how long earlier ones of the same kind took on this computer, and say so when there is nothing to go on yet. Never a made-up figure. (S-130)
- Added: Cloud AI model chooser: the model list comes from your own account, with "Another model" for a name typed by hand. A retired model gives a plain message pointing at the chooser in place of the provider's raw error. Web version: an admin picks the model in Settings. (S-131)
- Added: **Remove** on anything in the Library (one, the ones showing, or everything), which also stops its AI work. Removed items wait in **Removed items**, where each can be put back or deleted for good (admins only on the web version). (S-132)
- Fixed: Casting Director read gender and age only once the AI had read the roles. It now takes them from the script's own wording first (an age printed or written out where the character comes in; gender from the part's name, its description, or its own he or she), marks where each came from, and lists them for featured parts too. (S-133)
- Added: Casting Director: the **Search** button; tier pairing from the Actor Value Database (from the budget: leads from the top tier the budget carries, supporting parts one tier below; or a level you choose, A, B or C) with each actor marked within budget, a stretch or over; and a name search of the whole database under every part, showing how each person fits the reading. (S-133)
- Known: Stop ends a job at the end of the step in hand; the AI call already under way is not cut short.
- Tests: tests/test_work_and_library.py (36). Suite 344 passed, 1 skipped.

## 1.3.0 (9 Nov 2026), the web version
Tim, 9 Nov, for Jon: "make this a webpage to start so we can start using the service", "transfer all this data over",
"the mock up and cloud connection for the AI brain", "the engine will be through Jon's OpenAI account". Plan and Rule 1
sources: `docs/CIPHER_SARACEN_STUDIO_WEB_20261109.md`. The desktop app is unchanged; the web version is the same Studio
on a server with `STUDIO_WEB=1`.
- Added: team sign-in (a login per person, admin or member; scrypt-hashed passwords; server-side sessions in an HttpOnly, SameSite=Strict, Secure cookie; a new session at each sign-in; 12 h idle, 7 days at most; a password change ends every session), sign-in throttling, and cross-site requests refused. (S-128)
- Added: the AI brain: the company's cloud AI account on the server (Jon's OpenAI account by default: STUDIO_AI_PROVIDER, STUDIO_AI_KEY, STUDIO_AI_MODEL), for writing tools and Ask Jonny; the key never reaches a browser. Settings › AI brain: provider, model, Test, and for admins the account's models. (S-128)
- Added: Settings › Team (add people, password shown once; reset; remove) and Settings › Import data (the desktop data folder as a zip: the Library's runs only, unsafe entries refused). (S-128)
- Added: `packaging/web`, the server kit: Ubuntu 24.04, Caddy https on your address, the Studio on 127.0.0.1 under systemd, firewall 22/80/443, Tesseract, nightly backups, the first admin's password printed once. (S-128)
- Changed (web only): no Room yet, no Gemma download, no opening programs or links on the server; the sidebar shows the AI brain and who's signed in, with Sign out. (S-128)

## 1.2.4 (9 Nov 2026), Gemma found where people actually put it
Tim, 9 Nov: "it's not finding the gemma model and we can't find a button to manually click on where it is".
- Fixed: **Locate model file…** is now also on the AI engine card, beside Test the engine, and the Gemma card shows it while a download is running too (until now a running download hid it).
- Fixed: the Studio looks for a Gemma .gguf in Downloads and on the Desktop, up to two folders down (an unzipped folder, or the llm-off folder from the 5 Nov support steps), not only at the top of Downloads.
- Fixed: an old download no longer resumes and takes over the card at start-up when a model is already found or chosen. (S-127)

## 1.2.3 (5 Nov 2026), Locate is always there
- Fixed: on Jon's Mac (5 Nov, 1.2.2 opened fine) the Gemma card showed an old download "paused at 0%" and, in that state, no **Locate a model file…** button. Locate now shows in every state but a running download, and once a model has been found or chosen, an old paused or failed download steps aside for it. (S-126)

## 1.2.2 (5 Nov 2026), Macs: Intel and Apple Silicon, and Gemma from anywhere
Tim, 5 Nov, on a call with Jon (a 2019 13-inch MacBook Pro: Intel Core i5, 8 GB, macOS 15.8.1): "i need a mac version",
then, after Gemma was downloaded by hand and the Studio opened to a black screen, "we need a search button to be able to
locate the LLM manually in any mac folder".
- Added: the Mac build for Intel Macs beside Apple Silicon (GitHub's macos-15-intel); Intel Macs fetch llama.cpp's macOS x64 engine. The first Mac builds ever run, so they found what the Linux and Windows runs couldn't (below). (S-125)
- Added: Settings › Gemma on this computer › **Locate a model file…** opens the Mac's or Windows' own Open dialog and uses the .gguf chosen from any folder; the Studio also finds a Gemma .gguf at the top of Downloads by itself. A model found that way shows where it is and whether its vision add-on sits beside it, and **Get the AI engine to run it** downloads only the engine (12 MB on a Mac). A wrong file says why: not a .gguf, the vision add-on, or too small (still downloading). (S-126)
- Fixed: the black screen on Jon's 8 GB Mac. At every launch the Studio resumed an unfinished writing job and started Gemma with two 16K slots, which took the whole memory. The engine is now sized to the machine (12 GB or less: one slot, at most 8K; Intel Macs run it on the processor), and a queue left from the last session waits 20 seconds, until the window is up; a new job still starts at once. (S-126)
- Fixed (Mac): the engine start no longer imports or loads anything in the forked child (it could hang on a lock another thread held); the stale-engine check reads the full command line (`ps -ww`). (S-125)
- Fixed: OCR reads a zero in a cue's (O.S.), (V.O.) or (O.C.) as an O (Apple Vision read "TOM (0.S.)"). Still open: Vision misses one cue in the scanned fixture, so on the Mac those two tests are marked known and the build log prints what it read (S-123); Room hosting is out of the Mac smoke gate after it timed out on GitHub's Mac (S-124).

## 1.2.1 (5 Nov 2026), crisp black, purple as the jewel
Tim, 5 Nov: "make it more classy and rich looking … do a rule 1", then "less purple … make purple the luxury but make it cleaner",
then "leave the crisp black, don't dull it down", and "yes I like this, let's see this change in the actual build". The review, with
its Rule 1 sources, is `docs/CIPHER_SARACEN_STUDIO_COSMETIC_REVIEW_20261105.md`. Same fonts, the same layout, no feature changes.
- Changed: the rooms are true black (#050505 to #2a2a2d) with sharp warm hairlines, instead of purple-tinted blacks. Purple is kept where it means something: the crest, the Home marquee's light, the suite's icon wells, the AI (Jonny, notices, AI pills) and switches. (S-122)
- Changed: gold reads as polished metal (a specular band and a darker rim) with a shorter, lower glow; the selected-state gold gradient on every selected control stays (Tim, 13 Oct). (S-122)
- Changed: labels (table headers, figures' captions, the rail's groups, the eyebrow) are set in Geist capitals with open tracking instead of Geist Mono; numbers in tables are lining and tabular in Geist. The bundled Source Serif 4 has no small caps, so none are faked. (S-122)
- Changed: the "connect the AI engine" notice is a quiet hairline strip instead of a filled banner; a card inside a card keeps only a hairline; form fields are lifted rather than sunken, with the gold focus ring just outside; tables have softer rules; a fine gold hairline closes each page's title block. (S-122)
- Fixed: at 1440 × 900 the rail couldn't show all 17 pages, so on Library or Settings the gold "you are here" bar sat half under the Local compute switch. The rail now fits at 900 px, keeps the current page in view on shorter windows, and fades an edge only when there is more list beyond it. (S-122)

## 1.2.0 (5 Nov 2026), safety in the Room, the App Store, and producer fees
Built after a Rule 1 pass on Apple's current review rules (4 Nov): the iPhone and iPad app can only be approved with the Room's safety tools, account deletion in the app, a Room the reviewer can reach, Xcode 26 and a privacy manifest. Tests: 285 passed, 1 skipped on Linux; the Windows run on GitHub is green from S-120; RoomCore's 8 Swift tests pass on Linux. (S-113)
- Added: the Room's terms, accepted when joining (zero tolerance for objectionable content and abusive people; reports reviewed within 24 hours). Members who joined before are asked once. (S-114)
- Added: Report, Hide and Block on every message, note and file, and Report or Block on a private conversation. Only which item or person, and a reason from a fixed list, reach the Studio, never the content. A blocked person can't start a conversation with you or post in one you share, and their posts are hidden from you, on all your devices. (S-114)
- Added: an offensive-words filter, on by default, that holds matching text behind Show (initials › Hide offensive words). (S-114)
- Added: Reports for producers and executives, on the phone (initials › Reports) and in the Studio (Members & access › Reports, with the post shown decrypted): Remove it, Remove person (executives only) or Dismiss, each in the audit log; a notification when a report arrives. (S-114)
- Added: Delete my account, in the Room (initials) and in the iPhone app's Settings: deletes the person's posts, files, confirmations, memberships and devices; the audit log keeps one line that it happened. (S-115)
- Added: the demo Studio kit for Apple's reviewers (`packaging/demo/`): a made-up production on a rented server behind https, with a review page that hands out invites and lets reviewer devices in by itself. A public Studio names its address with ROOM_PUBLIC_BASE. (S-116)
- Changed: the iPhone app: Settings has Delete my account in [Studio], Report a problem or abuse, and the privacy policy; a privacy manifest; the company's contact and privacy address come from the build; swiping a Studio away says Remove (this phone only). The Room page widens on iPad. (S-115, S-117)
- Changed: the Windows installer is built on GitHub, like the Mac one: Actions › Build › Run workflow › windows runs the tests, fetches Tesseract for OCR (`packaging/fetch_ocr.ps1`, the Windows twin of fetch_ocr.sh: SHA-256 and signature checked), builds, smoke-tests and packages with Inno Setup, and puts `SaracenBridgeStudio-Setup-<version>.exe` in the run's SaracenBridgeStudio-windows download. The version comes from the Studio (server.py), not the Inno script. (S-121)
- Fixed: a .fountain screenplay saved on Windows (lines ending \r\n, as Notepad and most Windows editors write them) read as 0 scenes when it had a title page: the blank line after the title page wasn't seen, so the whole script passed for a title page. Found by the first Windows test run on GitHub (5 Nov; 24 of its 28 failures came from this). Line endings and Notepad's byte-order mark are now normalised before reading, and scripts already in the Library are re-read once on start. Also: the repository pins \n line endings for every checkout, so Jon's agreement builder's byte-for-byte fingerprint of its bundled files holds on Windows, and the Room crypto test reads Node's output as UTF-8. (S-120)
- Added: **Producer and EP fees** in Location & Incentives, from Saracen Bridge's producer-fee allowance table (Jon, sources checked 21 Oct 2026; 54 routes across Europe, Australia and New Zealand, Canada and the US states on the rate cards). Enter each producer's or EP's fee (with residency, how they're paid, related party), and the Studio works out the eligible fee route by route: pooled percentages (Hungary 4%, Ireland 10% or 15%), DFFF I's bands, per-person caps (Georgia's $500,000 on payroll, North Carolina's first $1 million), whole-payment exclusions (South Carolina, Oregon), shared ATL pools (New York, Louisiana, Illinois, Oklahoma, the Producer Offset), Canada's 10% of B+C benchmark (not a maximum), Nova Scotia's per-person incentive cap, Yukon, Malta and Navarra. Routes he marked "confirm" are never treated as uncapped; a figure nobody has entered, or a residency nobody has confirmed, gives no eligible amount rather than a guess. When a route's spend includes the fees, the excess is kept out of the incentive base; an unsettled allowance makes the route PRELIMINARY. His worked example (a €10 million film, a €5 million Hungarian budget: €200,000, 2% of the worldwide budget) is a test. Jonny can quote the note. Rule 1 (4 Nov): New Zealand, Louisiana, Montana, Australia, Germany (DFFF 2026 guideline), Ireland, Georgia and Texas re-checked against current sources; all consistent with the table. (S-119)
- Changed: the build: Linux tests on every push; the Mac, Windows and iPhone jobs on release tags and manual runs; the iPhone job on GitHub's macOS 26 Macs with Xcode 26, screenshots on iPhone 6.9″, iPhone 6.3″ and iPad 13″ of an invented production, and an upload that checks for the privacy manifest, the contact address and the privacy policy. (S-117)

## Unreleased (planned as 1.2.0), the Mac version
One codebase, two installers: the Windows Setup.exe as before, and a Mac disk image for Apple Silicon Macs (2020 on), built and tested on GitHub's Macs. Not yet built: waiting on the GitHub repository.
- Added: the Mac app. Its own window (the same Tauri shell as Windows) carries the Dock icon and menus; settings and data live in ~/Library/Application Support/SaracenStudio; saved keys and the Room's device keys are sealed with a key kept in the Mac's Keychain (Windows keeps DPAPI). (S-91)
- Added: the AI engine on the Mac is llama.cpp's Metal build (same release as Windows), downloaded by the Studio into its data folder, never into the app; an engine left running by a crash is stopped on the next start. (S-91)
- Added: OCR for scanned scripts on the Mac uses Apple's built-in text recognition (Vision), answering in Tesseract's format; the call server is LiveKit 1.13.10 built from source for the Mac. (S-91)
- Added: the smoke test can host a production and open a huddle (`smoke.py <studio> --host`). (S-91)

## Saracen Bridge for iPhone (in code; first build waits on the GitHub repository)
The team companion (Tim, 30 Oct: "Team companion", built on GitHub's Macs). The Room of every production the phone is in, from each host's Studio: today's call, the board, chat, files, encrypted huddles and meetings. The AI and the Studio's tools stay on the host. Built after a Rule 1 pass (30 Oct): iPhone apps can't start other programs, so the Studio's engine can't run on a phone as it does on a computer; its look-book PDF reader has no iPhone build; a phone can't host the call server; the phone-sized Gemma is the one already judged not client-grade. (S-108)
- Added: the app (SwiftUI, iOS 17 on): Your Studios (one per host; a host keeps its own place for good), Join with an invite (paste the link or the whole message, or scan the invite's QR code), the Room in WebKit, a plain "can't reach" screen with what to check, Face ID lock, Settings. Opening an invite link in Safari offers "Open in the Saracen Bridge app". (S-108)
- Added: the relay. The Room page opens from the phone's own loopback address, which WebKit treats as secure, and the app passes every request and live link to the host's Room on the network. Phones can use the microphone and encrypted calls without the host having a secure (https) address, which S-90 left open. Calls: the meeting token's call-server address is pointed at the relay; the encrypted audio itself goes straight to the host. Checked here end to end against a Studio hosting a test production, in a browser at iPhone size with no "treat as secure" flag: secure context, safety words matching, and an encrypted huddle between the phone and the host's Studio with audio decrypted on both sides. (S-109)
- Added: the phone's Room keys and state kept in the iPhone Keychain (this phone only, never backed up), because web storage on iOS isn't guaranteed to last; the page restores from it if its own storage is wiped (checked). (S-110)
- Added: a GitHub workflow job that builds the app, runs the relay's tests on Apple's own WebSockets, and runs the app in the iPhone simulator against a Studio hosting a seeded test production, approving the phone as an executive would; every screen is kept as a screenshot. Builds go to TestFlight by themselves once the Apple Developer account's keys are in the repository. (S-108)
- Open: notifications on the iPhone (Apple's push service needs the developer account, and the Room's hub to send through it); export compliance for the app's encryption, answered when the first build is uploaded (S-111).

## 1.1.7 (30 Oct 2026), the Room ready for the iPhone app
Setup `fa358961`, in Tim's Downloads and posted in chat. Tests: 252 on Windows; 259 passed, 1 skipped on Linux; the installed copy, upgraded over 1.1.6, passes the 46-check smoke (with hosting). Not settled here: an encrypted huddle with a Windows host run under Wine. The Studio's own huddle doesn't connect under Wine in this build machine either, so it's the test setup rather than the relay; the same phone-through-relay test against a Linux host passes. Checked on a real Windows host at the first phone run (S-112).
- Added: each invite shows its QR code beside the link (Members & access), for the iPhone app's scanner or a phone's camera. qrcode-generator 1.4.4 (Kazuhiko Arase, MIT), bundled. (S-111)
- Changed: the phone's Room page, served by the host: inside the iPhone app it keeps its device key and state in the Keychain through the app, and doesn't offer the home screen or web notifications; in Safari on an iPhone it offers "Open in the Saracen Bridge app" first. Its offline copy refreshes. (S-110)

## 1.1.6 (27 Oct 2026), Casting Director, shooting order, existing estimates, budget allowances
Setup `515e539b`, 82.5 MB, in Tim's Downloads and posted in chat. Upgraded over 1.1.5 here: the 44-check smoke test passes (hosting and a huddle, Casting Director, the optimised order used by the budget, allowances out of the priced total, an estimate read from a PDF), and the installed screens were driven in a browser with no page errors. 252 tests pass under Windows Python, 260 under Linux.
Built after a Rule 1 pass (Tim, 27 Oct): online searches on scheduling, casting, sales estimates, PDF tables and UK payroll; the project's own history; then searches for fixes to what those found. Three findings changed the design and are noted below.
- Added: **Casting Director**, in the main menu after Look Book Analytics. For a script in the Library, every speaking role from its breakdown (scenes, share of the script, speeches, base-case shooting days), sized lead, supporting or featured; an age printed beside a name ("MARA OKAFOR (34)") is read without the AI. With the AI engine, each principal role is read where the script brings it in: gender, playing age and a one-line breakdown description, shown for checking and correctable. Each role gets a shortlist from the Saracen Bridge Actor Value Database only (gender, playing-age band, the film's genre first, the database's minimum sensible budget against the film's budget), with tier, value, fee range and the reasons; an actor is suggested for one role only; any suggestion goes to the Sales Estimates package as Wish list. Genre and budget come from the film's Sales Estimates valuation when there is one. Rule 1: a part the script leaves open, or a non-binary part, is not filtered by gender (Open to any gender); a part under 18 carries the child-performer rules (licence, chaperone, tutoring, hours by age). (S-104)
- Added: Scheduling & Budgeting, **Shooting order**. Optimise works the order out by arithmetic, no AI: fewest shooting days, then fewest company moves, then fewest days actors are held between their scenes (local search from the first pass; on a 130-scene test script, 39 to 31 moves and 120 to 83 held days in under 2 seconds). Reason it through (Deep reasoning) then has the AI adjust that order for what arithmetic can't see (weather cover, child, stunt, water and intimacy days) and say what it changed and why. Every scene is checked back in, a day mixing day and night is split, and the three orders are measured side by side; the budget uses whichever you choose. Rule 1: a language model alone is not a reliable scheduler (SCHEDBench 2026: 15% of answers feasible across models), and ordering scenes to cut actors' waiting is the talent scheduling problem (Cheng, Diamond & Lin 1993), so the arithmetic comes first and the AI starts from its result. (S-105)
- Added: Sales Estimates, **Existing sales estimate** after Known sales feedback: Ingest a sales company's estimate (spreadsheet, CSV, Word or PDF), check what was read (territory matched, ask and take, currency, thousands, rows not placed, a label naming two territories, totals that don't add up), name the company and date, and keep it with the valuation. Valued, it sits beside the Saracen Bridge figures territory by territory in USD. It never changes the valuation. Tim's own sample estimates haven't arrived; tested on made-up layouts. (S-106)
- Changed: Scheduling & Budgeting, blank areas. A principal part with no fee takes the rate card's planning band for its size of part (lead, supporting or featured; A-list bands never), and in the United Kingdom the fringe takes the card's payroll rules: employer National Insurance 15%, plus the 3% pension proxy in base, plus 12.07% rolled-up holiday in conservative; the apprenticeship levy only on a pay bill over £3 million. Rule 1: the Saracen Bridge rule is that fees nobody can know from a script stay producer inputs, so an allowance fills the blank but stays out of the priced total, the line still counts as one to price, and the budget stays PRELIMINARY; the workbook carries allowances in their own columns. The assumptions say all of this, with gov.uk as the source for the payroll rates. (S-107)

## 1.1.5 (27 Oct 2026), Tim's 27 Oct notes: release order, Sales Agents moved, Saracen Bridge naming
Setup `45b45a73`, 82.4 MB, in Tim's Downloads and posted in chat. Upgraded over 1.1.4 here: the 41-check smoke test passes (hosting and a huddle included), and the installed Sales Estimates page was driven in a browser (release order, None, casting director, the Sales Agents tab, and no Sales Agents in the menu or on the home page). 234 tests pass under Windows Python, 241 under Linux.
- Changed (Tim, 27 Oct): Sales Estimates' release model. The routes are Theatrical, VOD, TVOD, Straight to streaming and Straight to TV (Straight to streaming and Straight to TV for episodic), and each is numbered in the order it comes, 1 first; a route left at "—" isn't used. Choosing a number puts the route there and moves the others along. The workbook reads "1 Theatrical; 2 VOD; 3 Straight to streaming". A valuation saved before keeps its choice as number 1, under the new name. (S-101)
- Added: Known sales feedback can say **None** for the sales company. (S-101)
- Added: a Casting director field in the Package section, before the actors. It follows the principal cast summary in the workbook ("…; Casting director: name"), and alone doesn't count as a cast summary. (S-101)
- Changed: **Sales Agents** is off the main menu and the home page; it opens as a tab inside Sales Estimates, after Territory valuation. Search still finds it. (S-102)
- Changed: on-screen text, workbook notes and Jonny's answers say "Saracen Bridge" (the Saracen Bridge rate cards, databases, engine, register, reports) instead of "Jon's". Jonny keeps his name. (S-103)
- None of this changes the figures: the release model, sales feedback and cast summary feed narrative and completeness only (tested: the ask is unchanged).

## 1.1.4 (22 Oct 2026), Sales Agents
Setup `a3d4f51b`, 82.4 MB, in Tim's Downloads and posted in chat. Upgraded over 1.1.3 here: the 40-check smoke test passes (hosting, a huddle and the agent register included), and a company scores on the installed copy (XYZ Films, Core horror and Outside thriller: 77). 233 tests pass under Windows Python, 240 under Linux.
- Added: **Sales Agents**, its own item under Sales & Marketing, built to Jon's Sales Agent scoring specification v1.0 (21 Oct). His 26 companies with their exact base scores, aliases and profile links (data version 2026-10-21, all provisional; Saban scored for distribution only). For a film (a Sales Estimates valuation), each company's fit for the film's genres (Core, Secondary, Limited, Outside speciality, or Unverified) gives one whole-number score by his formula: 70/30 weights for two genres, integer arithmetic, one round-half-up. Each score shows its explanation; companies rank by score, then base score, then name; unscored ones are listed apart with the reason, and a company scored for another mandate is never ranked. A fit needs a rationale, an evidence reference and the assessor's name, and can be approved for reuse on later films (exact genre only). Jonny can suggest the unassessed fits from each company's speciality, marked provisional with Jonny as the assessor, never replacing a person's. Edits to the register keep old and new values, who, when and why, and a base-score change makes a new data version. Export to a spreadsheet keeps a snapshot; estimate accuracy and trustworthiness stay Unrated. The score never touches the valuation's figures. All 20 of Jon's acceptance tests pass. (S-99)
- Added: in Sales Estimates, an optional Secondary genre beside the genre (Sales Agents scores on the two), and Known sales feedback names the company it came from, from the same register. (S-99)

## 1.1.3 (22 Oct 2026), Tim's Sales Estimates intake
Setup `93dcf526`, 82.4 MB, in Tim's Downloads and posted in chat. Upgraded over 1.1.2 here: the 39-check smoke test passes (hosting and a huddle included) and the form serves the new fields. 217 tests pass under Windows Python, 224 under Linux.
- Changed (Tim, 22 Oct): Sales Estimates' project form. Feature or Episodic comes first (Episodic asks for the number of episodes and the episode length). Release model offers Theatrical-led, VOD, TVOD, Direct to streaming and Direct to TV for a feature, and Direct to streaming or Direct to TV for episodic. Script status is Development or Final; Sales stage is Package estimate, Pre-sale, In production, Rough cut or Completed film; Festival strategy is ticked from 20 major festivals, with a line for anything else. Tone and Co-production status are gone, and Jon's workbook counts them as optional so the intake can still be complete. (S-97)
- Added: choosing a script to start from fills the logline and synopsis from its coverage (the same script's coverage under any tool); without coverage it says to write it first. (S-97)
- None of this changes the figures: Jon's engine uses these fields for narrative and completeness only (checked against every formula in his workbook; tested).

## 1.1.2 (20 Oct 2026), genre and subgenre lists
Setup `ab419892`, 82.4 MB, in Tim's Downloads and posted in chat. Upgraded over 1.1.1 here: the 39-check smoke test passes (hosting and a huddle included), the Library keeps "Where the Sparrows Fly", and Sales Estimates serves the 18 genres. 215 tests pass under Windows Python, 222 under Linux.
- Changed: in Sales Estimates, Genre and Subgenre are dropdowns from Tim's list: 18 genres, and under each its own subgenres (192 in all), so Subgenre offers only the chosen genre's. Comparable films take the same genres. A valuation saved before keeps what it had. Jon's engine uses the genre in its narrative only, so valuations don't change. The list's other classifications (audience, format, tone, themes, positioning) are stored with it, unused for now. (S-96)
- Fixed: Sales Estimates read its reference database from two threads over one connection, and one read could fail ("bad parameter or other API misuse", Tim's log, 20 Oct). Each thread now has its own. (S-95)

## 1.1.1 (20 Oct 2026), long titles and plain errors
Setup `d8d4ed3a`, 82.4 MB, delivered to Tim's Downloads. Tested as an upgrade over 1.1.0 with his broken Library entry recreated: it opens as "Where the Sparrows Fly", re-drops as already in the Library, and the 39-check smoke test passes, hosting a production and a huddle included. 213 tests pass under Windows Python, 220 under Linux. Fixes what Tim hit on 20 Oct with "Where the Sparrows Fly". Built from the same code as the coming Mac version.
- Fixed: a script with a long title couldn't be opened, re-dropped or queued for coverage ("Internal Server Error"). The Library cut long run ids short when looking them up; it now finds them exactly as saved, so the scripts already in Tim's Library open again with nothing lost. (S-92)
- Fixed: a title page with no title in its text gave the registration line as the title ("Registered with the Writer's Guild of Great Britain."). Registration and guild lines are skipped, the search stops where the script starts (FADE IN), and the title comes from the file name, which now drops dates like "250926". Scripts already in the Library are re-read once on start and get their right titles. (S-93)
- Fixed: a fault inside the Studio showed a bare "Internal Server Error", and Jonny took it for a busy web server and suggested waiting for the traffic to drop. Such faults now say they're the Studio's own, to try once more, and where the log is; Jonny knows everything runs on this computer. One unreadable script no longer stops the others being re-read on start. (S-94)
- Changed: on-screen text says "this computer" instead of "this PC"; keyboard hints show ⌘ on a Mac; the Windows display tip shows only on Windows. (S-91)

## 1.1.0 (17 Oct 2026), whoever starts a production hosts it
Setup `00530167`, 82.4 MB (the call server adds 14 MB). Delivered to Tim's Downloads; replaces 1.0.8, which shouldn't be installed. Numbered 1.1.0 by Tim for the size of the change (built as 1.0.8.1 first). Tested by a silent upgrade over 1.0.7 and the 36-check smoke on the installed app, including the Room it hosts: starting a production, the Room coming back by itself when the Studio restarts, and a phone joining over the host's address (safety words matched) and holding an encrypted huddle with the Studio through the bundled call server. 200 tests pass under Windows Python (3 skipped), 203 under Linux. Not yet run on Tim's PC.
- Changed: no web address or founder code. **Start a production** runs the Room on this PC: the person who starts a production is its host and its executive, sends the invites, approves each device and sets everyone's access. Invite links carry the host PC's network address. (S-88)
- Added: a Studio can be in several hosts' productions at once (Jon's on Jon's PC, Colin's on Colin's): they appear together in one switcher, marked "on this PC" where they're hosted here, and every message, file, call sheet and meeting goes to the PC that holds that production. **Join with an invite** is in the switcher too. (S-88)
- Added: the Studio carries the Room's server, its phone app and the meetings server (LiveKit 1.13.10, Apache-2.0), started with the Studio on a PC that hosts. (S-88, S-90)
- Fixed: the production switcher's menu was cut off by the top bar, so it never showed. (S-89)
- Fixed: the call server's single shared network port wouldn't open under Windows; it uses a small range of ports now. A phone on the host's plain network address gets a plain message that calls need a secure address, instead of a code error. (S-90)

## 1.0.8 (17 Oct 2026), the Room
Setup `4fd0a424`, 68.3 MB. Delivered to Tim's Downloads; superseded by 1.1.0 before use. Tested by a silent upgrade over 1.0.7 and the 35-check smoke on the installed app (Room crypto bundled, Room pages, mic panel, a test Room server's health). 198 tests pass under Windows Python (3 skipped: Node and POSIX-only), 203 under Linux.
- Added: the Room, a private team space per production, end-to-end encrypted on each device before anything leaves it: a board of notes (Open, Needs review, Decision, Done; pinned; with files), channels and private messages with @mentions, files with versions and resumable uploads, a production switcher, and Members & access (invites, device approval by three safety words, tiers, contact grants, the executive oversight notice and an append-only audit log). Hidden, not locked: people see only what their tier and spaces allow, in lists, search, counts and notifications as well. (S-79, S-80, S-84)
- Added: call sheets in the Room: a strip with "X / Y confirmed", Remind the ones who haven't, each person's own times (pickup address and driver only to them and the production office), Got it per version, and a new version starts the count again. (S-81)
- Added: voice huddles (anyone in a space) and meetings of up to 75 (executives on stage, others watch and raise a hand, executives bring them up), end-to-end encrypted, never recorded, with calendar invites; the system's default microphone is used and followed when it changes, with noise suppression and echo cancelling and a level meter. (S-82)
- Added: the phone app (Today / My day, Board, Chat, Meet), installed from the invite link, with notifications that carry no content. (S-83)
- Fixed during the build: the Room server didn't stop while phones or Studios were connected (S-85); a sign-in race between the live link and a page request (S-86).

## 1.0.7 (15 Oct 2026), the AI features on Gemma
Setup `9c0a5f69`, 61.8 MB. Two earlier 1.0.7 builds (`3bb8565f`, `70c3d288`) were tested here and never delivered. Delivered to Tim's Downloads. Tested by a silent upgrade over 1.0.6 and the 30-check smoke on the installed app; each AI feature run end to end on Gemma 4 E2B in the build workspace (CPU), and all four run through the installed Windows app against Gemma (term sheet, element tagging, brand spotting and the BFI read, with their workbooks). Not yet run on Tim's PC.
- Added: Brand Integration reads a script scene by scene for brand opportunities, as Jon's brief sets out: an ID per opportunity, scene and page, the moment and exact item, category, placement type, whether the script already has it or would need changing, why it fits, risks, feasibility, commercial value and outreach priority, with a primary target and two alternatives from Jon's brand database and a no-brand fallback. Brands the script already names are listed for clearance. Targets are ranked and grouped, and outreach is drafted for the top five (subject, email, follow-up, LinkedIn, call brief), never sent and with no invented contacts. Downloads as an Excel register. (S-69, S-70)
- Added: Scheduling & Budgeting tags each scene's production elements (stunts, stunt performers, picture vehicles, weapons, animals, practical and visual effects, background, special make-up, child performers, intimacy, water, special equipment). Building the budget then adds the lines they drive, on the days they work in each case: priced from Jon's rate card where it has the role or item, otherwise Unknown to quote. Background and VFX shots use the tagging unless the producer enters figures. The workbook gets an Elements sheet. (S-69, S-71)
- Added: BFI Certification reads a script for the Cultural Test's Section A and B: setting by script length (A1), the three leads and what the script shows of their nationality (A2), the subject (A3), dialogue by spoken words counted from the script (A4) and a specific case for B, with proposed and conservative points and Jon's answer pack (Excel), never marked ready. One click puts the points into the scorer. (S-69, S-72)
- Added: Finance Plan reads a term sheet (PDF, Word or text): each instrument's party, type, amount, currency, how binding it is and its terms. Amounts are checked against the document, no source is shown as more committed than the document's words, and each line is reviewed before it goes into the plan. (S-69, S-73)
- Changed: the assistant is now called Jonny (Tim): Ask Jonny, "I'm Jonny", and the tips and Settings. It's still named after Jon and still never speaks for him. (S-74)
- Fixed: Jonny's answers flashed while they were being written: the whole conversation was rebuilt 25 times a second, so every message replayed its fade-in, a caret blinked, his mouth flicked open and shut about four times a second, and half-written formatting appeared and vanished. A photosensitivity risk and hard to read. Now finished lines appear formatted and stay put, the line being written is plain text, nothing blinks, and Settings › Jonny › Show answers can hold an answer back until it's finished. (S-75)
- Fixed: Jonny's answers could show raw code: a formula or data fenced in ``` (often marked "json"), LaTeX, or a table came through as symbols (Tim saw it in an incentives answer). Jonny is now told to write formulas in words and never use code, JSON, tables or LaTeX, and anything that still comes through is shown readably: data as a list, formulas as plain words, tables as tables, never the markers. (S-77)
- Fixed: the first 1.0.7 build left out Jon's instructions for brand spotting, the BFI read and term sheets, so those failed in the installed app (found by running the installed app against Gemma: term sheets returned a server error). They're installed now, and the smoke test checks they load. (S-76)
- Added: Sales Estimates builds a package of several actors and directors. Choosing an attachment status on a profile (Signed agreement, Letter of intent and so on, plus Pay-or-play) attaches the name; the package shows above the finders with each name's status and weight, and you can look up the next one straight away. Value this package takes it to the Territory valuation with everyone and their status filled in. (S-78)
- Fixed: the budget workbook (since 1.0.4) left a blank row under each sheet's headings. (S-71)
- Fixed: entering 0 background artists left the line Unknown; it is now priced as none. (S-71)

## 1.0.6 (15 Oct 2026), scanned scripts read by OCR
Setup `dfebcf30`, 61.7 MB (1.0.5 was 36.6 MB; the OCR engine adds 25 MB). Delivered to Tim's Downloads. Tested by a silent upgrade over 1.0.5 and the 27-check smoke on the installed app. Installed on Tim's PC on 15 Oct at 12:05 (his Studio log), where Jonny ran on Gemma 4 12B. A first 1.0.6 build (`7077301e`, 85.0 MB) carried the OCR engine's DLLs twice; it was replaced in Downloads within the half hour, before use, and the build now stops if that happens again. (S-67)
- Added: a scanned (image-only) PDF script is read by OCR on the same PC, with nothing sent anywhere: scenes, speaking roles, locations, schedule, budget and coverage now work for it. The Studio bundles Tesseract 5.3.0 (Universität Mannheim's signed Windows build, Apache-2.0, English). Such a script is marked "PDF (scanned, read by OCR)" with a note to check names and headings against the script. (S-12, S-67)
- Added: while a scanned script is being read, the intake line says which page it is on ("reading page 23 of 104 by OCR"). Each scanned file is read once and remembered. (S-67)
- Fixed: script intake ran on the Studio's main loop, so a long read would have held up every other screen until it finished; it now runs alongside. (S-67)
- Fixed: in a PDF, a line starting with a full stop was taken as a scene heading (Fountain's forced-heading mark). On Tim's PC this changed one of the 11 documents in his Library: ASSASSINATION, which has no INT./EXT. headings, read as 2 scenes and 5 speaking roles; it now reads 0 and is flagged as a possible treatment. The other 10 read identically. (S-68)
- Checked: an 18-page scan made noisy and slightly skewed read exactly like its typed original (60 of 60 scene headings, 6 of 6 speaking roles, 10 locations), in the installed Windows app as on Linux. (S-67)

## 1.0.5 (15 Oct 2026), territory sales valuation
Setup `b58cf0ff`, 36.6 MB. Delivered to Tim's Downloads. Tested by a silent upgrade over 1.0.4 and the 26-check smoke on the installed app; not yet installed on a real PC.
- Added: Sales Estimates has a Territory valuation tab running Jon's Sales Valuation Engine v4.1 exactly as his workbook calculates: Ask, Expected Close and Take for 33 territories, gross and net producer receipts, the lender collateral test, and his controls. (S-66)
- Added: inputs for his engine: the 27 intake fields, cast and director from his databases with attachment status, rights and existing sales by territory, comparable films, verified deals, public buyer-economics proxies, a documented worldwide anchor, and confirmed finance. A script in the Library can prefill the title and budget. (S-66)
- Added: each valuation is saved in the Library and downloads as his workbook with the inputs filled in, so the same numbers recalculate in Excel. (S-66)
- Fixed: Jon's engine ships with GBP as a 1:1 rate although it reports in USD; the Studio uses USD rates from his ECB table (25 Aug 2026) and lets the user enter others. (S-65)
- Checked: the Studio's evaluator reproduces all 21,759 formulas in his workbook: blank, against the values Excel saved; filled with a test project, against LibreOffice. (S-66)

## 1.0.4 (15 Oct 2026), schedule and budget
Setup `4a31126c`, 36.3 MB. Delivered to Tim's Downloads. Tested by a silent upgrade over 1.0.3 and the 25-check smoke on the installed app; not yet installed on a real PC.
- Added: Scheduling & Budgeting has a Schedule & budget tab. From a script in the Library it gives shooting days in lean, base and conservative cases (5 / 4 / 3 pages a day), a stripboard (day scenes then night scenes, grouped by site, day and night never in one day), and day-out-of-days for every speaking role. (S-64)
- Added: a budget on Jon's chart of accounts (SB-COA-1.0) priced from his 2026 rate cards for all 13 jurisdictions, with the region's cost factors: crew by role for prep, shoot and wrap, equipment, facilities, transport, locations, catering, office, post, insurance and bond at the card's rates, and 10% contingency. Fees, negotiated crew and anything the card doesn't list stay Unknown, never zero, and can be priced on screen. (S-64)
- Added: the budget is saved with the script in the Library, shown on its Library page, and downloads as an Excel workbook (top sheet, detail in all three cases, stripboard, day-out-of-days, assumptions and sources). (S-64)
- Checked: on Tim's five feature scripts the base case gives 20 to 34 shooting days for 75 to 129 pages; each script is flagged location-heavy (44 to 99 sites). (S-64)

## 1.0.3 (15 Oct 2026), audit for "running flawlessly"
Setup `677ba5fe`, 35.7 MB. Delivered to Tim's Downloads; not yet installed on a real PC.
- Fixed: the script reader missed scene headings written with a colon ("INT: KITCHEN – DAY"). Tim's "Ultimate Feature" read as 12 scenes of 162 and was titled with its first heading; WEREWOLF missed one scene (133 → 134). Reader version 3; on first start the Library re-reads older scripts and marks coverage written from the old reading "Write again". (S-59)
- Fixed: a title taken from the file name drops draft notes and dates ("Ultimate Feature - FINAL Sept 2026" → "Ultimate Feature"); look books use the same rule. (S-59)
- Fixed: saved Finance, Incentives, BFI, Greenlight and Term Sheet runs opened in the Library as raw data. They now show the tool's result, what was entered, and a link back. (S-60)
- Fixed: Term Sheet Builder showed a raw validation report and a dead temporary path for the wrong workbook, and "Term sheet built" for a blank one. (S-61)
- Fixed: an unknown incentive programme gave a server error; Calculate, Score and Decide showed nothing when a request failed; Finance sent a gross budget of 0 when the field was empty. (S-62)
- Checked and fine: a browser sweep of every page, tab and saved run at six window sizes plus 11 actions; the fontTools log line has no effect on Tim's PDFs. (S-63)

## 1.0.2 (13 Oct 2026)
Setup `9f8dfe75`.
- Fixed: the installer's own Gemma download timed out on Jon's PC (Windows error 12002) and restarted from zero. The installer now only records the choice; the Studio downloads the engine and model in the background, resumes after any drop, checks each file's SHA-256, and shows progress in Settings and the sidebar. (S-58)

## 1.0.1 (13 Oct 2026)
Setup `9aeb8387`.
- Changed: "Private" appeared twice in the sidebar footer; now a lamp that is green on Local and red on Cloud. (S-53)
- Changed: the home page and Settings no longer claim nothing needs the internet; they state the choice between private and cloud compute and its risk. (S-54)
- Changed: Visual Feedback says Coming soon; "Core ready" became "Ready · more coming"; "Not built yet" became "Coming soon". (S-55)
- Added: clear one failed job, or all of them, from the queue. (S-56)
- Added: Brand shortlist: click brands to pick several, download as CSV; a script read in Brand Integration takes the shortlist as its brand targets. (S-57)

## 0.4.7 (13 Oct 2026)
Setup `e0c38f14`. The version on Tim's PC at the 15 Oct audit.
- Changed: a gold gradient on every selected control, only while selected. (S-50)
- Changed: tool pages open on their title, without the category label. (S-51)
- Changed: type and layout scale-locked against stretched monitors (Auto, or a pinned size in Settings); Source Serif 4 replaces Instrument Serif. (S-52)

## 0.4.6 (13 Oct 2026)
- Fixed: Crew rates and other wide tables couldn't be scrolled sideways; they now fit at 1280 px and up. (S-49)

## 0.4.5 (13 Oct 2026)
- Fixed: Tim's WEREWOLF draft read as 1 scene of 133, titled "Written and Created b y" (scene numbers glued to headings; credits taken as the title). Older readings are re-read when opened. (S-48)

## 0.4.4 (13 Oct 2026)
- Fixed: Ask Jon gave wrong facts about the tools; retried jobs left their failures on the queue. (S-47)

## 0.4.3 (13 Oct 2026)
- Fixed: the screen named the model; Ask Jon cited other tools' documents. (S-46)
- Shipped 0.4.2's fixes. (S-39 to S-45)

## 0.4.2 (13 Oct 2026, superseded by 0.4.3 before use)
- Fixed: Sales name search needed a button; type-ahead and profiles added. (S-39, S-40)
- Fixed: BFI and Finance tables overflowed their cards. (S-41)
- Fixed: UI faults from a page-by-page pass. (S-42)
- Fixed: "Context size has been exceeded" when Ask Jon ran beside a Deep coverage job (two engine slots, a thinking budget). (S-44)
- Fixed: failed jobs showed raw engine text; letter-spaced and doubled titles. (S-45)

## 0.4.1 (13 Oct 2026)
- Fixed: Ask Saracen wrote tool links as full local addresses. (S-37)
- Added: Jon, the helper character, answering from Saracen Bridge's own documents. (S-38)

## 0.4.0 (13 Oct 2026)
- Added: the new design, the Studio window, the 3D crest, Ask Saracen on Gemma, optional cloud AI. (S-33 to S-36)

## 0.3.5 (13 Oct 2026)
- Fixed: Tim's 100-page Final Draft PDF read as 0 scenes (scene numbers at both margins). (S-32)

## 0.3.4 (13 Oct 2026)
- Fixed: the Studio hung at start on Tim's PC (Windows WMI service stuck); opens in an Edge app window. (S-31)

## 0.3.3 (13 Oct 2026)
- Mitigated: the window never appeared on Tim's PC; falls back to the browser after 20 s and logs why. (S-29)
- Fixed: calls to this machine could go through a system proxy. (S-30)

## 0.3.2 (12 Oct 2026)
- Changed: no blue left; gold with black text. (S-27)
- Fixed: narrow windows scrolled sideways. (S-28)

## 0.3.1 (12 Oct 2026)
- Changed: the llama.cpp engine downloads with the model instead of sitting inside Setup.exe. (S-25)
