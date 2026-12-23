<div align="center">

<img src="docs/readme/logo.svg" alt="" width="72" height="72">

# Extension Search

**Paste browser extension IDs and see what they are.**

Extension Search turns Chrome and Edge extension IDs into names and store links, up to 100 at a time.

[**Open Extension Search**](https://extension-search.websec.tools) · [Use the API](#api) · [Report an issue](https://github.com/bowenaguero/extension-search-react/issues)

<img src="docs/readme/desktop-results.png" alt="Extension Search with eight extension IDs on the left and their stores and names on the right, one of them marked Not Found" width="900">

</div>

## Why Extension Search

Browser policies, logs, and profile folders list extensions by ID, and `ddkjiahejlhfcafbddmgiahcphecmpfh` tells you nothing. Looking up each one means opening two stores, one ID at a time. Extension Search checks the whole list in both stores at once and tells you that one is uBlock Origin Lite.

## Features

- **Paste anything.** Drop in a log, a policy, or a plain list. The IDs are picked out of the text and duplicates are removed.
- **Both stores at once.** Every ID is checked in the Chrome Web Store and Microsoft Edge Add-ons, and each match links to its store page.
- **Clear about misses.** An ID that neither store lists is kept apart from one that could not be checked.
- **Take the results with you.** Copy them as a table that pastes into a ticket or spreadsheet, download them as JSON, or call the [API](#api) from a script.

## Quick start

1. Open [extension-search.websec.tools](https://extension-search.websec.tools).
2. Paste your IDs, or drop text files of up to 5 MB each anywhere on the page. No IDs handy? Use [`example_extensions.txt`](example_extensions.txt).
3. Choose **Submit**, or press <kbd>Ctrl</kbd>+<kbd>Enter</kbd> (<kbd>⌘</kbd>+<kbd>Enter</kbd> on a Mac). Then follow a name to its store page, or copy or download the list.

| Result                  | What it means                                                                                   |
| ----------------------- | ----------------------------------------------------------------------------------------------- |
| A store logo and a name | The extension is listed in that store. If both stores list it, you get the Edge listing.        |
| **Not Found**           | Neither store lists the ID. It may have been removed, be private, or never have been published. |
| **Could not check**     | No match was found, but at least one store did not answer properly. Try again.                  |

## API

Send up to 100 IDs to `POST /api/extensions`:

```bash
curl https://extension-search.websec.tools/api/extensions \
  -H 'Content-Type: application/json' \
  -d '{"ids": ["ddkjiahejlhfcafbddmgiahcphecmpfh"]}'
```

You get one result per unique ID, in the order you sent them:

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

`status` is `found`, `not_found`, or `error`. Only `found` results have a `title`, `store`, and `url`. An invalid ID, or more than 100 of them, returns status 400 with an `error` message. Requests made by other websites' pages are refused with status 403. Answers can be up to a day old.

## Development

Requires Node.js and npm. CI runs on Node.js 22.

```bash
git clone https://github.com/bowenaguero/extension-search-react.git
cd extension-search-react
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

<details>
<summary><b>Project layout</b></summary>

<br>

```
app/              The page and the /api/extensions route
components/       ID input, results, and UI primitives
config/site.ts    The product name and description
hooks/            The state behind the page
lib/extensions/   ID parsing, store definitions, and the store lookup
types/            Types shared by the API and the UI
```

Tests sit next to the code they cover.

</details>

Built with [Next.js](https://nextjs.org) 16, React 19, TypeScript, and [Tailwind CSS](https://tailwindcss.com) v4.

## Privacy

The IDs found in your text are sent to the Extension Search server, which asks the two stores about them. The rest of your text stays in your browser. The stores' answers are cached, for up to a day if the extension is listed and up to an hour if it is not, so that repeat lookups do not reach the stores again. A cached answer holds the ID and its listing, and nothing about who asked. If a store fails to answer, the ID is written to the server's error log.
