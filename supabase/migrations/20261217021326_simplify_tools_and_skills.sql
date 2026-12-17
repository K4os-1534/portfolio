-- Work cards and editors no longer collect either classification.
alter table public.tools drop column language;
alter table public.skills drop column tactic;
