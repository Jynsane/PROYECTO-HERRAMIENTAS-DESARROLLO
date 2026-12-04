-- Ejecutar después de database.sql en SQL Editor.
begin;

create table if not exists public.ferre_orders (
  id bigint generated always as identity primary key,
  reference text generated always as ('FMX-' || id::text) stored unique,
  user_id uuid references public.ferre_profiles(id) on delete set null,
  request_id uuid not null,
  customer_name text not null check (char_length(btrim(customer_name)) between 3 and 100),
  phone text not null check (phone ~ '^[+]?[0-9]{7,15}$'),
  delivery text not null check (delivery in ('pickup', 'delivery')),
  address text check (char_length(btrim(address)) between 1 and 250),
  city text check (char_length(btrim(city)) between 1 and 100),
  address_reference text check (char_length(btrim(address_reference)) between 1 and 250),
  subtotal numeric(16,2) not null check (subtotal > 0),
  shipping numeric(16,2) not null check (shipping >= 0),
  total numeric(16,2) generated always as (subtotal + shipping) stored,
  status text not null default 'pendiente'
    check (status in ('pendiente', 'en_preparacion', 'despachado', 'listo_para_retiro', 'entregado', 'cancelado')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, request_id),
  check ((delivery = 'delivery' and address is not null and city is not null)
    or (delivery = 'pickup' and address is null and city is null and address_reference is null)),
  check (status <> 'despachado' or delivery = 'delivery'),
  check (status <> 'listo_para_retiro' or delivery = 'pickup')
);
create index if not exists ferre_orders_owner_date_idx on public.ferre_orders (user_id, created_at desc, id desc);
create index if not exists ferre_orders_date_idx on public.ferre_orders (created_at desc, id desc);
create index if not exists ferre_orders_status_date_idx on public.ferre_orders (status, created_at desc, id desc);

create table if not exists public.ferre_order_items (
  order_id bigint not null references public.ferre_orders(id) on delete cascade,
  line integer check (line > 0),
  product_id integer references public.ferre_products(id) on delete set null,
  product_name text not null check (char_length(btrim(product_name)) between 1 and 200),
  unit_price numeric(12,2) not null check (unit_price > 0),
  quantity integer not null check (quantity between 1 and 9999),
  primary key (order_id, line)
);
create index if not exists ferre_order_items_product_idx on public.ferre_order_items (product_id);

alter table public.ferre_orders enable row level security;
alter table public.ferre_order_items enable row level security;
drop policy if exists ferre_orders_read on public.ferre_orders;
create policy ferre_orders_read on public.ferre_orders for select to authenticated
using (user_id = (select auth.uid()) or (select public.ferre_is_admin()));
drop policy if exists ferre_order_items_read on public.ferre_order_items;
create policy ferre_order_items_read on public.ferre_order_items for select to authenticated
using (exists (select 1 from public.ferre_orders o where o.id = order_id));

revoke all on public.ferre_orders, public.ferre_order_items from public, anon, authenticated;
revoke all on sequence public.ferre_orders_id_seq from public, anon, authenticated;
grant select on public.ferre_orders, public.ferre_order_items to authenticated;

create or replace function ferremax_private.order_quote(p_items jsonb, p_delivery text)
returns jsonb language plpgsql stable set search_path = '' as $$
declare
  items jsonb;
  subtotal numeric;
  shipping numeric;
begin
  if p_items is null or jsonb_array_length(p_items) = 0 then
    raise exception 'Agrega productos al carrito.';
  end if;
  if p_delivery is null or p_delivery not in ('pickup', 'delivery') then
    raise exception 'Selecciona una modalidad de entrega válida.';
  end if;
  select jsonb_agg(jsonb_build_object('product_id', p.id, 'product_name', p.name,
    'unit_price', p.price, 'quantity', i.quantity) order by p.id), sum(p.price * i.quantity)
  into items, subtotal
  from ferremax_private.cart_data(p_items) i
  join public.ferre_products p on p.id = i.id and p.active and p.kind = 'catalogo';
  if items is null or jsonb_array_length(items) <> jsonb_array_length(p_items) then
    raise exception 'Hay productos que ya no están disponibles. Revisa tu carrito.';
  end if;
  shipping := case when p_delivery = 'delivery' then 15 else 0 end;
  return jsonb_build_object('items', items, 'subtotal', subtotal, 'shipping', shipping,
    'total', subtotal + shipping, 'fingerprint', md5(items::text || ':' || p_delivery || ':' || shipping::text));
end;
$$;

