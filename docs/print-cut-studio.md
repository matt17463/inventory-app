# Account saves • 0.6 • 2027-01-01

## Decision log
Use the same active admin, manager or operator account on both machines. Refresh My account to load versions. Styles omit roster rows. Saved reorders include them. Copy selected local saves individually. Local copies remain device-specific. Font binaries are excluded. Each account save is a new row, with owner and time supplied by Postgres. No automatic uploads.

## Active backlog
Owner insert/read/delete, denial of another identity and anonymous read denial verified in a rolled-back transaction. Verify both workstations with a non-customer sample. Roll back by reverting UI changes and revoking authenticated grants on team_studio_saves if necessary. Retain existing records.

# Team Production Studio • 0.5 • 2027-01-01

## Decision log

Work Hub opens Team Production Studio. In Client Orders select a request, then choose Team Production Studio beside QBO CSV. Browser session storage hands off the current personalization fields once, without order changes or roster data in URLs. Check spelling, case and colors. Quantity expands to separate garments. Unpersonalized lines are skipped. For mixed colors, work in separate batches. Paste up to 60 rows per batch with tab-separated name, number, size, garment, garment color and letter color. Keep numbers formatted as text.

Save style to reuse settings without names. Save reorder stores roster and settings only on this browser profile, accessible to other users of the profile. Use only a restricted shop device. Delete local entries when no longer needed. Clearing browser storage removes them. Re-select local font files before regeneration. Do not commit roster files or proofs.

Set outline in mm for a solid offset backing plus face layer. Border adds to finished size. Verify layer compatibility and dimensions. Nesting compares shelf arrangements and can rotate lettering. Each active layer or split batch exports separately. Review all layers and use a pen before physical production. Approval proof is a downloadable HTML file for manual review and print-to-PDF, with no automatic delivery. Estimate uses nested HTV length and decoration bounding area for transfers. Enter actual rates, include waste, and account for taxes and overhead separately. Equipment suggestions are operator guidance only.

## Active backlog

Eleven automated checks passed plus simulated two-color raster, costs and restore checks. Verify live client handoff with a shop-approved order, actual font repeatability and physical USB compatibility. Revert the release to roll back. No database changes.

# HTV 0.4 • 2027-01-01

## Decision log

Work Hub → Print & Cut Studio → MH200 HTV. Use local Chrome on the USB-connected Mac. Artwork modes remain file only. Only HTV exposes experimental WebUSB output. No persistent device IDs. A compatible device must identify as MH200 and expose one supported bulk endpoint. Selection sends no motion data. HPGL at 40 units/mm is assumed. A USB transfer receipt cannot verify movement. No retries after a stalled transfer.

## Active backlog

Eight software tests passed with simulated USB. Physical identification, protocol, orientation, feed, font fidelity and scale remain unverified. Remove blade holder and clear the carriage before the square test. Verify asymmetric lettering using a pen on scrap before installing the blade. Stop on mismatch. Never send a queued batch twice. Roll back by reverting this release.

# Print & Cut Studio 0.3

## Decision log · 2026-12-31

Work Hub opens /print-cut-studio.html in a separate tab. The studio runs locally in that tab. Only the two offsets per selected machine persist in browser storage. The private offline build includes test contours. The repository build omits them. Do not add original artwork, serial numbers, job IDs or device paths to this repository.

Use Studio QR tickets only for offline file matching. The separate ticket carries a revision and two CRC32 checksums for accidental mismatch detection. These are not signatures. Machine tickets are disabled. The PLT footer retains QR=0. The MH registration output stream is wired solely to an in-memory test receiver. Registration mode has no direct dispatch.

## BN2-30 decision log and backlog · 2026-12-31

Work Hub → Start new customer work → Print & Cut Studio defaults to Roland BN2-30. Import a PNG or JPEG, check the magenta outline, set cropped artwork width, border and copies, and download a single PDF. Border is additional unprinted space. A transparent PNG uses 50% opacity for the edge. Automatic mode selects a rectangle on opaque images. Separate islands can produce multiple cuts. The optional interior cuts box includes holes. Printable width depends on the roll and printer margins. Verify size at 100% and confirm that VersaWorks identifies the path before running Print & Cut.

