import { Container } from '@intlayer/design-system/container';
import {
  Form,
  FormAutoSizedTextArea,
  FormButton,
  useForm,
  useFormState,
} from '@intlayer/design-system/form';
import { ArrowUp, Eraser } from '@intlayer/design-system/icons';
import { playSound } from '@intlayer/design-system/utils';
import {
  type FC,
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useRef,
} from 'react';
import { useIntlayer } from 'react-intlayer';
import { useTracker } from 'react-intlayer/analytics';
import {
  type FormSectionSchemaData,
  useFormSectionSchema,
} from './useFormSectionSchema';

type FormSectionProps = {
  nbMessages: number;
  userMessages: string[];
  askNewQuestion: (newQuestion: string) => void;
  clear: () => void;
  additionalButtons?: ReactNode;
  isActive?: boolean;
  /** Leaves more room to write in a wide panel. */
  isLarge?: boolean;
  isLoading?: boolean;
};

export const FormSection: FC<FormSectionProps> = ({
  nbMessages,
  userMessages = [],
  askNewQuestion,
  clear,
  additionalButtons,
  isActive,
  isLarge = false,
  isLoading,
}) => {
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const { track } = useTracker();
  const schema = useFormSectionSchema();
  const form = useForm(schema);
  const { isSubmitting } = useFormState(form);
  const { sendQuestionButton, clearButton, textArea } =
    useIntlayer('chat-form-section');
  const historyIndexRef = useRef<number>(-1);
  const draftRef = useRef<string>('');

  const handleSubmit = (data: FormSectionSchemaData) => {
    if (!data.question?.trim() || isLoading) return;

    track('chatbot_question_sent');
    askNewQuestion(data.question);
    playSound('send');
    form.reset({ question: '' });
    historyIndexRef.current = -1;
    draftRef.current = '';
  };

  const handleClear = () => {
    clear();
    form.reset({ question: '' });
    historyIndexRef.current = -1;
    draftRef.current = '';
  };

  const hasClearButton = nbMessages >= 1;

  useEffect(() => {
    if (!isActive) return;

    // Small delay to ensure the component is fully mounted and visible
    const timeoutId = setTimeout(() => {
      inputRef.current?.focus();
    }, 100);

    return () => clearTimeout(timeoutId);
  }, [isActive]);

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!isSubmitting && !isLoading) {
        form.handleSubmit(handleSubmit)();
      }
      return;
    }

    const { value } = e.currentTarget;

    if (e.key === 'ArrowUp') {
      if (userMessages.length === 0) return;
      e.preventDefault();

      let nextIndex: number;
      if (historyIndexRef.current === -1) {
        draftRef.current = value;
        nextIndex = userMessages.length - 1;
      } else if (historyIndexRef.current > 0) {
        nextIndex = historyIndexRef.current - 1;
      } else {
        return;
      }

      historyIndexRef.current = nextIndex;
      form.setValue('question', userMessages[nextIndex]);
      requestAnimationFrame(() => {
        if (inputRef.current) {
          inputRef.current.selectionStart = userMessages[nextIndex].length;
          inputRef.current.selectionEnd = userMessages[nextIndex].length;
        }
      });
    } else if (e.key === 'ArrowDown' && historyIndexRef.current !== -1) {
      e.preventDefault();

      if (historyIndexRef.current === userMessages.length - 1) {
        historyIndexRef.current = -1;
        const draft = draftRef.current;
        form.setValue('question', draft);
        requestAnimationFrame(() => {
          if (inputRef.current) {
            inputRef.current.selectionStart = draft.length;
            inputRef.current.selectionEnd = draft.length;
          }
        });
      } else {
        const nextIndex = historyIndexRef.current + 1;
        historyIndexRef.current = nextIndex;
        const msg = userMessages[nextIndex];
        form.setValue('question', msg);
        requestAnimationFrame(() => {
          if (inputRef.current) {
            inputRef.current.selectionStart = msg.length;
            inputRef.current.selectionEnd = msg.length;
          }
        });
      }
    }
  };

  return (
    <Form
      className="w-full px-3 pb-3"
      onSubmitSuccess={handleSubmit}
      toolName="submitAssistantQuestion"
      toolDescription="Ask the Intlayer documentation assistant a question about Intlayer, internationalization or Studio; the answer is displayed in the chat."
      toolAutoSubmit
      form={form}
    >
      <Container
        roundedSize="2xl"
        border
        borderColor="neutral"
        padding="sm"
        gap="sm"
        className="w-full border-text/15 ring-text/20 transition-shadow duration-300 focus-within:border-text/40 focus-within:ring-4"
      >
        <FormAutoSizedTextArea
          name="question"
          toolParamDescription="The question to ask, in any language."
          variant="invisible"
          rows={isLarge ? 2 : 1}
          ref={inputRef}
          maxRows={isLarge ? 10 : 4}
          placeholder={textArea.placeholder.value}
          aria-label={textArea.label.value}
          onKeyDown={handleKeyDown}
          showErrorMessage={false}
        />
        <div className="flex items-center gap-1">
          {additionalButtons}

          {hasClearButton && (
            <FormButton
              label={clearButton.label.value}
              type="button"
              color="text"
              variant="hoverable"
              size="icon-md"
              disabled={isSubmitting || isLoading}
              Icon={Eraser}
              onClick={handleClear}
            />
          )}

          <FormButton
            label={sendQuestionButton.label.value}
            type="submit"
            color="text"
            isLoading={isLoading}
            Icon={ArrowUp}
            size="icon-md"
            className="ms-auto"
          />
        </div>
      </Container>
    </Form>
  );
};
