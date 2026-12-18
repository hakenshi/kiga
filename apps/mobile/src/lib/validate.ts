import type { FieldErrors, FieldValues, Resolver } from "react-hook-form";
import type { z } from "zod/v4";
import { ValidationExceptionFilter } from "@/lib/exceptions/validation/filter.exception";
import { useToastStore } from "@/stores/toast-store";

export function firstErrorResolver<TInput extends FieldValues, TOutput>(
  schema: z.ZodType<TOutput, TInput>,
): Resolver<TInput, unknown, TOutput> {
  return (values) => {
    const result = schema.safeParse(values);

    if (result.success) {
      return { values: result.data, errors: {} };
    }

    const [issue] = result.error.issues;
    const field = issue?.path[0];

    if (typeof field !== "string") {
      const exception = ValidationExceptionFilter.from(result.error);
      useToastStore.getState().showError(exception.message, exception);
      return { values: {}, errors: {} };
    }

    return {
      values: {},
      errors: {
        [field]: { type: issue.code, message: issue.message },
      } as FieldErrors<TInput>,
    };
  };
}

export async function validate<
  T extends { input: unknown; output: unknown },
  R = unknown,
>(
  schema: z.ZodType<T["output"], T["input"]>,
  formData: T["input"],
  callback: (data: T["output"]) => R | Promise<R>,
): Promise<Awaited<R>> {
  try {
    const result = schema.safeParse(formData);

    if (!result.success) {
      throw ValidationExceptionFilter.from(result.error);
    }

    return await callback(result.data);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Falha ao validar os dados.";
    useToastStore.getState().showError(message, error);
    throw error;
  }
}