The PDF uses a closed vector stroke in a /Separation named CutContour. See [Roland cutting requirements](https://downloadcenter.rolanddg.com/contents/manuals/VW6_English_R5/topic/cPerformingCutting.html). No motion commands or MH marks are added to the Roland PDF. File processing stays local. An offline PNG test produced four vector paths over four placements and eight paths when holes were enabled. PDF parsing and preview rasterization passed. Pending checks include VersaWorks recognition and physical alignment. To roll back revert the release commit. No migrations.

## MH operator checklist

1. Choose Create a sheet, select the correct profile and upload artwork. Set actual page dimensions in millimeters. Confirm copy count, aspect ratio, orientation and every contour. Transparent tracing can reject ambiguous diagonals. Use clean alpha art. Check holes and path order individually.
2. Keep offsets at zero until verified. Use Calibration worksheet to generate a 210 × 297 mm sheet with six 50 × 30 mm arrows. It replaces current artwork. A four-corner L layout uses experimental 10 × 1 mm arms with 16 mm page inset. There is at least 15 mm between mark arms and content. Treat the 40 units/mm scale and lower-right orientation as assumptions for new jobs.
3. Save PDF, PLT, report and optional ticket from one unchanged revision. PDF is a white-flattened RGB JPEG inside PDF 1.4. No spot channels, vector artwork or native .vw editing. Keep all drafts out of hot folders. A PLT contains real movement instructions.
4. Select the pair together in Verify. Read the ticket image or paste its text to include a check of PDF contents. Test transfer in memory never opens hardware.
5. Inspect an upright full-page scan with the same dimensions to estimate corner spans. Do not use a cropped, skewed or rescaled photo. Detection does not measure blade position. For consistent measured cut displacement only, enter left/up as positive, right/down as negative. Preview correction subtracts that displacement. Save only after verifying the result. Restore offsets to zero to roll back. Separate file origins or browsers may have separate storage.

## Evidence and release backlog · 2026-12-31

- Run node --test tests/printCutStudio.test.mjs. Six tests passed on the isolated source. The full application build and installed browsers are pending.
- Local validation reproduced 1, 12 and 160 reference paths after trimming line endings. A synthetic A4 PDF rendered through Poppler at 1,188 pixels high. Four marks found with maximum span difference 0.47 mm rounded up. This measures rasterization and detection only. A QR image decoded to the same ticket. Transfer tests covered cancellation, mismatched ticket, write error and successful byte comparison.
- Obtain the same small asymmetric object exported from unchanged settings as PDF and PLT, separately with and without QR, plus the matching .Cut where available. Confirm actual device model, orientation, registration dimensions, margins and footer. Do not infer machine QR behavior from a PDF carrying a QR and a different QR=0 PLT.
- Compare the draft in a separately approved isolated VersaWorks environment at actual size, no scaling or rotation. Check the page box, raster color, registration and intended media against known-good PDF and .vw references. Do not use a live auto-processing queue.
- Physical tests and actual USB or serial communication require separate authorization. Confirm the vendor interface, transport settings, stop behavior, frame rotation and supported commands for each physical model before adding a device adapter. Keep production disabled through a measured pen test and repeatability check. Validate ordinary cut-only and mirrored jobs independently.
- Rollback by reverting the Work Hub link and static page on this feature branch. No schema or existing production workflow changes.

## References

- [USCutter MH300 user manual, section 3](https://uscutter.com/content/PDFs/MH300_Manual.pdf)
- [Roland VersaWorks 7 first step guide](https://downloadcenter.rolanddg.com/contents/manuals/VW7_STA_EN.pdf)
- QR generation via github.com/kazuhikoarase/qrcode-generator (MIT), decoding via github.com/cozmo/jsQR (Apache 2.0). Licenses included inline.