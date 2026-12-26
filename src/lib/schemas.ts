import { z } from "zod";
import { DRAWINGS, ORDER_STATUSES } from "./constants";

const text = (label: string, min: number, max: number) =>
  z
    .string({ error: `Enter ${label}.` })
    .trim()
    .min(min, min === 1 ? `Enter ${label}.` : `Enter ${label} in full.`)
    .max(max, `Keep ${label} under ${max} characters.`);

const wholeNumber = (label: string, min: number, max: number, missing = `Enter the ${label} as a number.`) =>
  z
    .number({ error: missing })
    .int(`Use a whole number for ${label}.`)
    .min(min, `The lowest ${label} allowed is ${min}.`)
    .max(max, `The highest ${label} allowed is ${max}.`);

export const idSchema = z.uuid("This link is not valid.");

export const signUpSchema = z.object({
  fullName: text("your name", 1, 80),
  email: z.email("Enter an email address like name@example.com."),
  password: z.string().min(8, "Use at least 8 characters for the password.").max(72, "Keep the password under 72 characters."),
});

export const signInSchema = z.object({
  email: z.email("Enter an email address like name@example.com."),
  password: z.string().min(1, "Enter your password."),
});

export const productQuerySchema = z.object({
  search: z.string().trim().max(60).optional(),
  category: z.string().trim().max(40).optional(),
  inStock: z.enum(["true", "false"]).optional().transform((value) => value === "true"),
});

export const productSchema = z.object({
  sku: z
    .string({ error: "Enter a part number." })
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9-]{3,24}$/, "Use 3 to 24 letters, numbers or hyphens."),
  name: text("a name", 2, 80),
  description: z.string().trim().max(400, "Keep the description under 400 characters.").default(""),
  categoryId: wholeNumber("section", 1, 100, "Choose a section from the list."),
  drawing: z.enum(DRAWINGS, { error: "Choose a drawing from the list." }),
  specs: z
    .array(z.tuple([text("a spec name", 1, 40), text("a spec value", 1, 60)]))
    .max(12, "Use up to 12 specs.")
    .default([]),
  pricePiastres: wholeNumber("price", 1, 100_000_000),
  reorderLevel: wholeNumber("reorder level", 0, 100_000),
});

/** Stock is left out on purpose: it only changes through a stock movement. */
export const productUpdateSchema = productSchema.partial().refine((value) => Object.keys(value).length > 0, "Nothing to change.");

export const newProductSchema = productSchema.extend({
  openingStock: wholeNumber("opening stock", 0, 100_000).default(0),
});

export const cartQuantitySchema = z.object({ quantity: wholeNumber("quantity", 0, 999) });

export const checkoutSchema = z.object({
  recipient: text("the recipient's name", 1, 80),
  phone: z.string({ error: "Enter a phone number." }).trim().regex(/^(\+20|0)1[0125]\d{8}$/, "Enter an Egyptian mobile number, like 01012345678."),
  address: text("the delivery address", 1, 200),
  city: text("the city", 1, 60),
});

export const orderStatusSchema = z.object({ status: z.enum(ORDER_STATUSES, { error: "Choose a valid status." }) });

export const movementSchema = z.object({
  productId: idSchema,
  change: wholeNumber("change", -100_000, 100_000, "Enter the number of pieces.").refine((value) => value !== 0, "Enter a change other than 0."),
  reason: z.enum(["received", "correction"], { error: "Choose a reason." }),
  note: z.string().trim().max(120, "Keep the note under 120 characters.").optional(),
}).refine((value) => value.reason !== "received" || value.change > 0, {
  path: ["change"],
  message: "Received stock has to be more than 0. Use a correction to remove stock.",
});

export type ProductInput = z.infer<typeof newProductSchema>;
export type ProductUpdate = z.infer<typeof productUpdateSchema>;
export type CheckoutInput = z.infer<typeof checkoutSchema>;
export type MovementInput = z.infer<typeof movementSchema>;
