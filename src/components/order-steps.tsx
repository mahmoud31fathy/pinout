import { STATUS_LABELS, type OrderStatus } from "@/lib/constants";

const steps = ["pending", "confirmed", "shipped", "delivered"] as const;

export function OrderSteps({ status }: { status: OrderStatus }) {
  if (status === "cancelled") return <p className="border-2 border-signal px-4 py-3 text-lg font-semibold text-signal">This order was cancelled and its parts went back into stock.</p>;
  const current = steps.indexOf(status);
  return (
    <ol className="grid sm:grid-cols-4">
      {steps.map((step, index) => (
        <li key={step} aria-current={index === current ? "step" : undefined}
          className={`border-l-4 py-2 pl-4 sm:border-l-0 sm:border-t-4 sm:pl-0 sm:pr-4 sm:pt-3 ${index <= current ? "border-ink" : "border-rule text-soft"} ${index === current ? "font-bold" : ""}`}>
          {STATUS_LABELS[step]}
        </li>
      ))}
    </ol>
  );
}
