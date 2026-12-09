# VELAN OTT — Multi-page Casting & Careers Portal

This is a standalone Vercel project inside velan-ott/. The redesign is maintained on design/velan-ott-multipage-preview and does not replace the existing production site.

## Experience architecture
- Home page with six opportunity categories.
- Category page → department subfolders → individual role detail page → application page.
- Client-side hash routes provide separate navigable pages without requiring a multi-page build system.
- Each role page presents its description, responsibilities, relevant skills and suggested tools before the applicant can open the form.
- Application form collects name, age, phone, location, email, 10–15 profile photos, optional work samples (up to 5 files), and an optional portfolio / Google Drive link.

## Google Drive integration
The existing Google OAuth flow is retained:
- api/google-auth.js
- api/google-callback.js
- Environment variables: GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REDIRECT_URI, GOOGLE_REFRESH_TOKEN
- Existing Drive root folder: Velan OTT Applications (or GOOGLE_DRIVE_ROOT_FOLDER_ID)

New upload structure:
Velan OTT Applications / Category / Department / Role / Applicant /
- Photos/
- Work Samples/
- application-details.json

Uploads use Google Drive resumable upload sessions. The browser sends files directly to Google Drive; the Vercel function creates the folder structure and short-lived upload URLs. OAuth secrets remain in Vercel Environment Variables and must never be committed to GitHub.

## Preview and deployment
- Preview branch: design/velan-ott-multipage-preview
- Vercel Root Directory: velan-ott
- Framework Preset: Other
- Build Command: blank
- Output Directory: .
- Do not deploy to Production until the design and form journey have been reviewed and approved.

## Upload limits
- Profile photos: 10–15 images; 20MB each; 150MB combined.
- Work samples: optional, up to 5 files; 150MB per file.
- Supported samples: video, image, audio and common document formats.
