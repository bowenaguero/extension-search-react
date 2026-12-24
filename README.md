<div align="center">

<img src="docs/readme/logo.svg" alt="" width="72" height="72">

# Extension Search

**Paste browser extension IDs and see what they are, and whether they are known to be bad.**

Extension Search turns Chrome, Edge and Firefox extension IDs into names, reports and permissions, up to 100 at a time.

[**Open Extension Search**](https://extension-search.websec.tools) · [Use the API](#api) · [Report an issue](https://github.com/bowenaguero/extension-search-react/issues)

<img src="docs/readme/desktop-results.png" alt="Extension Search with a pasted export on the left, and its extensions on the right with those reported as malicious first" width="900">

</div>

## Why Extension Search

Browser policies, logs, and profile folders list extensions by ID, and `ddkjiahejlhfcafbddmgiahcphecmpfh` tells you nothing. Looking up each one means opening two stores, one ID at a time. Extension Search checks the whole list at once, tells you that one is uBlock Origin Lite, and puts any that are reported as malicious at the top.

## Features

- **Known-bad extensions first.** Every ID is checked against two public threat lists. A flag says who reported the extension, when and why, and gives removed extensions their names back.
- **What it can access.** Open a result to read its permissions in plain words, such as "Read and change every site", with its developer, user count and version.
- **Which machines have it.** Paste a CSV or JSON export with a hostname column, and each extension lists its machines. Hostnames stay in your browser.
- **Block or hunt.** Turn the results you choose into a Chrome, Edge or Firefox blocklist policy, or a Splunk or Defender query.
- **Paste anything.** Drop in a log, a policy, or a plain list. The IDs are picked out of the text and duplicates are removed.
- **Take the results with you.** Copy them as a table that pastes into a ticket or spreadsheet, download them as JSON, or call the [API](#api) from a script.

## Quick start

1. Open [extension-search.websec.tools](https://extension-search.websec.tools).
2. Paste your IDs, or drop text files of up to 5 MB each anywhere on the page. No IDs handy? Use [`example_extensions.txt`](example_extensions.txt).
3. Choose **Submit**, or press <kbd>Ctrl</kbd>+<kbd>Enter</kbd> (<kbd>⌘</kbd>+<kbd>Enter</kbd> on a Mac). Then follow a name to its store page, or copy or download the list.

| Result                  | What it means                                                                                     |
| ----------------------- | ------------------------------------------------------------------------------------------------- |
| A store logo and a name | The extension is listed in that store. If Chrome and Edge both list it, you get the Edge listing. |
| Red text                | A threat list reports it as malicious. Open the result to see who reported it.                    |
| Amber text under a name | It is listed for another reason, such as a policy violation.                                      |
| **Not Found**           | No store lists the ID. It may have been removed, be private, or never have been published.        |
| **Could not check**     | No match was found, but at least one store did not answer properly. Try again.                    |

No flag does not mean an extension is safe. If a threat list cannot be loaded, the results say so.

### Exports with hostnames

The first line has to name the columns. A machine column can be called `hostname`, `host`, `computer name`, `device name`, `endpoint` or similar. JSON works the same way, as one document or one object per line.

```csv
Hostname,Extension ID
WS-0142,ddkjiahejlhfcafbddmgiahcphecmpfh
```

### Firefox IDs

Firefox IDs look like email addresses or GUIDs, so they are only picked up where the text makes clear what they are: alone on a line, in an extension ID column, as an `.xpi` file name, or in `extensions.json`, `policies.json` or about:support. The editor turns every ID it recognizes green.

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
      "developer": "Raymond Hill (gorhill)",
      "users": 22000000,
      "version": "2026.1223.54",
      "updated": "2026-12-23",
      "permissions": ["declarativeNetRequest", "scripting", "storage"],
      "siteAccess": ["<all_urls>"],
      "optionalAccess": [],
      "store": "Chrome",
      "url": "https://chromewebstore.google.com/detail/ddkjiahejlhfcafbddmgiahcphecmpfh"
    }
  ],
  "uncheckedLists": []
}
```

`status` is `found`, `not_found`, or `error`. Only `found` results have a `title`, `store`, and `url`, and any detail the store does not give is left out.

A reported extension also has `flags`, each with a `source`, a `level` of `malicious` or `caution`, a `reason`, and a `date` and `url` if known. If no store lists it, `knownAs` is the name the threat list has. `uncheckedLists` names any threat list that could not be loaded.

An invalid ID, or more than 100 of them, returns status 400 with an `error` message. Requests made by other websites' pages are refused with status 403. Answers can be up to a day old.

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
lib/extensions/   ID parsing, store lookups, permissions, and exports
lib/threats/      The public threat lists
types/            Types shared by the API and the UI
```

Tests sit next to the code they cover.

</details>

Built with [Next.js](https://nextjs.org) 16, React 19, TypeScript, and [Tailwind CSS](https://tailwindcss.com) v4.

## Privacy

The IDs found in your text are sent to the Extension Search server, which asks the stores about them. The rest of your text, including hostnames, stays in your browser. The threat lists are downloaded whole, so their authors do not see what you look up. The stores' answers are cached, for up to a day if the extension is listed and up to an hour if it is not, so that repeat lookups do not reach the stores again. A cached answer holds the ID and its listing, and nothing about who asked. If a store fails to answer, the ID is written to the server's error log.

## Credits

- Extension IOC data from [malext.io (malicious_extension_sentry)](https://github.com/toborrm9/malicious_extension_sentry), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- Extension IOC data sourced from [chrome-mal-ids](https://github.com/The-Privacy-Commons-Institute/chrome-mal-ids) by The Privacy Commons Institute, licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

Extension Search shortens and combines both lists.
