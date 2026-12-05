# Edit and export

1. Open each source clip and set its in-point in [edits.tsv](edits.tsv). Keep the six rows in storyboard order. Filenames can use any format FFmpeg reads. If the transformation or community sequence needs internal edits, assemble those shots into a single source clip and preserve their true labels and action order.
2. Run the builder with the default inputs or choose paths explicitly.

   ```sh
   bash demo/build-demo.sh
   bash demo/build-demo.sh /path/to/takes /path/to/pocket-planet.mp4 demo/edits.tsv
   ```

3. The builder keeps footage in its original order and speed, fits it above a subtitle strip, adds brief transitions, and burns in the captions. The closing shot serves as the title card. The export is H.264 MP4 at 1920 × 1080 and 30 fps with a 55-second target and one video stream. It refuses an existing output and verifies duration, dimensions, and the absence of every other stream.
4. Watch the MP4 from start to end. Check subtitle readability, the visible Reddit context, actual restoration and replay, and consent for the islands shown. Rewatch the community beat in case it exposes account information or a solution before the reveal. The optional Devpost video needs a publicly visible hosted link. Upload it only with the project owner’s authorization. [Hackathon rules](https://redditgameofday2026.devpost.com/rules)

The source takes and video export stay out of Git. Store reviewer-approved stills separately in the README gallery.
