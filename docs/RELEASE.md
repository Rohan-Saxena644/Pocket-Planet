# Hackathon release checklist

The submission closes **December 8, 2026 at 6:00 PM PST** (**December 9 at 7:30 AM IST**). Devpost requires the unique app listing, the test subreddit, a playable Reddit post and a detailed root README. A public source link and a publicly viewable demo under one minute are optional. Keep the game available through judging. [Official hackathon rules](https://redditgameofday2026.devpost.com/rules)

## Build and upload

From the project root in a network-enabled terminal:

```sh
node --version
npm install
npm run lint
npm run format:check
npm run type-check
npm test
npm run validate:puzzles
npm run build
npm run login
npx devvit whoami
npx devvit upload
```

Use the account that owns the app, and retain the lockfile produced by the first successful install. The upload output supplies the resolved app name, version, and listing. Confirm the listing shows this project. If the slug is unavailable, choose an account-owned, available Devvit slug in `devvit.json`. Keep the game’s visible title as Pocket Planet.

## Install and check the intended version

Use the generated private playtest subreddit or an authorized subreddit with fewer than 200 members that you moderate. For a private test subreddit, verify the Devvit Admin Helper is installed so judges can get access. The generated playtest subreddit comes with that helper. For live iteration run `npm run dev` or `npm run dev -- SUBREDDIT`, stop playtest when finished, and reinstall the intended uploaded version before recording or judging.

```sh
# Substitute the actual values from the upload and your authorized test subreddit.
npx devvit view APP_SLUG@UPLOADED_VERSION --json
npx devvit install SUBREDDIT APP_SLUG@UPLOADED_VERSION
npx devvit list installs SUBREDDIT
```

In the authorized test subreddit, use its moderator menu and choose **Create a Pocket Planet playtest post**. Open it and choose **Open the island**. Record the full post permalink and the version shown by the installation command. Verify access with an independent account or the official private-sub policy. Use upload and install for judging. Leave the app review workflow until after the competition. [Devvit CLI](https://developers.reddit.com/docs/guides/tools/devvit_cli) · [Reddit playtesting](https://developers.reddit.com/docs/guides/tools/playtest) · [Devvit Admin Helper](https://developers.reddit.com/apps/devvit-dev-bot)

## Verify the playable post

- Desktop and a physical mobile browser open the same UTC challenge, with usable touch targets and visible objectives.
- Give a fresh player ten seconds to find the objective and move budget. Ask them to preview and commit an action, explain the effect, and identify when another daily island is available. Check that a successful move displays its outcome beside the tool and that tapping the next patch brings its preview back.
- As player A, make a move and reopen to confirm save and resume. Solve the daily puzzle and verify the result, rank, collection, and replay. Download and open the SVG postcard. Confirm adding the island to the archipelago produces one card and increases the selected collection total by one.
- As player B in the same installation, confirm the contributed replay is locked before a win. Solve the same daily challenge with a different sequence and inspect A’s contribution. Use authorized accounts and publish only contributions those account holders choose to share.
- Check 3D selection at both detail settings, field map keyboard use, reduced motion, real WebGL fallback, the native sharing path, and the 2D goal order at a narrow width. Test a failed or stalled save and verify retry preserves the pending move. Record browser/device and observed performance.
- Reopen a signed-in game after midnight UTC to confirm the date and streak. Check the spoiler-free share text for exact tile coordinates or the action sequence. Confirm the replay remains hidden until the viewer solves that date.
- Confirm the app listing, subreddit and playable permalink remain accessible on the intended version. Add the three verified URLs to the README and Devpost entry.

## Finalize the materials

1. Use [the Devpost draft](DEVPOST.md), updating its verification wording and links once the live checks pass.
2. Confirm source visibility from a signed-out browser if including the public GitHub URL. Add final stills of the actual Reddit app with consented test data.
3. Record the optional [59-second demo](../demo/recording-guide.md), inspect the verified silent export, and get the owner’s authorization before uploading it.
4. Complete the Devpost entry from the entrant’s account, including the actual listing, subreddit and post, and any optional links ready at submission time. [Hackathon page](https://redditgameofday2026.devpost.com/)
