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
