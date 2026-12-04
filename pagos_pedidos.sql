-- Ejecutar después de pedidos.sql.
begin;

alter table public.ferre_orders
  add column if not exists payment_method text
    check (payment_method in ('tarjeta', 'yape', 'plin', 'coordinado')),
  add column if not exists payment_status text generated always as (
    case when payment_method in ('tarjeta', 'yape', 'plin') then 'simulado_aprobado' else 'por_coordinar' end
  ) stored,
  add column if not exists payment_reference text generated always as (
    case when payment_method in ('tarjeta', 'yape', 'plin') then 'SIM-FMX-' || id::text end
  ) stored;

create or replace function public.ferre_checkout_order(
  p_request uuid, p_cart_version bigint, p_fingerprint text, p_delivery text,
  p_name text, p_phone text, p_address text, p_city text, p_address_reference text,
  p_payment_method text
)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  account uuid := auth.uid();
  placed public.ferre_orders%rowtype;
begin
  if account is null then raise exception 'Inicia sesión para registrar un pedido.'; end if;
  if p_payment_method is null or p_payment_method not in ('tarjeta', 'yape', 'plin', 'coordinado') then
    raise exception 'Selecciona una forma de pago válida.';
  end if;

  -- El bloqueo del carrito serializa la confirmación y sus reintentos.
  perform 1 from public.ferre_carts where user_id = account for update;
  select * into placed from public.ferre_orders where user_id = account and request_id = p_request;
  if not found then
    perform public.ferre_place_order(p_request, p_cart_version, p_fingerprint, p_delivery,
      p_name, p_phone, p_address, p_city, p_address_reference);
    update public.ferre_orders set payment_method = p_payment_method
    where user_id = account and request_id = p_request returning * into strict placed;
  end if;

  return jsonb_build_object(
    'reference', placed.reference, 'total', placed.total, 'payment_method', placed.payment_method,
    'payment_status', placed.payment_status, 'payment_reference', placed.payment_reference
  );
end;
$$;

revoke all on function public.ferre_checkout_order(uuid, bigint, text, text, text, text, text, text, text, text)
  from public, anon, authenticated;
grant execute on function public.ferre_checkout_order(uuid, bigint, text, text, text, text, text, text, text, text)
  to authenticated;

notify pgrst, 'reload schema';
commit;
