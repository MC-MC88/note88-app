<p align="center"><img src="assets/banner.svg" alt="NOTE88" width="100%"></p>

<p align="center">
  <a href="https://github.com/MC-MC88/note88-app/releases/latest"><img alt="release" src="https://img.shields.io/github/v/release/MC-MC88/note88-app?style=for-the-badge&color=8A5A24"></a>
  <a href="https://github.com/MC-MC88/note88-app/actions/workflows/build.yml"><img alt="build" src="https://img.shields.io/github/actions/workflow/status/MC-MC88/note88-app/build.yml?style=for-the-badge&color=2B1B0E"></a>
  <img alt="android" src="https://img.shields.io/badge/Android-8.0%2B-B5251A?style=for-the-badge">
  <img alt="pwa" src="https://img.shields.io/badge/PWA-iOS%20%C2%B7%20Mac%20%C2%B7%20Windows%20%C2%B7%20Linux-6366F1?style=for-the-badge">
</p>

<p align="center">
  <b>Notes and tasks, one calm app.</b><br>
  <a href="https://mc-mc88.github.io/note88-app/">Download site</a> ·
  <a href="https://mc-mc88.github.io/note88-app/app/">Web app (PWA)</a> ·
  <a href="README.fr.md">Français</a> · <a href="README.ar.md">العربية</a>
</p>

<p align="center"><img src="assets/divider.svg" width="60%" alt=""></p>

## What is NOTE88

NOTE88 is an Android app, and a web app for every other device, that keeps your notes and your to-do list in one place. It is the successor of two earlier projects by the same author: the parchment writing pad NOTE88 and the three-look to-do list TDL88.

Everything stays on your device. No account, no ads, no tracking.

<p align="center"><img src="assets/features.svg" alt="Features" width="100%"></p>

## Highlights

- **Eight themes** that restyle the whole app: Parchment, Vintage, Scroll, Midnight, Amoled, Forest, Ocean and Rose.
- **Four widgets** inspired by TDL88: Tasks as a clean list, as a yellow sticky note and as a dark card, plus a Note widget for your pinned note.
- **Automatic language**: Arabic (right-to-left), French or English from the device language, with a manual override.
- **PDF export** for notes and task lists, with correct Arabic shaping, save and share.
- **Web app (PWA)** for iPhone, iPad, Mac, Windows and Linux. Installable and works offline.
- **Notes** with ten typefaces including blackletter, adjustable size, search, pinning, text import and an optional Arabic keyboard.
- **Tasks** in list, sticky note and widget views, with filters, progress and a "lines to tasks" action.

<p align="center"><img src="assets/themes.svg" alt="Themes" width="85%"></p>
<p align="center"><img src="assets/widgets.svg" alt="Widgets" width="85%"></p>
<p align="center"><img src="assets/views.svg" alt="Task views" width="70%"></p>
<p align="center"><img src="assets/languages.svg" alt="Languages" width="80%"></p>

## Get NOTE88

| Device | How |
| --- | --- |
| Android 8.0+ | Download `NOTE88.apk` from the [latest release](https://github.com/MC-MC88/note88-app/releases/latest) |
| iPhone, iPad, Mac, Windows, Linux | Open the [web app](https://mc-mc88.github.io/note88-app/app/) and install it from the browser |

## Documentation

| Document | Content |
| --- | --- |
| [User guide](docs/USER_GUIDE.md) | How to use every feature |
| [Features](docs/FEATURES.md) | Complete feature list |
| [Themes](docs/THEMES.md) | The eight themes and how to add one |
| [Widgets](docs/WIDGETS.md) | The four widgets |
| [Web app](docs/PWA.md) | How the PWA is built and installed |
| [Architecture](docs/ARCHITECTURE.md) | How the project is put together |
| [Building](docs/BUILDING.md) | Local and CI builds |
| [Signing](docs/SIGNING.md) | The release keys |
| [Releasing](docs/RELEASING.md) | Versions, releases and update packages |
| [Localization](docs/LOCALIZATION.md) | Languages and how to add one |
| [PDF export](docs/PDF_EXPORT.md) | How PDFs are produced |
| [Fonts](docs/FONTS.md) | Typefaces and how they are fetched |
| [Privacy](docs/PRIVACY.md) | What is stored and where |
| [Troubleshooting](docs/TROUBLESHOOTING.md) | Common problems |

## Project layout

```
app/                    Android application
  src/main/java/        Kotlin: activity, widgets, PDF exporter, storage
  src/main/assets/www/  The interface, shared by the Android app and the web app
  src/main/res/         Layouts, drawables, translated strings
assets/                 SVG and PNG artwork
branding/               Logo, icons and favicons
site/                   Download website (GitHub Pages)
scripts/                Fonts, PWA build, PNG generation, verification
.github/workflows/      Build, Release, Pages, Cleanup
docs/                   Documentation
```

## Copyright

© 2026 **MC88**. All rights reserved. See [LICENSE](LICENSE) and [NOTICE](NOTICE.md).

Contact: [mohamed005cheikh@gmail.com](mailto:mohamed005cheikh@gmail.com)
