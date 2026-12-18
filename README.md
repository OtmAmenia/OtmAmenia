# OTM Amenia Christmas Retreat 2026

A responsive retreat information site built with HTML, CSS, and vanilla JavaScript. Its navy-to-blue winter theme follows the new official poster and includes the official Eastern Time schedule, automatic time-zone conversion, countdown, announcements, and organizer integrations.

## Files

- `index.html` — page structure and retreat sections.
- `style.css` — colors, layout, and responsive styling.
- `script.js` — schedule data, conversion logic, countdown, and UI behavior.
- `comments.js` — public comments, Supabase Auth organizer sign-in, and deletion UI.
- `serve-local.js` — dependency-free local preview server.
- `config.js` — organizer-editable public text, Supabase project URL/publishable key, and protected Zoom destination.
- `supabase/schema.sql` — comments tables, grants, and RLS policies.
- `assets/retreat-poster.png` — new official poster and primary visual reference.
- `assets/otm-logo-transparent.png` — official transparent OTM logo used in the header and hero and as the source for the browser and mobile icons.
- `assets/favicon.png` and `assets/apple-touch-icon.png` — square transparent icon files proportionally padded from the official logo for browser and mobile icon slots.

## Preview on your computer

Run the local preview server from this folder:

```sh
cd otm-christmas-retreat
node serve-local.js
```

Open `http://127.0.0.1:8000` in a browser. Stop the server with **Ctrl+C**. No package install or build step is required; the browser loads Supabase JS v2 from jsDelivr.

## Publish with GitHub Pages

This project is prepared for the existing `otm-christmas-retreat` repository. Its local assets and scripts use relative paths, so they work from the repository root at the usual project-site address, `https://<OWNER>.github.io/otm-christmas-retreat/`. Replace `<OWNER>` with the GitHub account or organization that owns the repository. No build step or generated `dist/` folder is required.

1. Open the existing `otm-christmas-retreat` repository and check its current files and Pages settings. Keep any unrelated repository files; the site files belong at the repository root, with `index.html` directly at that level.
2. Add or update the site files listed in the **Files** section below. Review the changes before committing; do not remove unrelated files.
3. In the repository, open **Settings → Pages**. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/ (root)`, and save if Pages is not already configured that way.
4. After the changes are committed and pushed, wait for the Pages deployment to finish. GitHub shows the published address in **Settings → Pages**.
5. In Supabase **Authentication → URL Configuration**, set **Site URL** to the published site URL and include that exact URL in **Redirect URLs**. For the standard project site, it is `https://<OWNER>.github.io/otm-christmas-retreat/`. If you use a custom domain, use that instead. The comments password sign-in itself does not need a redirect, but Auth email links do.
6. Open the published address on desktop and mobile and repeat the local checks below. Publish only after your local review and approval.

GitHub Pages is static hosting. Anyone can read the published HTML, CSS, JavaScript, and image files. Do not put confidential information in this repository.

## Update retreat content

Open `config.js` in a text editor to change the welcome message, flyer path, logo path, Supabase project URL and publishable key, protected Zoom information page URL, and announcements. Keep the double quotes around text and commas between list items. Announcements are the `label` and `text` entries in the `announcements` list.

The official `assets/otm-logo-transparent.png` is shared by the top navigation and hero, with its original proportions preserved using `object-fit: contain`. The transparent `assets/favicon.png` and `assets/apple-touch-icon.png` retain the complete logo proportionally inside square canvases for browser and mobile icon slots. They were made from the existing transparent logo; the original header and hero logo file is unchanged. To replace the logo later, add the new image to `assets/`, update `logoPath` in `config.js`, and regenerate/update the icon files and links in `index.html`.

The Theme section includes the full Philippians 2:5–8 passage in a responsive blue panel.

The supplied `assets/retreat-poster.png` is used in the poster preview and view/download links. To replace it, add the new image to the project and update `flyerPath` in `config.js`.

