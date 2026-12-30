import {createElement, forwardRef} from 'react';
import type {ComponentPropsWithoutRef, ReactNode} from 'react';

export type SkipLinkProps = Omit<ComponentPropsWithoutRef<'a'>, 'href' | 'children' | 'role' | 'dangerouslySetInnerHTML'> & {
  /** A fragment pointing to an existing target in this document. */
  href: `#${string}`;
  children: ReactNode;
  role?: never;
};

/** A native in-page link to bypass repeated content. */
export const SkipLink = forwardRef<HTMLAnchorElement, SkipLinkProps>(function SkipLink({href, className, ...props}, ref) {
  if (typeof href !== 'string' || !/^#[^\s#]+$/u.test(href)) throw new TypeError('SkipLink requires a non-empty fragment href');
  return createElement('a', {...props, href, ref, className:['ad-skip-link', className].filter(Boolean).join(' ')});
});

export type BreadcrumbsProps = Omit<ComponentPropsWithoutRef<'nav'>, 'children' | 'aria-label' | 'aria-labelledby' | 'role' | 'dangerouslySetInnerHTML'> & {
  /** Localized name for the breadcrumb navigation landmark. */
  label: string;
  /** Native list items in hierarchy order. */
  children: ReactNode;
  role?: never;
  'aria-label'?: never;
  'aria-labelledby'?: never;
};

/** A named breadcrumb landmark containing an ordered list. */
export const Breadcrumbs = forwardRef<HTMLElement, BreadcrumbsProps>(function Breadcrumbs({label, children, className, ...props}, ref) {
  if (typeof label !== 'string' || !label.trim()) throw new TypeError('Breadcrumbs requires a non-empty label');
  return createElement('nav', {...props, 'aria-label':label, className:['ad-breadcrumbs', className].filter(Boolean).join(' '), ref}, createElement('ol', null, children));
});

export type HeaderProps = Omit<ComponentPropsWithoutRef<'header'>, 'dangerouslySetInnerHTML'>;

/** A native header; callers provide branding, navigation and actions. */
export const Header = forwardRef<HTMLElement, HeaderProps>(function Header({className, ...props}, ref) {
  return createElement('header', {...props, ref, className:['ad-header', className].filter(Boolean).join(' ')});
});

export type FooterProps = Omit<ComponentPropsWithoutRef<'footer'>, 'dangerouslySetInnerHTML'>;

/** A native footer; callers provide supporting information and navigation. */
export const Footer = forwardRef<HTMLElement, FooterProps>(function Footer({className, ...props}, ref) {
  return createElement('footer', {...props, ref, className:['ad-footer', className].filter(Boolean).join(' ')});
});

export type NavigationProps = Omit<ComponentPropsWithoutRef<'nav'>, 'aria-label' | 'aria-labelledby' | 'role' | 'dangerouslySetInnerHTML'> & {
  /** Distinguishes this navigation landmark from others on the page. */
  label: string;
  'aria-label'?: never;
  'aria-labelledby'?: never;
};

/** A labelled native navigation landmark; callers supply links and current state. */
export const Navigation = forwardRef<HTMLElement, NavigationProps>(function Navigation({label, className, ...props}, ref) {
  if (typeof label !== 'string' || !label.trim()) throw new TypeError('Navigation requires a non-empty label');
  return createElement('nav', {...props, 'aria-label':label, className:['ad-navigation', className].filter(Boolean).join(' '), ref});
});

export type PaginationLabels = {
  previous: string;
  next: string;
  page: (page: number) => string;
};
export type PaginationProps = Omit<ComponentPropsWithoutRef<'nav'>, 'children' | 'dangerouslySetInnerHTML' | 'aria-label' | 'aria-labelledby'> & {
  page: number;
  pageCount: number;
  getPageHref: (page: number) => string;
  label: string;
  labels: PaginationLabels;
  'aria-label'?: never;
  'aria-labelledby'?: never;
};

/** Links represent pages; the caller owns data, URL construction and navigation. */
export const Pagination = forwardRef<HTMLElement, PaginationProps>(function Pagination({page, pageCount, getPageHref, label, labels, ...props}, ref) {
  if (!Number.isSafeInteger(pageCount) || pageCount < 0 || !Number.isSafeInteger(page) || page < 1 || (pageCount === 0 ? page !== 1 : page > pageCount)) {
    throw new RangeError('Pagination requires a nonnegative integer pageCount and a valid one-based page');
  }
  if (typeof label !== 'string' || !label.trim() || !labels || typeof labels.previous !== 'string' || !labels.previous.trim() || typeof labels.next !== 'string' || !labels.next.trim() || typeof labels.page !== 'function' || typeof getPageHref !== 'function') {
    throw new TypeError('Pagination requires a label, link labels, and a getPageHref function');
  }
  if (pageCount === 0) return null;
  const href = (n: number) => {
    const value = getPageHref(n);
    if (typeof value !== 'string' || !value.trim()) throw new TypeError('getPageHref must return a non-empty URL');
    return value;
  };
  const link = (n: number, content: ReactNode, ariaLabel: string, key: string, current = false) => {
    if (typeof ariaLabel !== 'string' || !ariaLabel.trim()) throw new TypeError('Page labels must be non-empty strings');
    return createElement('li', {key}, createElement('a', {href:href(n), 'aria-label':ariaLabel, 'aria-current':current ? 'page' : undefined}, content));
  };
  const pages = [...new Set([1, pageCount, page-1, page, page+1].filter(n => n >= 1 && n <= pageCount))].sort((a,b)=>a-b);
  const items: ReactNode[] = [];
  if (page > 1) items.push(link(page-1, labels.previous, labels.previous, 'previous'));
  let previous = 0;
  for (const n of pages) {
    if (n - previous === 2) items.push(link(n-1, n-1, labels.page(n-1), `page-${n-1}`));
    else if (previous > 0 && n - previous > 2) items.push(createElement('li', {key:`gap-${n}`, 'aria-hidden':true}, '…'));
    items.push(link(n, n, labels.page(n), `page-${n}`, n === page));
    previous = n;
  }
  if (page < pageCount) items.push(link(page+1, labels.next, labels.next, 'next'));
  return createElement('nav', {...props, 'aria-label':label, ref}, createElement('ul', null, ...items));
});
