'use client';
import Link from 'next/link';
import { Icon } from './icon';
import { trackEvent, type AnalyticsEvent } from '@/lib/analytics';
export function Button({
  href,
  children,
  variant = 'primary',
  event,
  className = '',
}: {
  href: string;
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'light' | 'text';
  event?: AnalyticsEvent;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={`button button-${variant} ${className}`}
      onClick={() => event && trackEvent(event)}
    >
      {children}
      <Icon name="arrow" />
    </Link>
  );
}
