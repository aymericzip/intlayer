'use client';

import { cn } from '@utils/cn';
import {
  createContext,
  type FormHTMLAttributes,
  type KeyboardEvent,
  useContext,
  useState,
  useSyncExternalStore,
} from 'react';
import type { z } from 'zod/mini';
import { useModalContext } from '../Modal/ModalContext';
import {
  type AnyFormInstance,
  createFormInstance,
  type FieldPath,
  type FieldPathValue,
  type FormInstance,
  type FormOptions,
  type FormState,
} from './formStore';

/**
 * Declarative WebMCP registration: a form carrying `toolname` becomes a tool
 * browser agents can fill and submit, its controls' `name` attributes forming
 * the input schema.
 *
 * @see https://github.com/webmachinelearning/webmcp/blob/main/declarative-api-explainer.md
 */
export type FormWebMCPProps = {
  /** Tool name exposed to agents (verb + noun, e.g. `subscribeToNewsletter`). */
  toolName?: string;
  /** What submitting the form does, for the agent. */
  toolDescription?: string;
  /**
   * Lets an agent submit without the user reviewing the filled form first.
   * Leave unset for anything consequential (payments, messages, sign-ups).
   */
  toolAutoSubmit?: boolean;
};

/**
 * Maps the camelCase props onto the lowercase attributes the browser reads.
 * Typed as a plain record: React's JSX types do not know these attributes yet.
 */
export const getFormWebMCPAttributes = ({
  toolName,
  toolDescription,
  toolAutoSubmit,
}: FormWebMCPProps): Record<string, string | undefined> =>
  toolName
    ? {
        toolname: toolName,
        tooldescription: toolDescription,
        // A boolean attribute: present (empty) when enabled, absent otherwise.
        toolautosubmit: toolAutoSubmit ? '' : undefined,
      }
    : {};

const FormContext = createContext<AnyFormInstance | null>(null);

/** Control of the closest `<Form>`, `null` outside of one. */
export const useFormContext = (): AnyFormInstance | null =>
  useContext(FormContext);

const FormSubmittedOnEnterContext = createContext(false);

/** Whether Enter submits the closest `<Form>` from any of its fields. */
export const useIsFormSubmittedOnEnter = (): boolean =>
  useContext(FormSubmittedOnEnterContext);

const subscribeToNothing = () => () => {};

/**
 * Subscribes to a slice of the form state, or returns `fallback` without a form.
 * The selector must return a stable value (primitive or stored reference).
 */
export const useFormSelector = <TValues, TSelected>(
  form: FormInstance<TValues> | null,
  selector: (state: FormState<TValues>) => TSelected,
  fallback?: TSelected
): TSelected => {
  const getSnapshot = () =>
    form ? selector(form.getState()) : (fallback as TSelected);

  return useSyncExternalStore(
    form?.subscribe ?? subscribeToNothing,
    getSnapshot,
    getSnapshot
  );
};

/**
 * Re-renders when the watched value changes. Without `name`, watches every value.
 * Without `form`, uses the closest `<Form>`.
 */
export const useWatch: {
  <TValues>(options: { form: FormInstance<TValues> }): TValues;
  <TValues, TPath extends FieldPath<TValues>>(options: {
    form: FormInstance<TValues>;
    name: TPath;
  }): FieldPathValue<TValues, TPath>;
  (options: { name?: string }): unknown;
} = ({ form, name }: { form?: AnyFormInstance; name?: string }) => {
  const contextForm = useFormContext();
  const control = form ?? contextForm;

  if (!control) {
    throw new Error('useWatch needs a `form` option or a parent <Form>');
  }

  return useFormSelector(control, () =>
    name === undefined ? control.getValues() : control.getValues(name)
  );
};

/**
 * Submit status of `form`, or of the closest `<Form>` when omitted.
 * Submit `FormButton`s already show it, so most forms never need this.
 */
export const useFormState = <TValues,>(form?: FormInstance<TValues>) => {
  const contextForm = useFormContext();
  const control: AnyFormInstance | null =
    (form as AnyFormInstance | undefined) ?? contextForm;

  return {
    isSubmitting: useFormSelector(
      control,
      (state) => state.isSubmitting,
      false
    ),
    isSubmitted: useFormSelector(control, (state) => state.isSubmitted, false),
    isValid: useFormSelector(control, (state) => state.isValid, false),
  };
};

