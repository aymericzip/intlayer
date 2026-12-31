import { Container } from '@intlayer/design-system/container';
import {
  Building2,
  FolderOpen,
  HandCoins,
  MessageCircle,
  MessagesSquare,
  ScanSearch,
  Ticket,
  Users,
} from '@intlayer/design-system/icons';
import {
  App_Admin_Affiliate_Path,
  App_Admin_BlogComments_Path,
  App_Admin_Discussions_Path,
  App_Admin_Organizations_Path,
  App_Admin_Projects_Path,
  App_Admin_PromoCodes_Path,
  App_Admin_Scans_Path,
  App_Admin_Users_Path,
} from '@intlayer/design-system/routes';
import { ScrollFade } from '@intlayer/design-system/scroll-fade';
import { TabSelector } from '@intlayer/design-system/tab-selector';
import { cn } from '@intlayer/design-system/utils';
import { useLocation } from '@tanstack/react-router';
import { getPathWithoutLocale } from 'intlayer';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { Link } from '#components/Link/Link';

type AdminTabBarProps = {
  className?: string;
};

export const AdminTabBar: FC<AdminTabBarProps> = ({ className }) => {
  const { navigation, adminSectionNavigation } = useIntlayer('admin-sidebar');
  const { pathname } = useLocation();

  const navigationItems = [
    {
      key: 'organizations',
      href: App_Admin_Organizations_Path,
      icon: Building2,
      label: navigation.management.organizations.label.value,
      title: navigation.management.organizations.title,
    },
    {
      key: 'projects',
      href: App_Admin_Projects_Path,
      icon: FolderOpen,
      label: navigation.management.projects.label.value,
      title: navigation.management.projects.title,
    },
    {
      key: 'users',
      href: App_Admin_Users_Path,
      icon: Users,
      label: navigation.management.users.label.value,
      title: navigation.management.users.title,
    },
    {
      key: 'discussions',
      href: App_Admin_Discussions_Path,
      icon: MessageCircle,
      label: navigation.management.discussions.label.value,
      title: navigation.management.discussions.title,
    },
    {
      key: 'blog-comments',
      href: App_Admin_BlogComments_Path,
      icon: MessagesSquare,
      label: navigation.management.blogComments.label.value,
      title: navigation.management.blogComments.title,
    },
    {
      key: 'scans',
      href: App_Admin_Scans_Path,
      icon: ScanSearch,
      label: navigation.management.scans.label.value,
      title: navigation.management.scans.title,
    },
    {
      key: 'affiliate',
      href: App_Admin_Affiliate_Path,
      icon: HandCoins,
      label: navigation.management.affiliate.label.value,
      title: navigation.management.affiliate.title,
    },
    {
      key: 'promo-code',
      href: App_Admin_PromoCodes_Path,
      icon: Ticket,
      label: navigation.management.promoCodes.label.value,
      title: navigation.management.promoCodes.title,
    },
  ];

  const isActiveRoute = (href: string) => {
    return getPathWithoutLocale(pathname).startsWith(href);
  };

  const activeItem = navigationItems.find((item) => isActiveRoute(item.href));
  const selectedChoice = activeItem?.key ?? navigationItems[0]?.key ?? '';

  const tabs = navigationItems.map((item) => (
    <Link
      key={item.key}
      to={item.href}
      label={item.label}
      color="text"
      variant="invisible-link"
      roundedSize="2xl"
      className="relative flex shrink-0 items-center px-3 py-2 transition-colors aria-[current]:bg-current/0!"
      aria-label={item.label}
    >
      <item.icon className="size-4 min-w-4 shrink-0" />
      <span className="truncate transition-all duration-500 ease-in-out">
        {item.title.value}
      </span>
    </Link>
  ));

  return (
    <nav
      aria-label={adminSectionNavigation.value}
      className="relative max-w-full min-w-0"
    >
      <Container
        className={cn('flex w-full px-4 py-4 md:px-10', className)}
        roundedSize="none"
        transparency="full"
      >
        <ScrollFade orientation="horizontal">
          <TabSelector
            selectedChoice={selectedChoice}
            tabs={tabs}
            hoverable
            color="text"
            orientation="horizontal"
            className="w-max gap-1"
          />
        </ScrollFade>
      </Container>
    </nav>
  );
};
