'use client';

import { Eye as EyeIcon, EyeOff as EyeOffIcon } from '@components/Icons';
import { type FC, type MouseEventHandler, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { Input, type InputProps } from './Input';

type InputPasswordProps = Omit<InputProps, 'type'>;

export const InputPassword: FC<InputPasswordProps> = (props) => {
  const [isPasswordRevealed, setIsPasswordRevealed] = useState(false);
  const { showPassword, hidePassword } = useIntlayer('input-password');

  const handlePasswordReveal: MouseEventHandler<HTMLButtonElement> = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsPasswordRevealed((isPasswordRevealed) => !isPasswordRevealed);
  };

  const EyeIconComponent = isPasswordRevealed ? EyeIcon : EyeOffIcon;

  return (
    <div className="relative">
      <Input {...props} type={isPasswordRevealed ? 'text' : 'password'} />

      <button
        data-testid="eye-icon"
        type="button"
        className="absolute inset-e-2 h-full flex-row items-center"
        onClick={handlePasswordReveal}
        aria-label={
          isPasswordRevealed ? hidePassword.value : showPassword.value
        }
      >
        <EyeIconComponent
          className="me-2 inline-block cursor-pointer text-neutral"
          size={20}
        />
      </button>
    </div>
  );
};
