-- Helper RPC to return other_contact only when accepted or completed.
-- Non-breaking: keeps column select intact until app stops selecting sender_contact directly.
create function public.get_swap_contacts(swap_ids uuid[])
returns table (swap_id uuid, other_contact text)
language sql stable security definer set search_path = '' as $$
  select
    s.id as swap_id,
    case
      when s.status in ('accepted', 'completed') and s.sender_id = (select auth.uid())
        then s.receiver_contact
      when s.status in ('accepted', 'completed') and s.receiver_id = (select auth.uid())
        then s.sender_contact
      else null
    end as other_contact
  from public.swaps s
  where (select auth.uid()) is not null
    and s.id = any(coalesce(swap_ids, '{}'::uuid[]))
    and (s.sender_id = (select auth.uid()) or s.receiver_id = (select auth.uid()));
$$;
revoke execute on function public.get_swap_contacts(uuid[]) from public, anon;
grant execute on function public.get_swap_contacts(uuid[]) to authenticated;
