import { z } from "zod";

const MONTH_REGEX = /^\d{4}-(0[1-9]|1[0-2])$/;
const MONGODB_OBJECT_ID_REGEX = /^[a-fA-F0-9]{24}$/;
const HEX_COLOR_REGEX = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

export const monthKeySchema = z
  .string()
  .regex(MONTH_REGEX, "Invalid month format. Use YYYY-MM.");

export const objectIdSchema = z
  .string()
  .regex(MONGODB_OBJECT_ID_REGEX, "Invalid resource id.");

export const currencyCodeSchema = z
  .string()
  .trim()
  .length(3, "Currency must be a 3-letter code.")
  .regex(/^[A-Za-z]{3}$/, "Currency must be a 3-letter code.")
  .transform((value) => value.toUpperCase());

export const hexColorSchema = z
  .string()
  .trim()
  .regex(HEX_COLOR_REGEX, "Color must be a valid HEX value (e.g. #334155).");

export function getValidationErrorMessage(error: z.ZodError): string {
  return error.issues[0]?.message ?? "Invalid request payload.";
}
