# VELAN OTT — Dynamic OTT platform

This folder is the standalone VELAN OTT application. Keep the repository-root website and `velan-tv-family/` untouched.

## Current implementation scope
- Public OTT catalogue backed by Supabase.
- Admin workspace at `/admin` for categories, programmes, episodes, media, homepage sections, and site settings.
- Supabase Auth for administrator sign-in.
- Published content is publicly readable; draft content and all mutations require the trusted `app_metadata.role = ott_admin` claim.
- Media files are stored outside GitHub. The first upload implementation will use Supabase Storage resumable (TUS) uploads and enforce the actual project/bucket limits before accepting files.

## Connected development services
- GitHub repository: `velangroups16-oss/velan-tv-website`
- GitHub working branch: `feature/velan-ott-dynamic-admin`
- Supabase development project: `velan-ott-dev` (`fxwnrbnkhpwrgvrnzvcv`)
- Vercel project: `velan-ott` (deployment not configured yet)

## Database
Apply migrations only to `velan-ott-dev` while developing. Do not run them against `velan-tv-app` or production until reviewed and explicitly approved.

The initial CMS schema is in `supabase/migrations/20261210000100_initial_ott_cms.sql`. All public-schema tables have RLS enabled. Before using the Data API, explicitly expose the required tables in Supabase Data API settings; new tables are not automatically exposed on current Supabase projects.

## Media uploads
Use TUS resumable uploads for files larger than 6 MB. Keep the TUS chunk size at 6 MiB as documented by Supabase. The upload cap must be checked against the active project's plan and Storage configuration; do not promise 1 GB uploads until verified. Never commit MP4 files or secrets to GitHub.
