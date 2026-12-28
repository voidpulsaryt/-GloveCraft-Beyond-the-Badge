# Cobblemon: Beyond the Badge

Website and wiki for the GloveCraft Cobblemon server: a searchable Pokédex with real spawn odds, lists, structures, quests, bosses, commands, rules and mods.

**Site:** https://cobblemon-btb.vercel.app/

## Change something

- **Server address, Discord link, version or page text:** edit `tools/build.py`, then run `python3 tools/build.py`. It rebuilds every `.html` file, so don't edit those by hand.
- **Colors and layout:** `assets/style.css`
- **Pokédex behavior:** `assets/pokedex.js`
- **Data:** `data/pokedex.json`, `data/quests.json` and `data/mods.json`

To preview it, run `python3 tools/preview.py` and open http://localhost:8000. It serves clean links such as `/pokedex` the way Vercel does.

## Credits

A fan project by GloveCraft. Not affiliated with or endorsed by Mojang, Microsoft, Nintendo, Game Freak, Creatures, The Pokémon Company or the Cobblemon team.

## Pages and tools
- Page text, prices and lists are in `tools/build.py`. Colours and motion are in `assets/style.css`, under "Gate theme" and "Motion".
- `assets/site.js` runs the search, menu and saved progress. `assets/hunt.js`, `assets/journal.js` and `assets/money.js` run the hunt planner, badge case and calculators.
- `data/server.json` holds loot tables, crate odds and story text. `data/search.json`, `data/today.json` and `sitemap.xml` are made by the build.
- `tools/art.py` draws the pixel art: page icons, type icons, the 42 area scenes, the Gates and the footer town. Run it only when you change the art.

## Linked to the game
- The Badge Link mod runs on the server only. `api/[route].js` passes the site's questions to it, so visitors never talk to the server directly.
- **New server address?** Change it in `data/site.json`, run `python3 tools/build.py`, and push. If the mod has its own port, set `BADGELINK_URL` in Vercel, such as `http://1.2.3.4:8100`.
- `data/quest-ids.json` matches the quest book's ids to the names and tick boxes here. Remake it when quests change: `python3 tools/quests.py path/to/ftbquests/quests`.
- **Secret key:** type `/badgelink key` in game as an op, copy the value into Vercel as `BADGELINK_KEY`, and redeploy. After that, only this site can ask the mod for anything.

## Breeding, drops and moves
- `data/breed.json`, `data/drops.json` and `data/moves.json` come from the running game. Remake them with `tools/gamedata.py` when Cobblemon or its add-ons change.
- Breeding times and shiny odds on the page match the default settings of Brecher's Breeding 1.3.0. If the server's settings change, edit the page text in `tools/build.py`.
