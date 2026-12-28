-- 1. Revoke table-level SELECT on public.swaps and grant SELECT on every column
--    except sender_contact and receiver_contact.
revoke select on public.swaps from authenticated;
grant select (
  id,
  sender_id,
  receiver_id,
  teach_skill_id,
  learn_skill_id,
  message,
  status,
  created_at
) on public.swaps to authenticated;

-- 2. Null both contact fields in respond_to_swap()'s returned row
--    without changing the stored data.
create or replace function public.respond_to_swap(
  swap_id uuid,
  new_status public.swap_status,
  contact text default null
) returns public.swaps
language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := auth.uid();
  v_swap public.swaps;
  v_contact text := nullif(trim(coalesce(contact, '')), '');
begin
  if v_uid is null then
    raise exception 'Not authenticated' using errcode = '42501';
  end if;

  select * into v_swap
  from public.swaps s
  where s.id = respond_to_swap.swap_id
  for update;

  if not found or (v_swap.sender_id <> v_uid and v_swap.receiver_id <> v_uid) then
    raise exception 'Swap not found' using errcode = 'P0002';
  end if;

  if new_status = 'accepted' then
    if v_swap.status <> 'pending' then
      raise exception 'Only pending swaps can be accepted' using errcode = '22023';
    end if;
    if v_swap.receiver_id <> v_uid then
      raise exception 'Only the receiver can accept this swap' using errcode = '42501';
    end if;
    if v_contact is null or char_length(v_contact) > 200 then
      raise exception 'Contact detail (1-200 characters) is required to accept' using errcode = '22023';
    end if;

    update public.swaps s
    set status = 'accepted',
        receiver_contact = v_contact
    where s.id = v_swap.id
    returning * into v_swap;

  elsif new_status = 'declined' then
    if v_swap.status <> 'pending' then
      raise exception 'Only pending swaps can be declined' using errcode = '22023';
    end if;
    if v_swap.receiver_id <> v_uid then
      raise exception 'Only the receiver can decline this swap' using errcode = '42501';
    end if;

    update public.swaps s
    set status = 'declined'
    where s.id = v_swap.id
    returning * into v_swap;

  elsif new_status = 'completed' then
    if v_swap.status <> 'accepted' then
      raise exception 'Only accepted swaps can be completed' using errcode = '22023';
    end if;

    update public.swaps s
    set status = 'completed'
    where s.id = v_swap.id
    returning * into v_swap;

  else
    raise exception 'Invalid swap status transition' using errcode = '22023';
  end if;

  -- Never return raw contact columns directly from this RPC.
  -- Callers retrieve contacts via public.get_swap_contacts().
  v_swap.sender_contact := null;
  v_swap.receiver_contact := null;

  return v_swap;
end;
$$;
revoke execute on function public.respond_to_swap(uuid, public.swap_status, text) from public, anon;
grant execute on function public.respond_to_swap(uuid, public.swap_status, text) to authenticated;
