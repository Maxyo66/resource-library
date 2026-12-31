# Resource Library

Max's bookmarks as one searchable page. Everything is in `index.html`. There is no build step and nothing to install, so the live site is always the same as the `main` branch.

## Add a link

1. In `index.html`, find `<script id="data"`. Each link is on its own line.
2. Add a line before the closing `]`, and a comma at the end of the line above it. `url`, `name`, `category`, `headline` and `added` (YYYY-MM-DD) are required.
3. Write a `headline` that says what you can do with it and that no other card uses. The headline is the card's title.
4. Run `node check.mjs --fix`. It corrects the count at the top of the page and stops on duplicate links, reused headlines, unknown categories and broken data.

The same check runs on every pull request.

## Dead links

Every Monday GitHub opens every link. If any are newly dead, the run fails and GitHub emails the owner. Fix or remove the link, or give its entry a `"link_note": "This link stopped working. Last checked DATE."` so the card says so and the run stops failing for it. The run's page lists them. Run it any time from the Actions tab (“Find dead links”) or with `node links.mjs`. Links to X can't be checked this way, because X answers normally even for deleted posts.

## See the site locally

Run `python3 -m http.server` in this folder and open http://localhost:8000.

## Undo a bad update

Revert the commit on `main`. To see an old version as it was, check out its commit and open `index.html`.

## Why some things are the way they are

- **One link per line:** the page used to keep every link on one line, so any two open pull requests clashed and changes could not be read.
- **"New" lasts 7 days:** the weekly additions stand out. At 14 days, 165 cards had the badge at once.
- **Personal lists stay in the visitor's browser** under `resource-library-lists-v1`. Keep that name and shape, or people lose their lists.
