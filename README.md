# Flip 7 Scorekeeper

An independent scorekeeper for the physical card games Flip 7 and Flip 7 Voll Fies. It runs in a browser on phones and laptops. No accounts, API keys or server-side code are needed.

**[Open the scorekeeper](https://citrusqwq.github.io/flip7-scorekeeper/)** or scan this code on your phone.

[<img src="play-qr.png" width="164" height="164" alt="QR code for the public Flip 7 Scorekeeper">](https://citrusqwq.github.io/flip7-scorekeeper/)

## Play a round

1. Choose Classic or Voll Fies. Each mode keeps a separate game.
2. Open **Edit players** to set names, choose animal icons and add players.
3. Resolve action cards at the table. Select a player, tap the cards left in their hand and choose **Save score**. Seven number cards trigger the Flip 7 bonus.
4. Leave busted players unscored. Choose **Finish round**, review the totals and confirm. Use **History** to correct a finished round.

The scoreboard ranks players by points. Players tied for the lead share the crown. The app supports English and German, adjustable target scores and optional Mega Fies scoring.

## On a phone

Rotate the phone to landscape to see up to six players in a row. Larger groups use compact rows. When the cards overflow, swipe within the scoreboard or tap the player count with the arrow. The round controls stay in view. Tap a player to enter cards on the left and see the live round score on the right. You can rotate the phone while entering a hand.

Open the hosted app in Safari or Chrome and use the browser’s home screen or install option. Launch it once with an internet connection and check **Settings** for **Ready for offline play**. The rulebook links require a connection.

Games are saved in local browser storage. Each device, browser profile and website address can have its own games. A shared link opens the app without sharing your scores. Clearing site data removes saved games.

## Run locally

The editable HTML, CSS, JavaScript and assets live in [docs](docs/). Serve that directory with any static file server. For example, from the repository root run

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory docs
```

Open [localhost on port 8000](http://127.0.0.1:8000/). The app has no package installation or compilation step.

## Test and package

Use Node.js 18 or newer from the repository root.

```sh
node checks.cjs
node standalone.cjs
```

The first command exercises [the scoring engine](docs/scoring.js). The second produces a self-contained `Flip-7-Scorekeeper.html` with the font and scripts embedded. Open it directly in a browser for offline use. The installable version uses the hosted files.

## Update the live site

GitHub Pages serves the root of `gh-pages`. The app source lives in `docs/` on `main`.

When changing assets, update the cache version and, if needed, the file list in [sw.js](docs/sw.js). After committing changes on `main`, run these commands from the repository root to test and publish.

```sh
node checks.cjs && git push origin main && git subtree push --prefix docs origin gh-pages
```

Wait for the Pages deployment to finish, then check that the app loads online and offline.

## Publish a copy

Use any HTTPS static host with `docs/` as the site root. For GitHub Pages choose **Settings → Pages → Deploy from a branch**, select **main** and **/docs**, then save. All app URLs are relative so the site can be served under a repository path.

## License and credits

The scorekeeper code and original illustrations use the [MIT license](LICENSE). The bundled Outfit font is distributed under the [SIL Open Font License 1.1](docs/outfit-license.txt).

This project is independent of the games’ publishers. The game names identify the supported games. The app links to the [Classic rules](https://cdn.svc.asmodee.net/production-asmodeeca/uploads/2025/12/FLIP_7-RULES.pdf) and the [Voll Fies rules](https://www.kosmos.de/cdn/shop/files/4002051687595_Flip7_Voll_20fies_Manual_web.pdf?v=17891228077105077972).
