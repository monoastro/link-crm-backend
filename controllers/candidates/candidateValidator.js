import { createSchemaFactory } from "drizzle-zod";
import { z } from "zod";

import { candidates } from "#/schema/index.js";

const { createInsertSchema, createUpdateSchema } = createSchemaFactory({
  coerce: { date: true, boolean: true }, // add boolean: true
});

// Multipart forms send "true"/"false" strings. z.coerce.boolean() would treat
// the string "false" as truthy, so parse the words explicitly.
const booleanish = z.preprocess((value) => {
  if (typeof value !== "string") return value;
  const normalised = value.trim().toLowerCase();
  if (["true", "1", "yes", "on"].includes(normalised)) return true;
  if (["false", "0", "no", "off"].includes(normalised)) return false;
  return value;
}, z.boolean());

const baseCandidateInsertSchema = createInsertSchema(candidates, {
  email: (schema) => schema.email().optional(),
  passportNumber: (schema) => schema.min(1, "Passport number is required"),
  name: (schema) => schema.min(2, "Name must be at least 2 characters"),
  companyId: () => z.string().uuid("Company must be a valid selection"),
  interviewStatus: () => z.enum(["Selected", "Not selected", "Pending"]),
});

export const createCandidateSchema = baseCandidateInsertSchema
  .omit({
    id: true,
    createdAt: true,
    updatedAt: true,
  })
  .extend({ isSelected: booleanish.optional(), interviewStatus: z.enum(["Selected", "Not selected", "Pending"]).optional() });

export const updateCandidateSchema = createUpdateSchema(candidates)
  .omit({
    id: true,
    createdAt: true,
    updatedAt: true,
  })
  .extend({ isSelected: booleanish.optional(), interviewStatus: z.enum(["Selected", "Not selected", "Pending"]).optional() });
