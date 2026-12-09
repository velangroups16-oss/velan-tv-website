# VELAN OTT — Separate Vercel Project

This project is independent inside \`velan-ott/\`. It does not replace the existing website. Create a **new Vercel project** from the same GitHub repository and set Root Directory to \`velan-ott\`.

## Application workflow
Each of the six category cards opens its own application form. Required: name, age, phone, location, email, consent, and 10–15 photos. The owner’s Google Drive account is authorized once; applicant submissions are saved in the owner’s \`Velan OTT Applications/<applicant folder>/\` with all photos and \`application-details.json\`.

Images upload directly to Google Drive through resumable upload sessions. Vercel functions only create folders and short-lived upload URLs, so large image files do not pass through the serverless function.

## Google Cloud setup (use the owner’s 5TB Google account)
1. Sign in to https://console.cloud.google.com/ with the Google account that owns the 5TB Drive.
2. Create/select a Cloud project and enable **Google Drive API**.
3. Configure Google Auth Platform / OAuth consent screen. Add the owner as a test user while in Testing.
4. Create OAuth Client ID → **Web application**.
5. Add this exact Authorized redirect URI: \`https://YOUR-VERCEL-DOMAIN/api/google-callback\`.
6. Copy the Client ID and Client Secret. Never place the Client Secret in source code.

## Vercel Environment Variables
Add these in Vercel → Project → Settings → Environment Variables:
- \`GOOGLE_CLIENT_ID\` — OAuth Web Client ID
- \`GOOGLE_CLIENT_SECRET\` — OAuth Web Client Secret
- \`GOOGLE_REDIRECT_URI\` — \`https://YOUR-VERCEL-DOMAIN/api/google-callback\`
- \`GOOGLE_REFRESH_TOKEN\` — generated in the next step
- Optional \`GOOGLE_DRIVE_ROOT_FOLDER_ID\` — if you want an existing Drive folder as the parent; otherwise the app creates/finds \`Velan OTT Applications\`.

## Connect owner Drive once
After adding the first three variables and deploying, sign in to the owner Google account and open \`https://YOUR-VERCEL-DOMAIN/api/google-auth\`. Approve Drive file access. Copy the refresh token shown on the callback page and add it to Vercel as \`GOOGLE_REFRESH_TOKEN\`, then redeploy. Do not share this token or commit it to GitHub.

## Vercel deployment
- Import \`velangroups16-oss/velan-tv-website\` as a **new** Vercel project.
- Root Directory: \`velan-ott\`.
- Framework preset: Other. Build command: blank. Output directory: \`.\`.
- Deploy.

## Limits and safety
10–15 photos per application; each photo max 20MB; total max 150MB. The owner’s OAuth client secret and refresh token remain in Vercel environment variables. The integration uses the narrow \`drive.file\` scope. Test with sample images before opening publicly. If the OAuth consent screen remains in Testing, Google refresh tokens can expire after seven days; publish/configure the consent screen for ongoing use as required by Google.
