-- Izinkan link custom (4-30 karakter: huruf kecil, angka, tanda hubung).
alter table public.pages drop constraint if exists pages_slug_check;
alter table public.pages add constraint pages_slug_check
  check (slug ~ '^([A-Za-z0-9]{10,64}|[a-z0-9][a-z0-9-]{2,28}[a-z0-9])$');
