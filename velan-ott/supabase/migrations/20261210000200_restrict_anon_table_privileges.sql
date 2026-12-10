revoke all privileges on table
  public.ott_media_assets,
  public.ott_categories,
  public.ott_programs,
  public.ott_episodes,
  public.ott_home_sections,
  public.ott_site_settings
from anon, public;

grant select on table
  public.ott_media_assets,
  public.ott_categories,
  public.ott_programs,
  public.ott_episodes,
  public.ott_home_sections,
  public.ott_site_settings
to anon;

grant select, insert, update, delete on table
  public.ott_media_assets,
  public.ott_categories,
  public.ott_programs,
  public.ott_episodes,
  public.ott_home_sections,
  public.ott_site_settings
to authenticated;