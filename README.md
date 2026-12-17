# OTM Amenia Christmas Retreat 2026

A lightweight, responsive retreat information site built with HTML, CSS, and vanilla JavaScript. It uses the supplied flyer as its visual reference and includes the official Eastern Time schedule, automatic time-zone conversion, countdown, announcements, and clearly marked organizer integrations.

## Files

- `index.html` — page structure and retreat sections.
- `style.css` — colors, layout, and responsive styling.
- `script.js` — schedule data, conversion logic, countdown, and UI behavior.
- `config.js` — organizer-editable public text and integration URLs.
- `assets/images/official-flyer.png` — supplied retreat flyer.

## Preview on your computer

Open `index.html` in a browser. For the best local preview, run a simple static server from this folder (for example, `python3 -m http.server 8000`) and open `http://localhost:8000`. The site has no build step or package dependencies.

## Publish with GitHub Pages

1. Sign in to GitHub and create a new repository. A public repository is the simplest way to use GitHub Pages for free.
2. Upload the contents of this `otm-christmas-retreat` folder to the repository root. `index.html` must be at the root, not one folder below it.
3. In the repository, open **Settings → Pages**. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/ (root)`, and save.
4. Wait for the Pages deployment to finish. GitHub will show the published address in **Settings → Pages**. A project site typically uses `https://YOUR-USER.github.io/YOUR-REPOSITORY/`.
5. Open that address. The links use relative paths, so they work at the root and under a project-site path.

GitHub Pages is static hosting. Anyone can read the published HTML, CSS, JavaScript, and image files. Do not put confidential information in this repository.

## Update retreat content

Open `config.js` in a text editor to change the welcome message, flyer path, optional logo path, Google Form embed URL, protected Zoom information page URL, and announcements. Keep the double quotes around text and commas between list items. Announcements are the `label` and `text` entries in the `announcements` list.

The OTM logo was not included with the provided files, so the header shows a clearly marked `OTM` logo placeholder. Add a logo file under `assets/images/`, then set `logoPath` to its relative path, such as `assets/images/otm-logo.png`.

To replace the flyer, add the new image under `assets/images/` and update `flyerPath` in `config.js`. Both the preview and view/download links use that setting.

To update the schedule, edit the `SCHEDULE` list near the top of `script.js`. Use 24-hour clock strings (`"09:15"`) for `start` and `end`, and keep the official activity names accurate. The date is set once in `RETREAT_DATE`; the source time zone is `America/New_York`. The converter uses `Intl.DateTimeFormat` and IANA zones rather than a fixed offset, so it accounts for daylight-saving rules and local date changes.

## Connect private questions and comments

1. Create a Google Form for questions and comments, with the desired name, optional email, and question/comment fields.
2. In the form's settings, make sure responses are visible only to the retreat organizers. Do not enable public response summaries.
3. In Google Forms, choose **Send → Embed HTML** and copy the form URL from the iframe `src` attribute (the URL ending in `/viewform?embedded=true`).
4. Paste that URL into `googleFormEmbedUrl` in `config.js` and publish the updated files.
5. Submit a test response yourself and confirm it appears in the organizers' Google Form responses.

Until `googleFormEmbedUrl` is set, the website displays a setup notice and does not claim that a message was submitted. The embedded Google Form handles its own submission confirmation. Review Google's response-sharing settings before collecting participant messages.

## Protect Zoom information (important)

There is no password gate in this site. A JavaScript-only password prompt would be bypassable and would expose the protected files. The Zoom meeting URL and password must remain off GitHub and out of every public site setting.

Use a **separate private page or application** for Zoom details and put Cloudflare Access in front of it:

1. Have a domain that is active in Cloudflare. Cloudflare Access public-hostname applications require a domain/hostname configured through Cloudflare; GitHub's `github.io` hostname is not a domain you control and cannot be protected this way.
2. Host a small private Zoom-details page on a separate hostname (for example, `retreat-private.example.org`) or another suitable private application. Put the actual meeting URL and any passcode only in that protected page's content/configuration.
3. In Cloudflare Zero Trust, add a **Self-hosted** Access application for the private hostname. Create an **Allow** policy for the approved participants (prefer named email addresses or a tightly controlled identity group). Access denies users who do not match an allow policy.
4. Choose the sign-in identity provider and test from a signed-out/private browser. Verify that an unauthorized visitor cannot see the page or meeting details.
5. Paste only the protected page's URL (not the Zoom meeting URL) into `protectedZoomInfoUrl` in `config.js`. That URL is public, but the page behind it must enforce the Access policy.
6. If deploying that private page on Cloudflare Pages, protect its Pages hostname and ensure there is no unprotected `pages.dev` route that bypasses the policy. Cloudflare documents Access controls for Pages preview and `pages.dev` hostnames; verify the production path as well.

Cloudflare's Access public-hostname setup requires an active Cloudflare-managed or supported partial-setup domain. That means a custom domain is required; Cloudflare Access cannot turn the standard GitHub Pages URL into a private site. A custom domain and the separate private page are organizer setup requirements. Keep the public information site on GitHub Pages if desired, or host the whole experience on a Cloudflare service when you need Access at the front door. Do not publish a Zoom URL in `config.js`, HTML, a public Google Form, or the repository history.

Official setup references:

- [Cloudflare Access: publish a self-hosted application](https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/self-hosted-public-app/)
- [Cloudflare Access: choose an application type](https://developers.cloudflare.com/cloudflare-one/access-controls/applications/choose-application-type/)
- [Cloudflare Pages: custom domains and Pages hostnames](https://developers.cloudflare.com/pages/configuration/custom-domains/)
- [GitHub Pages: custom domain configuration](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site)

The Access configuration is not created by these static files: it must be set up and tested in the hosting account. The Zoom button remains disabled until the protected destination is configured.

## Change the Zoom destination

After the separate protected page is configured and tested, set `protectedZoomInfoUrl` in `config.js` to its URL. The public site links to that gated page; it never contains the meeting URL itself. If the protected destination is not ready, leave the setting blank and the Zoom button stays disabled.

## Before publishing

- Verify the displayed date, location, theme, flyer, and all schedule entries.
- Configure and test Google Forms if you want to collect responses.
- Configure and test Cloudflare Access before adding the protected Zoom page URL.
- Search the repository for actual Zoom meeting URLs, passcodes, passwords, and private credentials. None should be present.
- Check the published project-site address on a phone and desktop browser.
