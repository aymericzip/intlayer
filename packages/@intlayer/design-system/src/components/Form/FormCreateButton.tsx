'use client';

import type { ButtonProps } from '@components/Button';
import { Plus } from '@components/Icons';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { FormButton } from './FormButton';

type FormCreateButtonProps = Omit<
  ButtonProps,
  'children' | 'type' | 'color' | 'Icon'
>;

/**
 * Submit button of a creation form: "+ Create". The title of the modal or the
 * page names the created element; `label` repeats it for screen readers.
 */
export const FormCreateButton: FC<FormCreateButtonProps> = (props) => {
  const { create } = useIntlayer('form-create-button');

  return (
    <FormButton
      iconClassName="size-4"
      {...props}
      type="submit"
      color="text"
      Icon={Plus}
    >
      {create}
    </FormButton>
  );
};
