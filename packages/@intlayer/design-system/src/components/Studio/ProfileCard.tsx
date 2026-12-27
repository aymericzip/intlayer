import { Container } from '@components/Container';
import { cn } from '@utils/cn';
import type { FC, PropsWithChildren, ReactNode } from 'react';

type ProfileBannerProps = {
  avatar: ReactNode;
  name: ReactNode;
  email: ReactNode;
  actions: ReactNode;
};

/** Identity of the user above the settings of the account. */
export const ProfileBanner: FC<ProfileBannerProps> = ({
  avatar,
  name,
  email,
  actions,
}) => (
  <Container
    roundedSize="2xl"
    border
    borderColor="neutral"
    className="w-full flex-row flex-wrap items-center gap-6 p-5"
  >
    {avatar}
    <div className="flex flex-col gap-1">
      <span className="text-2xl font-medium text-text">{name}</span>
      <span className="text-sm text-neutral">{email}</span>
    </div>
    <div className="ms-auto mt-auto flex flex-row flex-wrap gap-2">
      {actions}
    </div>
  </Container>
);

type ProfileCardProps = PropsWithChildren<{
  title: ReactNode;
  titleClassName?: string;
}>;

/** One setting of the account. */
export const ProfileCard: FC<ProfileCardProps> = ({
  title,
  titleClassName,
  children,
}) => (
  <Container
    roundedSize="2xl"
    border
    borderColor="neutral"
    className="relative w-full p-5"
  >
    <h2 className={cn('mb-4 text-base font-medium text-text', titleClassName)}>
      {title}
    </h2>
    {children}
  </Container>
);

/** Two columns of `ProfileCard`, one on narrow screens. */
export const PROFILE_COLUMNS_CLASS_NAME =
  'grid w-full grid-cols-1 items-start gap-6 md:grid-cols-2';
