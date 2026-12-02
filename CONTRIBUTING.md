# Contributing to PaperKit

Thanks for helping. PaperKit is small on purpose: plain HTML, CSS and JavaScript, no framework and no build step for
the web app. Please keep it that way.

## Reporting a bug

Open an [issue](https://github.com/Koyan61/PaperKit/issues) with:

1. The PaperKit version (start screen, or the bottom of the Shortcuts window, F1).
2. Windows program or browser (which one).
3. What you did, what you expected, and what happened. A screenshot helps.
4. If you can share it, a PDF that shows the problem. Never attach a PDF with private information.

## Suggesting a feature

Open an issue first and describe the problem it solves. Small, focused ideas are the easiest to accept.

## Pull requests

- One topic per pull request. Don't mix a fix with unrelated clean-up.
- No new dependencies, frameworks or build steps without discussing it in an issue first.
- Everything must work offline. PaperKit never uploads a user's files.
- Every new button or menu item gets an icon next to its text, drawn in the same style as the others.
- New text on screen is written in English in the code and gets its Turkish version in `i18n.js`.
- Test in the browser (`start.bat`, then `http://localhost:8791`) and, if you touch `shell/`, build the exe and run the
  build check described in the README.
- Add a line under `## [Unreleased]` in `CHANGELOG.md`.
- By sending a pull request you agree that your work is released under this project's licence
  (PolyForm Noncommercial 1.0.0, see `LICENSE`), and that the author (BAKKAL) may also license it to others.

## Rules

- Be kind and patient. Criticise code, not people.
- No harassment, insults or spam. The maintainer may remove comments, issues or people that break this.
- Security problems: please don't post them publicly. Open an issue that only says "security report, please contact me",
  and the maintainer will reach out.

## Versions and releases

PaperKit uses [Semantic Versioning](https://semver.org/): MAJOR.MINOR.PATCH (see `CHANGELOG.md` for what each part means).
The version lives in one file, `VERSION`.

### Releasing (maintainer)

```
python tools/bump.py 1.1.0          # sets VERSION, the exe manifest and the in-app label; opens a CHANGELOG entry
# write the CHANGELOG entry
dotnet build shell -c Release       # writes dist/PaperKit.exe with that version
# run the build check (README, "Build")
git commit -am "v1.1.0: <short summary>"
git tag v1.1.0
git push && git push --tags
gh release create v1.1.0 dist/PaperKit.exe --title "PaperKit 1.1.0" --notes "<the CHANGELOG entry>"
```
