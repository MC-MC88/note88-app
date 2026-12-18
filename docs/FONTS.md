# Fonts

| Font | License |
| --- | --- |
| UnifrakturMaguntia, UnifrakturCook, Pirata One, Grenze Gotisch, MedievalSharp, Cinzel Decorative, IM Fell English, Amiri, Cairo | SIL Open Font License 1.1 |

Fonts are not stored in the repository. `scripts/fetch_fonts.py` downloads them from Google Fonts into `app/src/main/assets/fonts/` before each build. If a download fails, the build still succeeds and the app falls back to system fonts.

To work offline, run the script once and commit the downloaded files.
