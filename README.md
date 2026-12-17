# Wireframe mode site

The marketing site for [wireframe mode](https://github.com/stephencalvillo-stripe/wireframe-mode).
This repo owns the site. The tool it mounts at the bottom of the page is a synced copy of
[wireframe-mode](https://github.com/stephencalvillo-stripe/wireframe-mode), which owns the tool:
never edit `src/prototype-settings/` here. Change the tool there, push, then refresh the copy
with `npm run sync:tool` (expects a checkout at `../wireframe-mode-tool`).

```
npm install
npm run dev
npm run build
```

Static Vite build: import the repo into Vercel and the defaults work.

How this repo, the tool repo and the Console copy fit together, and how the site deploys:
[how the repositories fit together](https://github.com/stephencalvillo-stripe/wireframe-mode/blob/main/docs/how-the-repos-fit.md).