To update the schedule, edit the `SCHEDULE` list near the top of `script.js`. Use 24-hour clock strings (`"09:15"`) for `start` and `end`, and keep the official activity names accurate. The date is set once in `RETREAT_DATE`; the source time zone is `America/New_York`. The converter uses `Intl.DateTimeFormat` and IANA zones rather than a fixed offset, so it accounts for daylight-saving rules and local date changes.

## Supabase public comments and organizer moderation

The project URL and **publishable** key you provided are configured in `config.js`. The URL is normalized to the project base URL (`https://fnilnpmmorqvcxeclhhq.supabase.co`); the `/rest/v1/` suffix is not included because `supabase-js` constructs the REST endpoint itself. Publishable keys are designed for browser use and are safe only when paired with correct RLS and least-privilege grants. This site contains no Supabase secret or service-role key. Supabase confirms publishable keys are safe to expose while secret/service-role keys bypass RLS and must never be sent to the browser ([key security guide](https://supabase.com/docs/guides/database/secure-data)).

### One-time Supabase setup (manual)

1. In the Supabase Dashboard for project `fnilnpmmorqvcxeclhhq`, open **SQL Editor → New query**. Paste and run the complete contents of `supabase/schema.sql`. This creates `retreat_comments` and `retreat_comment_organizers`, enables RLS, and grants only public read/insert plus organizer-authorized delete. There is no update policy or public delete grant.
2. Open **Authentication → Sign In / Providers** (or the current Auth settings area) and ensure Email/password sign-in is enabled. Turn **Allow new users to sign up** off. Anonymous visitors do not need Supabase Auth accounts to post comments; they use the database `anon` role. Only organizer accounts you create in the dashboard should be able to sign in.
3. In **Authentication → Users**, create/invite the organizer account. Do not add a public sign-up form to the site.
4. In **SQL Editor**, authorize exactly the intended organizer user by inserting that account into the private allowlist. Replace the email below with the organizer account’s email, then run:

   ```sql
   insert into public.retreat_comment_organizers (user_id)
   select id
   from auth.users
   where lower(email) = lower('organizer@example.org');
   ```

   Confirm it inserted one row. If it inserts zero, check that the account exists and the email is exact. The schema enforces a single organizer row, and the browser cannot add or change it. Do not put authorization in user-editable metadata; the RLS policy checks the protected table.
5. If you use invite/confirmation emails, set **Authentication → URL Configuration → Site URL** to the published site and add its exact origin to allowed redirect URLs.
6. Follow the local testing checklist below. Publish only after you have tested and approved the site.

The only project values needed in the public page are the Project URL and publishable key, already added to `config.js`. The remaining organizer-specific value is the authorized Supabase Auth user, which you select in SQL by its email in step 4; you do not need to send me its password or any secret key. The organizer account must be created manually in the Supabase Dashboard and its user must be added to the allowlist.

### Comment privacy and spam controls

Names and comment text are public and readable by anyone. The form does not ask for an email. Visitors are reminded not to post private information. Input lengths and trimmed values are checked in both JavaScript and PostgreSQL; database column grants prevent clients from changing the comment ID or timestamp. Comment text is rendered as text, not HTML.

The form also uses a honeypot, a short minimum completion time, and a per-browser cooldown to reduce simple spam and accidental repeats. These browser checks can be bypassed and are not a server-side rate limit. If spam becomes a problem, add a server-verified CAPTCHA/rate-limit endpoint (for example, a Supabase Edge Function) before permitting anonymous inserts; never put its verification secret in `config.js`.

Useful Supabase references: [JavaScript CDN installation](https://supabase.com/docs/reference/javascript/installing), [password sign-in](https://supabase.com/docs/reference/javascript/auth-signinwithpassword), and [Auth configuration, including disabling sign-ups](https://supabase.com/docs/guides/auth/general-configuration).

### Key safety

`config.js` is public on GitHub Pages. It contains only the public Project URL and publishable key. Never paste an `sb_secret_…` key, legacy `service_role` key, database password, or organizer password into any website file. Supabase RLS, table grants, and the organizer allowlist enforce permissions regardless of what controls a visitor edits in their browser. Supabase’s guidance is to enable RLS and grant only required operations ([RLS guide](https://supabase.com/docs/guides/database/postgres/row-level-security)).

## Local testing checklist

Start the local server as described above. Do not deploy during this review.

1. Open the local site in a signed-out browser window. Confirm the page loads without missing assets and the comments feed either loads from Supabase or reports a clear setup/network error.
2. Submit a harmless test comment using a display name. Confirm it appears in the public feed with a date, then reload and confirm it remains visible. This creates a public row in your Supabase project; delete it after testing if you do not want to keep it.
3. Try an empty display name, an empty/one-character comment, and a comment over the 800-character limit. Each should be rejected. Check the privacy reminder, honeypot behavior, loading message, success message, and 20-second repeat cooldown.
4. Expand **Organizer sign in** and sign in with the organizer account that is in `retreat_comment_organizers`. Confirm access is verified and delete controls appear. Delete the test comment and confirm it disappears after refresh.
5. Sign out and reload. Confirm delete controls disappear. If you have a separate non-organizer Auth user, sign in with it: it must not receive delete controls. The SQL table grants/RLS must still deny direct `DELETE` from anon and non-organizer authenticated roles.
6. Test the schedule, countdown, navigation, announcements, poster, and protected Zoom placeholder. Choose Pacific and Japan time zones to check conversion and date rollover.
7. Resize the browser to desktop, tablet, and phone widths. Confirm the comment form and feed stack cleanly, inputs/buttons fit the viewport, and keyboard focus is visible.
8. Search public files for passwords, `sb_secret_` keys, `service_role` keys, database passwords, and real Zoom credentials. None should be present.

The project URL/key, HTML, JavaScript, and posters are public in this static site by design. The tests involving a public post and organizer login must be completed by you in this local browser because the post becomes public and your organizer password should never be shared.

## Protect Zoom information (important)

There is no password gate in this site. A JavaScript-only password prompt would be bypassable and would expose the protected files. The Zoom meeting URL and password must remain off GitHub and out of every public site setting.

Use a **separate private page or application** for Zoom details and put Cloudflare Access in front of it:

1. Have a domain that is active in Cloudflare. Cloudflare Access public-hostname applications require a domain/hostname configured through Cloudflare; GitHub's `github.io` hostname is not a domain you control and cannot be protected this way.
2. Host a small private Zoom-details page on a separate hostname (for example, `retreat-private.example.org`) or another suitable private application. Put the actual meeting URL and any passcode only in that protected page's content/configuration.
3. In Cloudflare Zero Trust, add a **Self-hosted** Access application for the private hostname. Create an **Allow** policy for the approved participants (prefer named email addresses or a tightly controlled identity group). Access denies users who do not match an allow policy.
4. Choose the sign-in identity provider and test from a signed-out/private browser. Verify that an unauthorized visitor cannot see the page or meeting details.
5. Paste only the protected page's URL (not the Zoom meeting URL) into `protectedZoomInfoUrl` in `config.js`. That URL is public, but the page behind it must enforce the Access policy.
6. If deploying that private page on Cloudflare Pages, protect its Pages hostname and ensure there is no unprotected `pages.dev` route that bypasses the policy. Cloudflare documents Access controls for Pages preview and `pages.dev` hostnames; verify the production path as well.

Cloudflare's Access public-hostname setup requires an active Cloudflare-managed or supported partial-setup domain. That means a custom domain is required; Cloudflare Access cannot turn the standard GitHub Pages URL into a private site. A custom domain and the separate private page are organizer setup requirements. Keep the public information site on GitHub Pages if desired, or host the whole experience on a Cloudflare service when you need Access at the front door. Do not publish a Zoom URL in `config.js`, HTML, or the repository history.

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
- Run the SQL in `supabase/schema.sql`, then test anonymous comment submission and organizer-only deletion.
- Configure and test Cloudflare Access before adding the protected Zoom page URL.
- Search the repository for actual Zoom meeting URLs, passcodes, passwords, and Supabase secret/service-role keys. None should be present.
- Check the published project-site address on a phone and desktop browser.
