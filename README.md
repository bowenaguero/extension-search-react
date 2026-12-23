# Extension Search React

![The list of extensions, with the name and ID of each](screenshot.png)

A web application built with Next.js and React for searching and displaying browser extension data.

## Usage

Paste Chrome or Edge extension IDs, or any text that contains them. You can also drop or open a text file. Each ID goes into the list and is looked up in the Chrome Web Store and Microsoft Edge Add-ons, and its name links to the store page. The list holds up to 100 extensions, and can be copied or downloaded as JSON.

An ID that is in neither store is shown as not listed. If a store could not be reached, the ID is shown as not checked, and you can try it again.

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
components/       The ID input, the list and its actions
config/site.ts    The product name and description
hooks/            useExtensionList, the state behind the page
lib/extensions/   ID parsing, store definitions and the store lookup
types/            Types shared by the API and the UI
```

Tests sit next to the code they cover.
