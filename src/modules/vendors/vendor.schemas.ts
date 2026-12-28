import { z } from "zod";

export const vendorCategories = [
  "Photography & Videography",
  "Catering",
  "Decoration",
  "Makeup Artist",
  "Venue",
  "Wedding Planner",
  "Music & DJ",
  "Transportation",
  "Mehndi Artist",
  "Other Services",
] as const;
export const vendorStatuses = ["pending", "confirmed", "cancelled"] as const;

const vendorFields = {
  name: z.string().trim().min(1).max(160),
  category: z.enum(vendorCategories),
  contactPerson: z.string().trim().min(1).max(120),
  phone: z
    .string()
    .trim()
    .min(7)
    .max(30)
    .regex(/^[+()\d\s.-]+$/, "Enter a valid phone number."),
  email: z.union([z.literal(""), z.string().trim().email().max(254)]),
  bookingStatus: z.enum(vendorStatuses),
  allEvents: z.boolean(),
  eventIds: z.array(z.string().regex(/^[a-f\d]{24}$/i)).max(100),
  bookingDate: z.union([
    z.literal(""),
    z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  ]),
  serviceDate: z.union([
    z.literal(""),
    z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  ]),
  agreedAmount: z
    .number()
    .int()
    .nonnegative()
    .max(Math.floor(Number.MAX_SAFE_INTEGER / 100)),
  address: z.string().trim().max(300),
  notes: z.string().trim().max(2000),
};

function validateDates(
  value: { bookingDate?: string; serviceDate?: string },
  context: z.RefinementCtx,
) {
  for (const key of ["bookingDate", "serviceDate"] as const) {
    const dateValue = value[key];
    if (!dateValue) continue;
    const [year, month, day] = dateValue.split("-").map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));
    if (
      date.getUTCFullYear() !== year ||
      date.getUTCMonth() !== month - 1 ||
      date.getUTCDate() !== day
    ) {
      context.addIssue({
        code: "custom",
        path: [key],
        message: "Enter a real calendar date.",
      });
    }
  }
}

export const createVendorSchema = z
  .object({
    ...vendorFields,
    advanceAmount: z
      .number()
      .int()
      .nonnegative()
      .max(Math.floor(Number.MAX_SAFE_INTEGER / 100)),
  })
  .superRefine((value, context) => {
    validateDates(value, context);
    if (value.advanceAmount > value.agreedAmount) {
      context.addIssue({
        code: "custom",
        path: ["advanceAmount"],
        message: "Advance cannot exceed the agreed amount.",
      });
    }
  });

export const updateVendorSchema = z
  .object({
    ...vendorFields,
    name: vendorFields.name.optional(),
    category: vendorFields.category.optional(),
    contactPerson: vendorFields.contactPerson.optional(),
    phone: vendorFields.phone.optional(),
    email: vendorFields.email.optional(),
    bookingStatus: vendorFields.bookingStatus.optional(),
    allEvents: vendorFields.allEvents.optional(),
    eventIds: vendorFields.eventIds.optional(),
    bookingDate: vendorFields.bookingDate.optional(),
    serviceDate: vendorFields.serviceDate.optional(),
    agreedAmount: vendorFields.agreedAmount.optional(),
    address: vendorFields.address.optional(),
    notes: vendorFields.notes.optional(),
  })
  .refine(
    (value) => Object.keys(value).length > 0,
    "Provide at least one vendor change.",
  )
  .superRefine((value, context) => validateDates(value, context));

export const createVendorPaymentSchema = z.object({
  amount: z
    .number()
    .int()
    .positive()
    .max(Math.floor(Number.MAX_SAFE_INTEGER / 100)),
  paidOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  paymentMethod: z.enum(["upi_bank_transfer", "cheque", "card", "cash"]),
  note: z.string().trim().max(240).default(""),
});

export type CreateVendorInput = z.infer<typeof createVendorSchema>;
export type UpdateVendorInput = z.infer<typeof updateVendorSchema>;
export type CreateVendorPaymentInput = z.infer<
  typeof createVendorPaymentSchema
>;
