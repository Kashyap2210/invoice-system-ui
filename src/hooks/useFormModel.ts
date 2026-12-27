import { useState, type FormEvent } from "react";

export type FieldErrors = Record<string, string | undefined>;

export interface ValidatableModel {
  validate(): FieldErrors;
}

function cloneModel<M extends ValidatableModel>(model: M): M {
  return Object.assign(Object.create(Object.getPrototypeOf(model)) as M, model);
}

/**
 * Binds a typed FormModel class to React form state, field errors and submit
 * lifecycle while preserving the model's prototype (methods like toDto()).
 */
export function useFormModel<M extends ValidatableModel>(
  initialModel: M,
  onSubmit: (model: M) => Promise<void>,
) {
  const [model, setModel] = useState<M>(() => cloneModel(initialModel));
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const setField = <K extends keyof M>(field: K, value: M[K]) => {
    setModel((prev) => {
      const next = cloneModel(prev);
      (next as Record<string, unknown>)[field as string] = value;
      return next;
    });
    setErrors((prev) => {
      const next = { ...prev };
      delete next[field as string];
      return next;
    });
  };

  const reset = (nextModel?: M) => {
    setModel(cloneModel(nextModel ?? initialModel));
    setErrors({});
    setSubmitError(null);
  };

  const submit = async (event?: FormEvent) => {
    event?.preventDefault();
    const validation = model.validate();
    setErrors(validation);
    if (Object.keys(validation).length > 0) return false;

    setSubmitting(true);
    setSubmitError(null);
    try {
      await onSubmit(model);
      return true;
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : "Something went wrong.",
      );
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  return {
    model,
    setField,
    setModel,
    errors,
    submitting,
    submitError,
    submit,
    reset,
  };
}
