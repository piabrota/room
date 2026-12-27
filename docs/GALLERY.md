# Gallery session · 27 December 2026

[Benchmark walkthrough](record/gallery.mp4) · [Desktop](record/shot-gallery.jpg) · [Phone](record/gallery-phone.jpg) · [Loading](record/gallery-loading.jpg) · [Measurements](record/shot-timings.jpg) · [Ouroboric](record/shot-factory.jpg)

Work began at 14:57 UTC from `0adddd3`. The replay in both READMEs records the request and elapsed time through verification. The first desktop test found that the header could intercept the Mu frame. Raising the camera target cleared it. Portrait mode steps back to keep the outer frames in reach.

## Updating the room

- The 27 December public, non-fork GitHub snapshot covers 46 h0ffmann, 12 piabrota, 14 marola-dev and 18 ouroboric-dev repositories. Compare each account's URLs with `gh api --paginate 'users/ACCOUNT/repos?per_page=100' --jq '.[] | select(.fork == false and .private == false) | .html_url'`. The site makes no GitHub API calls. Keep source lists in `src/config.js`. Chaceon now has a record sleeve. The 17 Ouroboric project crates feed the tape and LOFI, which also lists the organisation profile.
- The eight frames are 26–36 cm wide, down from 42 cm. Each print sits behind a bevelled wood rim. The WW3 print draws its bars from the same array as the dialog. Update the runs, medians, conditions, comparisons and source together.
- The percentage measures preparation for entry. Code starts the meter at 12%, scene assembly reaches 52%, textures 68%, shader preparation 86% and the first render attempt 100%. Furniture continues streaming. LOFI is available during startup and opens on a failed HIFI import.

## Verification

Run `just check` for frame clearance, median consistency, the production build and load budgets. Run `just gallery` with Playwright Chromium or set `CHROME` to its executable. It opens LOFI directly and checks catalogue links, then exercises the progress indicator, eight destinations, benchmark bars and the switch back to LOFI at 390 × 844 and 960 × 540. The test captures outgoing URLs locally. The walkthrough uses stepped software rendering at 8 frames per second.

Removing the old chart saves one 158,247-byte PNG request. The wheel shares one box geometry. With every crate visible, grouping faces reduces the crate material groups from 60 (10 × 6) to 34 (17 × 2) per colour pass. The first frame initializes each distinct map once and skips building the hidden reading page. These counts do not measure laptop frame rate. No physical phone or production deployment was tested.

At 15:08 UTC, about 11 minutes after starting, both browser sizes passed all nine targets, all four sets of run details and LOFI switching. All 90 public catalogue URLs matched the snapshot. `just check` passed with 601 kB on the startup path. Including first-frame pictures, the phone budget check reported 837 kB in 22 requests and the laptop check reported 2,406 kB in 35 requests.

## WW3-GPU correction · 27 December, 15:22 UTC

The earlier gallery used the 17 December regional study. The [23 December preprint](https://github.com/h0ffmann/ww3-gpu/blob/7ec90c1/pubs/preprint/v11/paper.md) reports a one-hour global forecast on 562,519 sea points. Its measurements are from v1.0.1. The latest [GitHub release v1.0.3](https://github.com/h0ffmann/ww3-gpu/releases/tag/v1.0.3) points to the same source as main at review time, `7ec90c1`.

Run `just ww3-results /path/to/ww3-gpu` against a clone containing that commit. This reads the two TSV files from Git, checks the recorded hashes for agreement within each study and compares every trial, median and displayed ratio with the room. It needs no GPU and makes no changes to the source clone.

| Study | MetOcean 7.14 | Kokkos | Ratio |
|---|---:|---:|---:|
| [Global compute](record/shot-timings.jpg) | 1,845.114 s | 98.772 s Hybrid | 18.68× |
| [Global elapsed](record/shot-wall-time.jpg) | 1,850.325 s | 98.772 s Hybrid | 18.73× |
| [12-hour regional CPU](record/shot-regional.jpg) | 19.280 s | 8.189 s OpenMP, larger batches | 2.35× |

The first two rows use the same [six global trials](https://github.com/h0ffmann/ww3-gpu/blob/7ec90c1/notebooks/profiling/global-heavy.tsv). Compute removes cooling from each trial before taking the median. Startup and output remain included. The preprint reports byte-identical significant wave heights for one wind cycle. Full WW3 regression validation is pending. The [nine CPU trials](https://github.com/h0ffmann/ww3-gpu/blob/7ec90c1/notebooks/profiling/cpu-batches.tsv) include a third configuration with default caps (8.167 s).

The preprint calculation and the room's independent check reproduced the global ratios. No fresh solver runs were made. The workstation GPU was running a Marola forecast. The updated build passed the load budget at 602 kB on the startup path, 838 kB on phone and 2,407 kB on laptop including first-frame images.

Chromium passed the three views, all trial details and all project destinations at 390 × 844 and 960 × 540. The 15-second walkthrough combines the room capture with a separate capture of the same chart component for the regional comparison and return to compute.
