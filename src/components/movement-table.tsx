import { formatTime } from "@/lib/dates";
import type { Movement } from "@/lib/types";

const reasons: Record<Movement["reason"], string> = { received: "Received", sale: "Sold", order_cancelled: "Order cancelled", correction: "Correction" };

export function MovementTable({ movements, showPart }: { movements: Movement[]; showPart?: boolean }) {
  if (!movements.length) return <p>No stock has moved yet.</p>;
  return (
    <div className="overflow-x-auto">
      <table className="sheet min-w-[34rem]">
        <thead><tr><th>When</th>{showPart && <th>Part</th>}<th className="num">Change</th><th className="pl-6">Reason</th><th>Note</th></tr></thead>
        <tbody>
          {movements.map((m) => (
            <tr key={m.id}>
              <td className="narrow whitespace-nowrap !py-2">{formatTime(m.createdAt)}</td>
              {showPart && <td className="!py-2">{m.productName}</td>}
              <td className="num !py-2 font-semibold">{m.change > 0 ? `+${m.change}` : `−${-m.change}`}</td>
              <td className="!py-2 pl-6">{reasons[m.reason]}</td>
              <td className="!py-2 text-soft">{m.orderNumber ? `Order ${m.orderNumber}` : m.note}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
