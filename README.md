# Forest Arcade

Four games, 20 levels each: Forest Guardian, Magic Memory, Crystal Maze, Sky Hopper. Pure HTML, CSS and JavaScript. No backend, no API key.

## Run locally
Open `index.html` in a browser (or run `python3 -m http.server` in this folder and visit http://localhost:8000).

## GitHub Pages par live karne ke steps
1. github.com par naya repository banao (jaise `forest-arcade`), Public rakho.
2. Is folder ki saari files upload karo (Add file > Upload files). `index.html` repository ke root mein honi chahiye.
3. Repository > Settings > Pages.
4. Source: "Deploy from a branch", Branch: `main`, Folder: `/ (root)`, phir Save.
5. 1-2 minute baad site yahan live hogi: `https://YOUR-USERNAME.github.io/forest-arcade/`

## Controls
- Forest Guardian: A/D or arrows, Space to jump
- Sky Hopper: A/D or arrows
- Crystal Maze: arrows or WASD (on-screen pad on phones)
- Magic Memory: click or tap
- Esc or P: pause

## Notes
Progress is saved in the browser's LocalStorage only. Levels are generated from fixed seeds, so every level is the same each time.
