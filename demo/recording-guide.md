# Recording the Pocket Planet demo

## Before recording

Open the installed game using the verified playable Reddit post. Use a signed-in test account and the uploaded version that judges will receive. Select **3D view** if you were using the field map. Close browser notifications and keep private records and account details outside the capture area. If a second genuine player can join the private test, they can finish that day and share a different solution. Replays unlock only for a viewer who has verified a solve on that same UTC date.

Record at 1920 × 1080 if possible, in landscape at 30 fps, with the game and its controls large enough to read. Use a recorder you already have. Turn off microphone and desktop audio in its settings. The export script removes all input audio streams as well. If your daily run is already verified, use **Watch replay** from the result to record the opening board and its transformation. The replay identifies itself on screen. You can also record an actual placement preview in **Practice** with its label visible.

## Save six source clips

Save raw takes under `demo/assets/footage/` or pass a different footage directory to the build script. Leave a little extra time at each end and choose in-points in [edits.tsv](edits.tsv). The lengths below are the usable durations after the in-point.

| Filename                | Usable | Capture                                                                                                                                                                                |
| ----------------------- | -----: | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `01-hook.mp4`           |    5 s | Reddit post into the 3D board and island name. Starting state from the in-game replay is usable.                                                                                       |
| `02-puzzle.mp4`         |   10 s | Objectives, remaining moves and a real action preview and commit.                                                                                                                      |
| `03-transformation.mp4` |   20 s | Record the island changing as water flows and flowers appear. In a completed daily replay, use the step controls and pause on each board state so the changes are readable.            |
| `04-reward.mp4`         |   10 s | Show the verified daily result, its illustrated postcard, and the restored island.                                                                                                     |
| `05-community.mp4`      |   10 s | Confirm the contribution and show its real archipelago card. With one contributor, use your card and the share result. Include a second player’s island only if present and consented. |
| `06-closing.mp4`        |    4 s | Hold the restored island and game wordmark so the title and final caption have time to read.                                                                                           |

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