create or replace function public.ferre_quote_order(p_delivery text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare cart public.ferre_carts%rowtype;
begin
  if auth.uid() is null then raise exception 'Inicia sesión para registrar un pedido.'; end if;
  select * into cart from public.ferre_carts where user_id = auth.uid();
  return ferremax_private.order_quote(cart.items, p_delivery) || jsonb_build_object('cart_version', cart.version);
end;
$$;

create or replace function public.ferre_place_order(
  p_request uuid, p_cart_version bigint, p_fingerprint text, p_delivery text,
  p_name text, p_phone text, p_address text, p_city text, p_address_reference text
)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  account uuid := auth.uid();
  cart public.ferre_carts%rowtype;
  placed public.ferre_orders%rowtype;
  quote jsonb;
begin
  if account is null or not exists (select 1 from public.ferre_profiles where id = account) then
    raise exception 'Inicia sesión para registrar un pedido.';
  end if;
  if p_request is null then raise exception 'Identificador de solicitud inválido.'; end if;
  select * into cart from public.ferre_carts where user_id = account for update;
  select * into placed from public.ferre_orders where user_id = account and request_id = p_request;
  if found then
    return jsonb_build_object('reference', placed.reference, 'total', placed.total);
  end if;
  if cart.version is null or cart.version is distinct from p_cart_version then
    raise exception using errcode = '40001', message = 'Cambió tu carrito. Revisa el resumen y vuelve a confirmar.';
  end if;
  quote := ferremax_private.order_quote(cart.items, p_delivery);
  if quote->>'fingerprint' is distinct from p_fingerprint then
    raise exception using errcode = '40001', message = 'Cambió el precio de un producto. Revisa el resumen actualizado.';
  end if;

  insert into public.ferre_orders (
    user_id, request_id, customer_name, phone, delivery, address, city, address_reference, subtotal, shipping
  ) values (
    account, p_request, btrim(p_name), regexp_replace(p_phone, '[[:space:]()-]', '', 'g'), p_delivery,
    case when p_delivery = 'delivery' then nullif(btrim(p_address), '') end,
    case when p_delivery = 'delivery' then nullif(btrim(p_city), '') end,
    case when p_delivery = 'delivery' then nullif(btrim(p_address_reference), '') end,
    (quote->>'subtotal')::numeric, (quote->>'shipping')::numeric
  ) returning * into placed;
  insert into public.ferre_order_items (order_id, line, product_id, product_name, unit_price, quantity)
  select placed.id, row_number() over (order by item.product_id), item.product_id,
    item.product_name, item.unit_price, item.quantity
  from jsonb_to_recordset(quote->'items') as item(product_id integer, product_name text, unit_price numeric, quantity integer);

  update public.ferre_carts set items = '[]', version = version + 1, updated_at = now() where user_id = account;
  return jsonb_build_object('reference', placed.reference, 'total', placed.total);
end;
$$;

create or replace function public.ferre_set_order_status(p_id bigint, p_expected text, p_next text)
returns void language plpgsql security definer set search_path = '' as $$
declare current_order public.ferre_orders%rowtype;
begin
  if not public.ferre_is_admin() then raise exception 'Acción reservada a administradores.'; end if;
  select * into current_order from public.ferre_orders where id = p_id for update;
  if not found then raise exception 'No se encontró el pedido.'; end if;
  if current_order.status is distinct from p_expected then
    raise exception using errcode = '40001', message = 'El estado del pedido cambió. Actualiza la lista.';
  end if;
  if p_next is null or not (
    (current_order.status = 'pendiente' and p_next in ('en_preparacion', 'cancelado'))
    or (current_order.status = 'en_preparacion' and (
      p_next = 'cancelado'
      or (current_order.delivery = 'delivery' and p_next = 'despachado')
      or (current_order.delivery = 'pickup' and p_next = 'listo_para_retiro')
    ))
    or (current_order.status in ('despachado', 'listo_para_retiro') and p_next = 'entregado')
  ) then raise exception 'Ese cambio de estado no está permitido.'; end if;

  update public.ferre_orders set status = p_next, updated_at = now() where id = p_id;
end;
$$;

revoke all on function ferremax_private.order_quote(jsonb, text) from public, anon, authenticated;
revoke all on function public.ferre_quote_order(text),
  public.ferre_place_order(uuid, bigint, text, text, text, text, text, text, text),
  public.ferre_set_order_status(bigint, text, text) from public, anon, authenticated;
grant execute on function public.ferre_quote_order(text),
  public.ferre_place_order(uuid, bigint, text, text, text, text, text, text, text),
  public.ferre_set_order_status(bigint, text, text) to authenticated;

notify pgrst, 'reload schema';
commit;
