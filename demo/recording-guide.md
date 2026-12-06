# Recording the Pocket Planet demo

## Before recording

Open the installed game using the verified playable Reddit post. Use a signed-in test account and the uploaded version that judges will receive. Confirm 3D works, close browser notifications and keep private records and account details outside the capture area. Use a second genuine account with access to the same test subreddit to finish that day and share a different solution. Replays unlock only for a viewer who has verified a solve on that same UTC date.

Record at 1920 × 1080 if possible, in landscape at 30 fps, with the game and its controls large enough to read. Use a recorder you already have. Turn off microphone and desktop audio in its settings. The export script removes all input audio streams as well. Use the current daily date on Reddit and keep the Practice label visible if you switch to a practice island for coverage. Solve on a fresh daily account if yours is already verified.

## Save six source clips

Save raw takes under `demo/assets/footage/` or pass a different footage directory to the build script. Leave a little extra time at each end and choose in-points in [edits.tsv](edits.tsv). The lengths below are the usable durations after the in-point.

| Filename                | Usable | Capture                                                                                                                                                                                 |
| ----------------------- | -----: | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `01-hook.mp4`           |    6 s | Reddit post into the untouched 3D island and its name.                                                                                                                                  |
| `02-puzzle.mp4`         |   10 s | Objectives, remaining moves and a real action preview and commit.                                                                                                                       |
| `03-transformation.mp4` |   14 s | Record the restoration steps. Leave enough time to see water flow, growth or blooming and the habitat indicator. Practice can supply Rain or Plant when the daily tool belt lacks them. |
| `04-reward.mp4`         |    7 s | Use the verified daily restoration, its postcard and a step of its replay.                                                                                                              |
| `05-community.mp4`      |   11 s | Confirm publication to the archipelago, open today’s contributions and inspect the second contributor’s island. Get both accounts’ actual consent for any visible account information.  |
| `06-closing.mp4`        |    7 s | Hold the restored island and game wordmark so the title and final caption have time to read.                                                                                            |

For a judge-facing screenshot, capture the actual awarded result and an archipelago containing consensual contributions after the live check. The repository’s local screenshots are labeled as development views.

## Thumbnail and gallery

Save a 16:9 still from the actual 3D completion take. Use a frame where the restored island fills the composition and flowing water, greenery, and the Pocket Planet wordmark are visible. Crop browser chrome and check legibility at thumbnail size. For the Devpost gallery, choose the live untouched island, one consequential turn with the objectives in frame, the completed postcard, and the real archipelago. Keep the genuine empty state if the gallery has no contributions yet.

## Render

The script uses `ffmpeg` and `ffprobe` with the libx264 encoder and the libass subtitles filter. If those tools are unavailable on Linux Mint, install the distro package from your own terminal.

```sh
sudo apt update
sudo apt install ffmpeg

bash demo/build-demo.sh
```

The default export is `demo/output/pocket-planet.mp4`. Follow [the edit plan](edit-plan.md) to review the result before uploading. Put the verified playable Reddit URL in the video description and the Devpost entry. [Official FFmpeg downloads](https://ffmpeg.org/download.html)
