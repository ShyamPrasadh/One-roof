# Architecture

ONE ROOF is a static site made of native ES modules. There is no bundler: what is in the repository is what the browser
loads. The goals of the structure are (1) every kind of thing lives in exactly one place, (2) the database can change
without touching a single screen.

## The layers

```
main.js / router.js / actions.js     start-up, routing, the click map
        |
 views/  admin/                      pages (return HTML strings)
        |
 components/                         reusable UI pieces (sheet, toast, cards, hero ...)
        |
 core/  i18n/                        state, saving, events, helpers, translations
        |
 data/                               repository + adapters (local | supabase), seed, migrations
        |
 assets.js                           logos, photos, SVG
```

A layer may use the ones below it, never the ones above. The one deliberate exception is that pages call `rerender()` from
`router.js` after they change something; that is a function call at click time, not at load time, so there is no
start-up cycle.

## Data flow

```
click  ->  events.js finds data-act  ->  action (in a view)  ->  changes `state`  ->  persist*()  ->  repository  ->  adapter
                                                                       |
                                                                  rerender()  ->  views read `state` and return new HTML
```

- **`core/state.js`** holds the two shared objects. `state` is data (products, orders, cart, settings ...). `ui` is
  screen-only (filters, the form being edited). Nothing else stores app data.
- **`core/store.js`** loads everything at start-up and offers one `persist*` function per kind of change
  (`persistProduct(row)`, `persistOrder(order)`, `persistOrderStatus(order)` ...). Pages update `state` first (the screen
  reacts instantly), then call the matching function. If a save fails the user sees a toast, and with Supabase the data is
  reloaded so the screen matches the server again.
- **`data/repository.js`** documents the contract every backend implements. **`data/adapters/local.js`** keeps it in
  localStorage (same keys as the first version, so saved data survives). **`data/adapters/supabase.js`** maps the same
  objects to Postgres tables, Auth, Storage and Realtime.
- Cart, profile and language always stay on the device (`or_c`, `or_u`, `or_lang`); they belong to the phone, not the shop.

To use a different database, write one more adapter with the same methods and add it to `createRepository()`.

## Events (no inline handlers)

Markup never contains `onclick`. Elements carry `data-act="actionName"` (plus `data-args='["p1",1]'`, built with
`actionArgs('p1', 1)`). `core/events.js` listens once on the document, finds the elements from the click target upwards, and
calls the handler registered in `actions.js` with `this` set to the element. The same works for `data-input`,
`data-change` and `data-enter`. Adding an action = write the function, export it, add it to the list in `actions.js`.

## Languages

`i18n/messages.en.js` and `messages.ta.js` hold one key per line. `t('key')` returns the current language's text and falls
back to English. Admin pages are English only and do not use `t()`.

To keep Tamil and English layouts identical, `components/language-parity.js` lays the English version out off-screen
and fits every Tamil text block to the English block's height (slightly smaller font if needed). If you add a page and see
a language shift, check that every text block has a stable structure in both languages.

## Styles

`css/` is split by area and loaded in numeric order from `index.html`. Order matters: files `11` to `14` are a second design
pass that deliberately overrides rules from `00` to `10` (same selectors, later in the cascade). When changing the look of
the home, catalogue or services pages, edit the later file; the earlier rule is usually dead.

## Assets

`js/assets.js` is the single home for artwork: the logo, product photos, service photos, UI icons and the worker /
equipment illustrations. Other code asks for them (`icon('bag')`, `PRODUCT_PHOTOS[3]`, `servicePhoto(s)`) and never embeds
its own. The PWA icons are PNG files in `assets/icons/` because the manifest needs real files.

One exception: the launch splash (markup in `index.html`, look in `css/15-splash.css`). It must paint before any
script loads, so it cannot wait for a 600 KB module.

Photos uploaded by the admin are different: with the local backend they are stored in the browser as small JPEGs; with
Supabase they are uploaded to the `photos` bucket and only the URL is stored.

## Adding things

| To add ... | Do this |
| --- | --- |
| A page | Write `views/x.js` returning an HTML string, add the route to `renderApp()` in `router.js` |
| A button action | Export a function, add it to `actions.js`, use `data-act="name"` in the markup |
| A piece of saved data | Add it to `state`, add a `persistX` in `store.js`, add `x.save` to both adapters, add the table / column in a new SQL file |
| A text | Add the key to both `messages.*.js` files |
| A photo or icon | Add it to `assets.js` |
| A new backend | New file in `data/adapters/`, register it in `data/repository.js` |

Change the database with new numbered files in `supabase/migrations/`; never edit an applied one.

## How this was verified

The restructure was done by converting the previous single-file app automatically, then checking that nothing changed:

- Every screen (customer and admin, English and Tamil) was rendered with the old and the new code and the HTML compared:
  identical.
- Scripted click-throughs (adding to cart, checkout, WhatsApp order, booking, profile, language switch, every admin edit) were
  run on both and the page plus everything saved in the browser compared after each step: identical.
- The SQL was run on PostgreSQL 16 (42 checks) and the Supabase adapter against an imitation Supabase (31 checks); see
  `supabase/README.md`. A live Supabase project has not been tried.
