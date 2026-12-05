#!/usr/bin/env bash
set -euo pipefail
export LC_ALL=C

demo_dir=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd -P)
takes_dir=${1:-"$demo_dir/assets/footage"}
output=${2:-"$demo_dir/output/pocket-planet.mp4"}
cuts=${3:-"$demo_dir/edits.tsv"}

fail() {
  printf 'Pocket Planet demo: %s\n' "$*" >&2
  exit 1
}

if [[ ${1:-} == --help ]]; then
  printf 'Usage: %s [footage-directory] [output.mp4] [edits.tsv]\n' "${0##*/}"
  exit 0
fi
[[ $# -le 3 ]] || fail 'Use --help for the supported arguments.'
command -v ffmpeg >/dev/null || fail 'Install FFmpeg with libx264 and libass. See recording-guide.md.'
command -v ffprobe >/dev/null || fail 'Install ffprobe from the same FFmpeg package.'
[[ -d "$takes_dir" ]] || fail "Footage directory is missing: $takes_dir"
takes_dir=$(cd -- "$takes_dir" && pwd -P)
[[ -f "$cuts" ]] || fail "Cut sheet is missing: $cuts"
[[ "$output" == *.mp4 ]] || fail 'Use an .mp4 output filename.'
[[ ! -e "$output" && ! -L "$output" ]] || fail "Output already exists: $output"

durations=(5 10 20 10 10 4)
clips=()
starts=()
while IFS=$'\t' read -r file start extra || [[ -n "$file${start:-}${extra:-}" ]]; do
  [[ -z "$file" || "$file" == \#* ]] && continue
  [[ "$file" != */* && "$file" != . && "$file" != .. ]] || fail "Use a clip filename in the cut sheet: $file"
  [[ -z "$extra" && "$start" =~ ^[0-9]+([.][0-9]+)?$ ]] || fail "Use a nonnegative start in seconds for $file."
  [[ -s "$takes_dir/$file" ]] || fail "Record and save this clip first: $file"
  clips+=("$takes_dir/$file")
  starts+=("$start")
done < "$cuts"
[[ ${#clips[@]} -eq ${#durations[@]} ]] || fail 'The cut sheet must contain exactly six clips.'

mkdir -p -- "$(dirname -- "$output")"
output_dir=$(cd -- "$(dirname -- "$output")" && pwd -P)
output="$output_dir/${output##*/}"
work=$(mktemp -d "$output_dir/.pocket-planet-edit.XXXXXX")
trap 'rm -rf -- "$work"' EXIT

video_duration() {
  ffprobe -v error -show_entries format=duration -of default=nw=1:nk=1 "$1"
}

frame='scale=1856:936:force_original_aspect_ratio=decrease:force_divisible_by=2,pad=1920:1080:(ow-iw)/2:30:0x25382e,setsar=1,fps=30,format=yuv420p'
for i in "${!clips[@]}"; do
  seconds=${durations[$i]}
  end_fade=$(awk -v duration="$seconds" 'BEGIN { printf "%.2f", duration - 0.14 }')
  segment=$(printf '%02d.mp4' "$((i + 1))")
  filter="$frame,fade=t=in:st=0:d=0.14:color=0x25382e"
  if (( i + 1 < ${#clips[@]} )); then
    filter+=",fade=t=out:st=$end_fade:d=0.14:color=0x25382e"
  fi
  ffmpeg -hide_banner -loglevel error -nostdin -ss "${starts[$i]}" -i "${clips[$i]}" \
    -t "$seconds" -map 0:v:0 -an -sn -dn -vf "$filter" \
    -map_metadata -1 -map_chapters -1 -c:v libx264 -crf 16 -preset fast "$work/$segment"
  actual=$(video_duration "$work/$segment")
  awk -v actual="$actual" -v expected="$seconds" \
    'BEGIN { exit !(actual ~ /^[0-9]+([.][0-9]+)?$/ && actual >= expected - 0.04 && actual <= expected + 0.04) }' \
    || fail "Clip ${clips[$i]##*/} needs at least ${seconds}s after its in-point."
  printf "file '%s'\n" "$segment" >> "$work/parts.txt"
done

cp -- "$demo_dir/captions.srt" "$work/captions.srt"
(
  cd -- "$work"
  style='FontName=DejaVu Sans,FontSize=14,Bold=1,PrimaryColour=&H00F6F7F0,OutlineColour=&H00332820,BorderStyle=1,Outline=1,Shadow=0,Alignment=2,MarginV=11'
  ffmpeg -hide_banner -loglevel error -nostdin -f concat -safe 1 -i parts.txt \
    -map 0:v:0 -an -sn -dn -map_metadata -1 -map_chapters -1 \
    -vf "subtitles=filename=captions.srt:force_style='$style'" \
    -frames:v 1770 -c:v libx264 -crf 18 -preset medium -pix_fmt yuv420p -movflags +faststart final.mp4
)

actual=$(video_duration "$work/final.mp4")
awk -v actual="$actual" \
  'BEGIN { exit !(actual ~ /^[0-9]+([.][0-9]+)?$/ && actual >= 58.9 && actual <= 59 && actual < 60) }' \
  || fail "Unexpected export duration: ${actual}s"
video=$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0:s=x "$work/final.mp4")
[[ "$video" == 1920x1080 ]] || fail "Unexpected dimensions: $video"
tracks=$(ffprobe -v error -show_entries stream=codec_type -of default=nw=1:nk=1 "$work/final.mp4")
[[ "$tracks" == video ]] || fail 'The final file must contain exactly one video stream.'
ln -- "$work/final.mp4" "$output" || fail "Could not create output: $output"
printf 'Verified %s (%ss, 1920×1080, video only)\n' "$output" "$actual"
