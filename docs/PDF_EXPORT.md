# PDF export

PDFs are written natively with Android's `PdfDocument`, so Arabic is shaped and ordered correctly.

- A4 pages with a header (brand and date) and a page counter.
- Notes: title, rule, then the text split across pages by line.
- Tasks: title, completion summary, then checkboxes. Done tasks are struck through.
- Paper tint follows the selected theme (dark themes export on white). *Plain white pages* in the menu turns the tint off.
- The note typeface is embedded. Blackletter fonts have no Arabic glyphs, so Arabic notes switch to Amiri.
- Right-to-left interface languages mirror the header and checkboxes.

Save writes through the system file picker, so no storage permission is needed. Share uses a temporary file in the cache and the system share sheet.

Every page carries the NOTE88 name and the copyright line.
