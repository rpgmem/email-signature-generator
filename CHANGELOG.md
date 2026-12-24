# Changelog

All notable changes to **Email Signature Generator** are documented in this file.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Changed

- **Contributors find the conventions, and more checks hold them** (#208). `CONTRIBUTING.md` and a Code of Conduct, a dependency review on every pull request, a weekly random-order test alarm, and two guards: no Portuguese comment or source string, and every test or CI credential starts with `fake-`.

- **Agent sessions follow the PR workflow from skills** (#210). The `ship`, `steward` and `i18n-string` skills and the `pre-push-check` agent, adapted from Free Form Certificate; `CLAUDE.md` names each, and a guard holds them to their declared names and models.

## [1.6.0] (2026-12-21) — `78156c3`

### Changed

- **Free Form Certificate's presence can be answered by a filter** (#200). `email_signature_generator_ffc_active` decides whether Free Form Certificate sets the Dark Mode, and follows whether that plugin is loaded; the tests check both cases in one process, so none runs in a process of its own.
- **html2canvas-pro updated to 2.6.8** (#203). The PNG export renders gradient colour stops and list counters as the browser does; eslint and jsdom move to their latest release.

## [1.5.5] (2026-12-15) — `367570e`

### Changed

- **The stylesheets are held to Free Form Certificate's rules** (#193). Every selector carries the plugin's prefix, every colour is a token the dark theme redefines and every painted pair reads at 4.5:1; the screenshot viewer, the settings switch and the PNG's ground lost their fixed colours. What stays inline is listed with its reason.

### Fixed

- **The release zip carries only the plugin** (#195). `SECURITY.md` no longer ships, as in Free Form Certificate, and `DistributionRootTest` holds the zip's root to a list, so a file committed at the root fails until it is listed or excluded.

## [1.5.4] (2026-12-07) — `9da28c7`

### Changed

- **The screenshots can be rebuilt from the repository** (#173). `.github/scripts/screenshots/seed.php` prepares a throwaway WordPress and `capture.mjs` types invented details into the form and takes every screenshot the README and "View details" show.

### Fixed

- **The settings tables fit their card on a laptop screen** (#175). Install instructions no longer run past the card's edge, a unit's name keeps a readable width, and the Fields tables show their three switches without scrolling.

### Security

- **`glob` is forced to `^14.0.6` under `clean-css-cli`** (#177). Its latest release still pulls glob 7.2.3, which carries a Dependabot alert; an override scoped to it resolves 14.0.8. A dev/CI dependency only: nothing changes in the zip.

## [1.5.3] (2026-12-02) — `60cebb2`

### Changed

- **The signature image is drawn by html2canvas-pro 2.6.6** (#159). html2canvas 1.4.1 has had no release since 2022; the maintained fork keeps its API, so the generator is unchanged. The bundle carries its licence beside it, and the standalone HTML inlines it.
- **The settings screen follows Free Form Certificate's current layout** (#162). The menu is its own card and stays in view, the cards are flat with 8 px corners, and Save sits in a side column; no outer box and no width cap. Two icons take Free Form Certificate's names: `logo` and `dark-mode`.
- **The settings screen takes Free Form Certificate's measures, and the documentation its opening card** (#164). Icons, spacing and tiles measure as FFC's; the documentation opens with what the plugin is, who made it and its licence, and the Quick Navigation sits in the side column. Tested up to WordPress 7.1.5.

### Security

- **The `minimatch` override moves to `^11.0.10`** (#166). The lockfile resolved 11.0.5, inside the range of three high-severity advisories; it now resolves 11.0.10. A dev/CI dependency only: nothing changes in the zip.

## [1.5.2] (2026-11-30) — `fe120f3`

### Fixed

- The form turns dark inside Site PWA's app when the person turns the app dark on their device: the plugin offers its dark class to the app, and its theme script no longer removes the class while the app's dark mark is on the page (#143).
- Inside Site PWA's app, a person's Light choice on their device keeps the form light even when the Dark Mode setting is on (#145).
- Inside Site PWA's app, the form takes the app's accent and corners, as Free Form Certificate's screens do; the light theme's buttons, links and focus follow the app's colour over the Design tab's, and the dark theme keeps the form's own palette (#147).

## [1.5.1] (2026-11-08) — `77c9126`

### Changed

- CI: Dependabot PRs opened against `main` (security updates, which ignore `target-branch`) are moved to `develop` before auto-merge is turned on, so none merges into production unreleased (#124).
- Tests: a snapshot freezes the signature markup each model renders, one tag per line, so a moved cell or a dropped inline style shows up as a diff (#122).

### Security

- Dev toolchain: `minimatch` is forced to `^11.0.1` through `overrides` and `fast-uri` moves to 3.1.9, clearing four moderate Dependabot alerts; nothing that ships changes (#120).
- Dev toolchain: `undici` moves to 8.12.3 (a moderate Dependabot alert); the update merged straight to `main` and was brought back to `develop`. Nothing that ships changes (#117).

## [1.5.0] (2026-10-19) — `cd89271`

### Added

- **Dark mode follows Free Form Certificate when it is active** (#106). Its `dark_mode` setting applies to the settings screen and the form; the local field is shown disabled with "Controlled by Free Form Certificate", and saving keeps its stored value. Without that plugin nothing changes.
- **The form explains how to install the signature in the client the address's domain uses** (#107). A collapsed section under the generator shows Outlook (web, new and classic for Windows) for `@sme` and Gmail for `@edu`, nothing for other domains, and follows the domain as it changes. General → Install instructions maps each domain to Outlook, Gmail or None.

### Changed

- **Buttons and icons follow Free Form Certificate's families** (#106). Every button is an `.esg-btn` of one category (primary, neutral, create, caution, danger) with an icon from the plugin's own registry, in admin, the shortcode and the standalone HTML; core's `.button` classes are gone. `Admin\Icons` is now `Icons`.

## [1.4.0] (2026-10-13) — `827fddf`

### Added

- **The plugin has an icon on Dashboard → Updates and in the plugin list** (#80). An envelope over a signature stroke, white on purple, replaces WordPress's grey placeholder, read from the installed copy. `assets/img/brand/` also ships black, white, dark-screen and no-background variants, each as SVG and as 128 px and 256 px PNG.
- **"View details" shows a banner, the readme's tabs and screenshots in place, in Portuguese too** (#83, #85). Description, Installation, FAQ, Screenshots and Other notes come from the offered release's `readme.txt` (or `languages/readme-pt_BR.txt` for a pt_BR viewer), the changelog renders its Markdown, and a screenshot opens in an overlay with arrows, swipe and zoom.

### Changed

- **The translation files are checked against each other, and the compiler writes WP-CLI's shape** (#88, #87, #90). `bin/po-to-l10n.php`, `bin/po-catalogue.php` and a test share one `.po` reader; CI fails when the `.po`, `.mo` and `.l10n.php` disagree, the `.l10n.php` matches `wp i18n make-php` byte for byte, and a readme change carries its pt_BR copy in the same PR.
- **CSS and JS ship minified, and the off-screen copies use a class** (#94). `npm run build` writes `.min` files, loaded unless `SCRIPT_DEBUG` is on, and CI fails when one is stale. The clipboard copy and the PNG stage take `.esg-offscreen` instead of inline styles.
- **The form looks like Free Form Certificate's** (#98). The same type scale, field and button measures and card, the main action at full width, and the theme's font by default; the Design tab offers the theme's, the plugin's system font or Arial.

### Fixed

- **Dark mode reaches what the browser paints itself** (#92). The settings screen declares `color-scheme: dark`, so scrollbars and native pickers stop painting light, and link-styled buttons read the palette.
- **Dark Mode reaches the form on the site** (#96). The shortcode loads the theme switch and the form gets its own dark palette; the Design tab's colours apply to the light look only, the preview and the PNG stay white, and the standalone HTML follows the operating system.


## [1.3.0] (2026-10-12) — `dce0461`

The licence moves to AGPLv3 or later. The rest is the release process catching up with Free Form Certificate: CI tests the declared WordPress floor, both coverage floors rise to 90%, Dependabot's minor updates merge on their own, and every workflow runs with a read-only token. Nothing changes in what the plugin does.

### Changed

- ⚠ **The licence is now AGPLv3 or later** (#73). Reuse and forks stay free; a modified copy offered as a network service must now publish its source too. Releases already published stay GPLv3, and a test holds every declaration of the licence together.
- **CI tests the declared WordPress floor, and both coverage floors rise to 90%** (#67). The functional suite also runs on WordPress 6.8, and `composer.json` pins the PHP platform to 8.3.
- **The generator's copy and download paths are tested** (#66): the Clipboard API and its fallback, a refused copy, and the image download when drawing fails. JS line coverage rose from 86.3% to 94.1%.
- **Dependabot's patch and minor updates merge on their own** (#70). Required checks still gate the merge; majors stay manual.

### Security

- **CI jobs run with a read-only token, and form ids no longer use `Math.random()`** (#75). Both close CodeQL alerts.

## [1.2.0] (2026-10-12) — `d888d8f`

The settings screen takes Free Form Certificate's look: its colours, icons and documentation navigation, and a dark mode; a cleared number now keeps its default.

### Added

- **Dark mode for the settings screen** (#59). A Dark Mode setting on the General tab (Off, On, or Auto to follow the operating system) turns this screen dark with Free Form Certificate's dark palette, saves as soon as it changes and repaints at once. The form on the site keeps its own look.

### Changed

- **CI holds coverage floors and two new guards** (#55). PHP line coverage (unit and functional suites merged) and JS line coverage now have floors. Tests check the Upgrade Notice against the Stable tag, and require every PHPCS or PHPStan suppression to name its rule and give a reason. The admin script's tests now count toward coverage.
- **The documentation's contents stays in view on a wide screen** (#56). From 1100px wide, the Contents box is a column beside the topics that stays put while they scroll; narrower, it stays above them. The credits line moves below the topics, and a topic opened from the contents lands just below the admin bar.
- **The documentation's navigation matches Free Form Certificate's** (#57). The Contents box is now Quick Navigation: a search box that filters the topics and their cards, and one bordered row per topic with its icon, filled with the admin colour on hover.
- **The settings screen takes Free Form Certificate's colours and icons** (#58). Its colours come from one palette with Free Form Certificate's light values: the accent is its blue rather than the admin colour scheme's, and borders are darker (3:1 against white). The Design tab and its topic use its palette icon, and the chart icon is its drawing.

### Fixed

- **A cleared number field keeps its default** (#55). Emptying the form width, logo width, space above, image quality or rounded corners stored the lowest value; it now means "not set".

## [1.1.0] (2026-10-11) — `e540c1c`

The form gets clearer errors and a sturdier email field, and the plugin gains optional analytics and a design of its own; the standalone page gets a stable address.

### Added

- **The latest standalone generator has a stable address** (#48). Each release publishes its HTML on GitHub Pages at https://rpgmem.github.io/email-signature-generator/, for a link or an `<iframe>`, byte-for-byte the file the release offers.
- **Optional Google Analytics** (#50). Off by default; switched on with a GA4 measurement ID, pages with the form load Google's tag and record when a signature is generated, copied or downloaded, with only the model and the image format. Nothing typed is ever sent.
- **A Design tab for the form's colours, corners and font** (#51). Off by default; switched on, five colours, the corner radius and the theme's font reach the form, and colour pairs below WCAG's 4.5:1 are saved with a warning. The signature and the standalone HTML keep their own look.

### Changed

- **Each field shows its own error, and the form says what stays private** (#47). A message sits under its field and is read with it; the box above the buttons only says to check the marked fields, and sending the form focuses the first one. The form always says nothing typed is sent to the site.

### Fixed

- **The split email field keeps the domain whole and the typed part usable** (#46). The domain stays on one line at its own width, the part before the "@" never gets narrower than 14 characters, and the domain moves under the field when the form's column is narrow, not only on a small screen.
- **The form's lists no longer look disabled** (#47). Selects paint like the text fields; a locked one keeps the disabled look.

## [1.0.0] (2026-10-11) — `4797e9c`

The signature page becomes a WordPress plugin: a form placed with a shortcode, set up from the admin, and a standalone HTML file published beside it on every release.

### Added

- **A WordPress plugin with a shortcode** (#1, #3). `[email_signature]` places the form on any page, and `models="…"` narrows and orders the models it offers. The signature is built in the visitor's browser, so nothing typed reaches the site.
- **A standalone HTML file on every release** (#3). `email-signature-generator-X.Y.Z.html` is one self-contained page in Brazilian Portuguese, built from the plugin's own sources at the release tag, so the two cannot drift apart.
- **Settings → Email Signature** (#4, #9, #10, #26, #37, #39). Vertical tabs with icons and boxed sections, as in Free Form Certificate: General, Layout, Downloaded image, Units, Fields and Documentation. Switches save the moment they are flipped. General opens with the shortcode and a Copy button; Documentation explains every setting and credits the author.
- **Who can use the form and which addresses it takes** (#4, #24, #25). The models offered and whether only logged-in users see the form. Email domains on a switch: on, the person types the part before the "@" beside a fixed domain or a list of them; off, any valid address except an editable list of placeholder and throwaway domains.
- **Units** (#17, #18, #19, #20, #26). A table of names and unique acronyms, with the one the form starts on. The form offers them as a list, and the signature prints "Name / ACRONYM" or adds the acronym to the department or school.
- **Per-field control** (#4, #30, #32). For every field of every model: the label the form shows, a default, and whether it is required, locked to that default, or printed in capitals.
- **Layout** (#4, #16, #28, #34). A logo from the media library, with its width and alternative text (the bundled one by default, and as fallback); the space above the signature; and how wide the form gets on the page.
- **How the image is offered** (#8, #11, #12, #15). The download can be turned off, leaving only Copy HTML, or offered with a note recommending it. PNG by default, JPG with its quality, and 1× to 3× resolution.
- **Help while filling in the form** (#23, #28, #29, #31). Phone numbers format themselves and become `tel:` links, a preview shows the signature in dark mode, and a collapsed section explains how to add it in Outlook, Gmail and on a phone.
- **Remember what was typed** (#31, #33, #35). Off by default. When on, each browser keeps its person's last model and values for 60 minutes after the signature was last generated, with a link to forget them at once; a field left empty does not hide a default set later.
- **Updates from GitHub Releases** (#5). WordPress offers new versions on its normal update screen and checks each zip's SHA-256 before installing it.
- **Brazilian Portuguese** (#3, #4, #5). Every string of the form, the signature, the settings and the updater.
- **Release packaging, CI and a testes deploy** (#2, #21, #22, #38). Each tag publishes the zip, the standalone HTML and the notes; every PR runs PHPUnit (also against a real WordPress), Vitest, PHPStan, PHPCS, ESLint and Stylelint; `develop` deploys to the testes site. Asset URLs carry the file time, so a deploy reaches the browser at once, and the HTML-only history is versioned 0.1.0–0.3.0.
- **README and readme.txt cover every setting, with screenshots** (#36), and a privacy section on what a browser keeps and for how long.

### Changed

- **Example values are placeholders, and errors show beside the form** (#3). The page pre-filled examples its own validation refused, and reported errors one `alert()` at a time; now hints are hints, and every error is listed above the buttons and marks its field.
- **Copy HTML is the recommended way** (#3, #12, #14, #15). It copies rich text and HTML through the Clipboard API, its button is the filled one, and the form says why. Copy and download appear only once a signature is generated, and hide again when a field changes.
- **A cleaner signature** (#4, #13, #30). The name is bold inline, which every email client keeps; the divider is as tall as the logo; and capitals are written into the text instead of forced by CSS, so turning them off works.

### Removed

- **`assinatura.html` left the repository** (#3). The release build produces the standalone file from the plugin's sources.

### Security

- **Typed values are escaped in the signature** (#3). The page inserted them as they were, so a copied signature could carry markup or script someone typed. A link must be `http` or `https`.
- **The logo and html2canvas are bundled** (#3). The logo was hotlinked from a third-party site and html2canvas came from a CDN; both now ship with the plugin, html2canvas byte-identical to its 1.4.1 release.

## [0.3.0] (2025-06-24) — `de27b69`

The last version of the single page, `assinatura.html`, before it became a plugin.

### Changed

- **The regional office is picked from a list.** The department or school building model chose among the thirteen regional education offices and the Municipal Department of Education, labelled "Regional ou Central", instead of typing the office's name.
- **School staff print their role too.** The role line, until then only in the regional office model, is printed in the school model's signature as well.
- **"Full name" in both staff models.** The regional office model's name field and its message say "Nome Completo", as the school model's did.

## [0.2.0] (2025-06-24) — `b0788a4`

### Added

- **A third model, for a department or a school building.** It signs as the place rather than a person: the department or school, its email and phones, its regional office, address, postal code and links.

### Changed

- **The models are named for who uses them:** "Servidores - DRE" and "Servidores - Escola" instead of "Assinatura DRE" and "Assinatura Escola".

## [0.1.1] (2025-05-27) — `82f675e`

### Changed

- **Phone numbers are checked in one format for both models:** `55 XX XXXX-XXXX` or `55 XX XXXXX-XXXX`, optionally a second number after " | ". The school model accepted one number before.

## [0.1.0] (2025-05-21) — `ff0d5cb`

### Added

- **The first signature page,** one file, `assinatura.html`, with two models: a regional office (DRE) signature and a school signature. Each had its own fields with SME-SP defaults, checks on the name, role or department, email and phone, a preview, "Copiar HTML" for Outlook and "Baixar Imagem", a JPG drawn by html2canvas loaded from a CDN. The logo was linked from the DRE São Miguel site.

These four versions were never tagged at the time: their numbers, dates and commits were assigned afterwards from the repository's history (#38).
