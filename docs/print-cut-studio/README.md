# Print & Cut Studio — MH200 replacement program
Date: 2026-12-31 | Status: isolated compatibility lab; no production deployment or hardware test.

## Goal
Eliminate dependency on VinylMaster for new jobs while retaining VersaWorks as the Roland RIP. Provide Mac-browser artwork, cut paths, nesting and matched exports; later add material presets, existing artwork/order/traveler integrations and a private local equipment connector. Do not fork the existing Work Hub or material library.

## Evidence
User-provided matching exports were inspected locally. No client art, original device files, personal paths, or credentials are committed.
- PDF: Future Corporation PDF producer, 1191 × 875 pt single page, twelve repeated artwork images, four asymmetric L registration corner marks plus additional brackets and an orientation triangle.
- VersaWorks VW: XML header followed by opaque binary data; records input PDF byte size 6,559,513, 420.150 × 308.680 mm original/output dimensions, scale 100%, added crop marks false, print-only. Do not write VW internals.
- PLT: 59,744 bytes, observed envelope `TC25,11554,16009,1,1,1;SP1;...`, 12 paths, 4,776 path points, final parking move after pen deselection, exact round-trip to original (including CRLF). Registration frame: 400.225 × 288.850 mm; derives closely from centers of PDF marks. Coordinate scale 40 units/mm; axes exchanged: page x = 28.35 pt + plot y × 72/(25.4×40); page y = 27.87 pt + plot x × 72/(25.4×40). Visual overlay matched the 12 contour positions. Slightly expanded contour and overcut are present; their generation settings are not inferred.
- Official USCutter MH200 manual, §3.1, p.13: documented printer PDF + PLT U-disk contour workflow; https://uscutter.com/content/PDFs/MH200_Manual.pdf. Neither command semantics nor alternate frame/mark patterns certified.
- Existing app package.json confirms React, Vite and pdf-lib. EmployeeRoutes in App.jsx is behind AuthGate; route is not added for marketing-only role. Pilot route /print-cut-studio, no navigation changes yet.
- Technology project source 09-Project-References.md, WORKFLOW_PLAYBOOK and STATUS_AND_DECISION_PROTOCOL: safe reversible changes, separate isolated tests and operational validation, private infrastructure, preserve evidence.

## Operator workflow
Open the isolated route. Inspect old PLT read-only; or make calibration targets in the fixed original frame; or prepare candidate rectangle/ellipse/arrow paths around locally imported PNG/JPEG at actual dimensions. No image upload, credentials, backend changes, ML, or transport. Exports include matched PDF, PLT, local JSON manifest. For the first physical test, use a pen and scrap under supervision; print at 100%, print-only, do not auto-rotate, resize, nest, or add Roland crop marks. Before moving to the cutter, measure print and check clearances. Cancel if registration or travel seems wrong.

## Verification
`node --test scripts/tests/mh200-print-cut.test.mjs`: four passing unit tests in isolated scratch. Real sample read and re-encoded byte-identically; PDF and decoded path overlay inspected. Separate synthetic calibration package rendered and page size checked using ReportLab/PyMuPDF. React route and pdf-lib browser rendering not executed as a full app build in this environment; do not promote to production until full app and hardware tests pass.

## Known limitations
Only the observed fixed frame and exact envelope variant can be generated. Other frames may be inspected only when their observed command form fits; fixed-frame preview suppressed if dimensions differ. Marker coding and TC25/QR/flags semantics not known; no claim of general compatibility. The lab has simple shape boundaries, no automatic contour tracing/bleed, vector editing, arbitrary page sizes, standalone cut dialect, or certified SVG/PDF ingestion. Artwork previews are fit-to-box; operator must check artwork vs cut shape. Browser PDF export and mirrored image output still need integration testing. No machine status, direct serial transport, database writes, production queue, material recipe binding or traveler certification implemented.

## Rollback
Unmerged branch. Remove branch or revert commits. No live DB or equipment change, no production release. Preserve original files privately. Keep pen test separate from production jobs.