/**
 * Creates a form bound to a zod schema. The calling component does not
 * re-render on form changes; read state with `useWatch` / `useFormState`.
 *
 * ```tsx
 * const form = useForm(Schema, { defaultValues });
 * <Form form={form} onSubmitSuccess={save}>…</Form>
 * ```
 */
export const useForm = <TSchema extends z.ZodMiniType>(
  schema: TSchema,
  options?: FormOptions<z.output<TSchema>>
): FormInstance<z.output<TSchema>> => {
  const [form] = useState(() =>
    createFormInstance<z.output<TSchema>>(
      schema as z.ZodMiniType<z.output<TSchema>>,
      options
    )
  );

  return form;
};

type FormProps<TValues> = Omit<
  FormHTMLAttributes<HTMLFormElement>,
  'onSubmit' | 'autoComplete' | 'onError'
> &
  FormWebMCPProps & {
    form: FormInstance<TValues>;
    /** Called with the parsed values once the schema validates. */
    onSubmitSuccess?: (data: TValues) => unknown;
    /** Receives what `onSubmitSuccess` threw. */
    onSubmitError?: (error: Error) => unknown;
    autoComplete?: boolean;
    /**
     * Submits from any field with Enter, which otherwise moves to the next
     * field. For short forms that users expect to submit this way (sign-in).
     */
    isSubmittedOnEnter?: boolean;
  };

/**
 * Moves focus to the next field on Enter instead of submitting. With
 * `isSubmittable`, the browser submits a valid form, or from the last field.
 */
const focusNextFieldOnEnter = (
  event: KeyboardEvent<HTMLFormElement>,
  isSubmittable: () => boolean,
  isLastFieldSubmitting: boolean
) => {
  const target = event.target as HTMLElement;

  if (event.key !== 'Enter' || target.tagName !== 'INPUT') return;
  // Already handled by the field, such as a combobox picking an option
  if (event.defaultPrevented || isSubmittable()) return;

  const focusableElements = Array.from(
    event.currentTarget.querySelectorAll<HTMLElement>(
      'input:not([disabled]):not([type="hidden"]), textarea:not([disabled])'
    )
  );
  const nextElement = focusableElements[focusableElements.indexOf(target) + 1];

  if (!nextElement && isLastFieldSubmitting) return;

  event.preventDefault();
  nextElement?.focus();
};

/**
 * Form bound to a {@link useForm} control.
 *
 * ```tsx
 * const form = useForm(Schema);
 * <Form form={form} onSubmitSuccess={save} autoComplete>
 *   <FormInput name="name" label="Name" />
 *   <FormButton type="submit" label="Submit">Submit</FormButton>
 * </Form>
 * ```
 */
export const Form = <TValues,>({
  form,
  onSubmitSuccess,
  onSubmitError,
  className,
  autoComplete,
  isSubmittedOnEnter = false,
  toolName,
  toolDescription,
  toolAutoSubmit,
  ...props
}: FormProps<TValues>) => {
  const isInModal = useModalContext() !== null;
  const submit = form.handleSubmit(async (data) => {
    try {
      await onSubmitSuccess?.(data);
    } catch (error) {
      if (!onSubmitError) throw error;
      await onSubmitError(
        error instanceof Error ? error : new Error(String(error))
      );
    }
  });

  return (
    <FormContext value={form as unknown as AnyFormInstance}>
      <FormSubmittedOnEnterContext value={isSubmittedOnEnter}>
        <form
          className={cn('flex flex-col gap-y-6', className)}
          onKeyDown={(event) =>
            focusNextFieldOnEnter(
              event,
              () =>
                isSubmittedOnEnter || (isInModal && form.getState().isValid),
              isInModal
            )
          }
          noValidate
          {...props}
          onSubmit={submit}
          autoComplete={autoComplete ? 'on' : 'off'}
          {...getFormWebMCPAttributes({
            toolName,
            toolDescription,
            toolAutoSubmit,
          })}
        />
      </FormSubmittedOnEnterContext>
    </FormContext>
  );
};
