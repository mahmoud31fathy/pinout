export const DRAWINGS = [
  "generic", "devboard", "miniboard", "grille", "probe", "fork", "gas", "ultrasonic", "radio", "antenna",
  "oled", "lcd", "relay", "relay4", "buzzer", "servo", "buck", "adapter", "resistor", "capacitor", "wire", "breadboard",
] as const;
export type Drawing = (typeof DRAWINGS)[number];

export const ORDER_STATUSES = ["pending", "confirmed", "shipped", "delivered", "cancelled"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "Waiting for confirmation",
  confirmed: "Confirmed",
  shipped: "On its way",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

/** Which statuses an order can move to next. Delivered and cancelled are final. */
export const NEXT_STATUSES: Record<OrderStatus, readonly OrderStatus[]> = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["shipped", "cancelled"],
  shipped: ["delivered"],
  delivered: [],
  cancelled: [],
};

export const DELIVERY_NOTE = "Pay in cash when the order arrives.";
