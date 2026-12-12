# ONE ROOF

Building-materials store for Thammampatti: customer app (materials, workers, equipment, free site visit, in English and
Tamil) and the store admin panel. A static site: plain HTML, CSS and ES modules, no build step.

## Run it

Any static file server works, for example:

```sh
python3 -m http.server 8000      # then open http://localhost:8000
```

Deploying is just publishing this folder (it is on Vercel as a static site).

## Where things are

```
index.html              page shell + the launch splash (inline on purpose, so it paints instantly)
css/                    17 stylesheets, loaded in numeric order (the cascade depends on the order)
js/
  main.js               entry point: load data, wire events, first render
  router.js             hash routing and the one render function
  actions.js            every data-act / data-input name -> its handler
  config.js             the only file to edit to switch to Supabase
  assets.js             ALL logos, photos and SVG artwork
  core/                 state, store (saving), events, storage, selectors, small helpers
  data/                 repository + local and Supabase adapters, seed data, migrations
  i18n/                 messages.en.js, messages.ta.js, lookup
  components/           reusable pieces: sheet, toast, product card, hero, segmented control, ...
  views/                customer pages
  admin/                admin pages and sign-in
supabase/               SQL for the database, and setup steps
docs/ARCHITECTURE.md    how it fits together, and how to extend it
sw.js, manifest.webmanifest, assets/icons/    installable-app files
```

## Switching to Supabase

Follow [supabase/README.md](supabase/README.md), then set `backend: 'supabase'` in `js/config.js`.
Nothing else in the code changes.

More detail: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).
