# Extension Search React

![alt text](screenshot.png)

A web application built with Next.js and React for searching and displaying browser extension data.

## Usage

Paste or upload any text that contains Chrome or Edge extension IDs, then submit. The app finds the IDs in the text (up to 100 at a time), looks each one up in the Chrome Web Store and Microsoft Edge Add-ons, and lists the names with links to the store pages. Results can be copied or downloaded as JSON.

An ID that is in neither store is shown as not found. If a store could not be reached, the ID is shown as not checked instead.

`example_extensions.txt` holds IDs to try.

## API

`POST /api/extensions` with a JSON body:

```json
{ "ids": ["ddkjiahejlhfcafbddmgiahcphecmpfh"] }
```

It returns one result per unique ID, in order. `status` is `found`, `not_found` or `error`, and only found results have `title`, `store` and `url`:

```json
{
  "results": [
    {
      "id": "ddkjiahejlhfcafbddmgiahcphecmpfh",
      "status": "found",
      "title": "uBlock Origin Lite",
      "store": "Chrome",
      "url": "https://chromewebstore.google.com/detail/ddkjiahejlhfcafbddmgiahcphecmpfh"
    }
  ]
}
```

An invalid ID, or more than 100 of them, returns status 400 with an `error` message.

## Development

```bash
npm install
npm run dev      # http://localhost:3000
```

| Command             | What it does         |
| ------------------- | -------------------- |
| `npm run build`     | Production build     |
| `npm run lint`      | ESLint               |
| `npm run typecheck` | `tsc --noEmit`       |
| `npm run test:run`  | Unit tests (Vitest)  |
| `npm run format`    | Format with Prettier |

## Project layout

```
app/              The page and the /api/extensions route
components/       search (ID input), results, and UI primitives
config/site.ts    The product name and description
hooks/            useExtensionLookup, the state behind the page
lib/extensions/   ID parsing, store definitions and the store lookup
types/            Types shared by the API and the UI
```

Tests sit next to the code they cover.
