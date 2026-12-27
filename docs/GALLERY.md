# Gallery session · 27 December 2026

[Walkthrough, 16 seconds](record/gallery.mp4) · [Desktop](record/shot-gallery.jpg) · [Phone](record/gallery-phone.jpg) · [Loading](record/gallery-loading.jpg) · [Measurements](record/shot-timings.jpg) · [Ouroboric](record/shot-factory.jpg)

Work began at 14:57 UTC from `0adddd3`. The replay in both READMEs records the request and elapsed time through verification. The first desktop test found that the header could intercept the Mu frame. Raising the camera target cleared it. Portrait mode steps back to keep the outer frames in reach.

## Updating the room

- The 27 December public, non-fork GitHub snapshot covers 46 h0ffmann, 12 piabrota, 14 marola-dev and 18 ouroboric-dev repositories. Compare each account's URLs with `gh api --paginate 'users/ACCOUNT/repos?per_page=100' --jq '.[] | select(.fork == false and .private == false) | .html_url'`. The site makes no GitHub API calls. Keep source lists in `src/config.js`. Chaceon now has a record sleeve. The 17 Ouroboric project crates feed the tape and LOFI, which also lists the organisation profile.
- The eight frames are 26–36 cm wide, down from 42 cm. Each print sits behind a bevelled wood rim. The WW3 print draws its bars from the same array as the dialog. Update the runs, medians, conditions, comparisons and source together. The [24-hour runs](https://github.com/h0ffmann/ww3-gpu/blob/7ec90c1/notebooks/executed/local-24h-32vcpu/summary.tsv) and [seven-day runs](https://github.com/h0ffmann/ww3-gpu/blob/7ec90c1/notebooks/executed/local-seven-day/summary.tsv) have different comparison sets. Only the 24-hour case has a NOAA result.
- The percentage measures preparation for entry. Code starts the meter at 12%, scene assembly reaches 52%, textures 68%, shader preparation 86% and the first render attempt 100%. Furniture continues streaming. LOFI is available during startup and opens on a failed HIFI import.

## Verification

Run `just check` for frame clearance, median consistency, the production build and load budgets. Run `just gallery` with Playwright Chromium or set `CHROME` to its executable. It opens LOFI directly and checks catalogue links, then exercises the progress indicator, eight destinations, benchmark bars and the switch back to LOFI at 390 × 844 and 960 × 540. The test captures outgoing URLs locally. The walkthrough uses stepped software rendering at 12 frames per second.

Removing the old chart saves one 158,247-byte PNG request. The wheel shares one box geometry. With every crate visible, grouping faces reduces the crate material groups from 60 (10 × 6) to 34 (17 × 2) per colour pass. The first frame initializes each distinct map once and skips building the hidden reading page. These counts do not measure laptop frame rate. No physical phone or production deployment was tested.

At 15:08 UTC, about 11 minutes after starting, both browser sizes passed all nine targets, all four sets of run details and LOFI switching. All 90 public catalogue URLs matched the snapshot. `just check` passed with 601 kB on the startup path. Including first-frame pictures, the phone budget check reported 837 kB in 22 requests and the laptop check reported 2,406 kB in 35 requests.
