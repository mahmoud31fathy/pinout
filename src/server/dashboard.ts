import "server-only";
import { sql } from "@/lib/db";
import type { Dashboard } from "@/lib/types";

/** Revenue counts every order that was not cancelled. */
export async function getDashboard(): Promise<Dashboard> {
  const [[totals], daily, topProducts] = await Promise.all([
    sql<Dashboard["totals"][]>`
      select
        (select count(*)::int from orders) as orders,
        (select count(*)::int from orders where status in ('pending', 'confirmed')) as "openOrders",
        (select count(*)::int from products where archived_at is null) as products,
        (select coalesce(sum(total_piastres), 0)::float8 from orders where status <> 'cancelled') as "revenuePiastres"`,
    sql<Dashboard["daily"]>`
      select to_char(d.day, 'YYYY-MM-DD') as day, count(o.id)::int as orders,
             coalesce(sum(o.total_piastres), 0)::float8 as "revenuePiastres"
      from generate_series((now() at time zone 'Africa/Cairo')::date - 13, (now() at time zone 'Africa/Cairo')::date, interval '1 day') as d(day)
      left join orders o on (o.created_at at time zone 'Africa/Cairo')::date = d.day::date and o.status <> 'cancelled'
      group by d.day order by d.day`,
    sql<Dashboard["topProducts"]>`
      select i.sku, max(i.name) as name, sum(i.quantity)::int as sold
      from order_items i join orders o on o.id = i.order_id
      where o.status <> 'cancelled' group by i.sku order by sold desc, i.sku limit 5`,
  ]);
  return { totals: totals!, daily: [...daily], topProducts: [...topProducts] };
}
