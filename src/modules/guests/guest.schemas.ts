import { z } from "zod";

export const guestCategories = [
  "family",
  "friends",
  "relatives",
  "vip",
  "other",
] as const;
export const guestSides = [
  "bride_side",
  "groom_side",
  "both_sides",
  "friends",
  "other",
] as const;
export const foodPreferences = [
  "vegetarian",
  "non_vegetarian",
  "vegan",
  "jain",
  "other",
  "unspecified",
] as const;

const optionalText = (max: number) =>
  z.string().trim().max(max).optional().default("");
const eventIdsSchema = z
  .array(z.string().regex(/^[a-f\d]{24}$/i))
  .max(100)
  .optional();

export const guestFields = {
  name: z.string().trim().min(2).max(120),
  phone: z
    .string()
    .trim()
    .max(24)
    .refine((value) => !value || /^[+\d() .-]{7,24}$/.test(value), {
      message: "Enter a valid phone number.",
    })
    .optional()
    .default(""),
  email: z
    .union([z.literal(""), z.string().trim().email().max(254)])
    .optional()
    .default(""),
  relationship: optionalText(100),
  category: z.enum(guestCategories).default("other"),
  side: z.enum(guestSides).default("other"),
  guestCount: z.number().int().min(1).max(100).default(1),
  foodPreference: z.enum(foodPreferences).default("unspecified"),
  notes: optionalText(2000),
  householdId: z
    .union([z.string().regex(/^[a-f\d]{24}$/i), z.literal("")])
    .nullable()
    .optional(),
};

export const createGuestSchema = z.object({
  ...guestFields,
  eventIds: eventIdsSchema,
});

export const updateGuestSchema = z
  .object({
    ...guestFields,
    name: guestFields.name.optional(),
    category: guestFields.category.optional(),
    side: guestFields.side.optional(),
    guestCount: guestFields.guestCount.optional(),
    foodPreference: guestFields.foodPreference.optional(),
    eventIds: eventIdsSchema,
  })
  .refine((value) => Object.keys(value).length > 0, "Provide guest changes.");

export const createHouseholdSchema = z.object({
  householdName: z.string().trim().min(2).max(120),
  notes: optionalText(1000),
  address: z
    .object({
      city: optionalText(100),
      state: optionalText(100),
      country: optionalText(100),
    })
    .optional(),
});

export const updateGuestEventSchema = z.object({
  rsvpStatus: z.enum(["pending", "attending", "not_attending", "maybe"]),
  plusOnesAttending: z.number().int().min(0).max(100).optional(),
});

export type CreateGuestInput = z.infer<typeof createGuestSchema>;
export type UpdateGuestInput = z.infer<typeof updateGuestSchema>;
export type CreateHouseholdInput = z.infer<typeof createHouseholdSchema>;
