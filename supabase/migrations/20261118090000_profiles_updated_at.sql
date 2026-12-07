-- profiles.updated_at hiç güncellenmiyordu: kolon yalnızca DEFAULT now() ile doluyor,
-- profil düzenlendiğinde eski değerde kalıyordu. İstemciyi güvenmek yerine veritabanında
-- tetikleyici ile dolduruyoruz (yönetim panelinden yapılan güncellemeler de kapsansın).
create or replace function public.set_profile_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row
  execute function public.set_profile_updated_at();
