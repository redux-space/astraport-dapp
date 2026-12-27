'use client';

import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

export type ModalSize = 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | 'full';

const SIZE_CLASSES: Record<ModalSize, string> = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-xl',
  '2xl': 'max-w-2xl',
  '3xl': 'max-w-3xl',
  full: 'max-w-5xl',
};

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  /** Dialog heading. When omitted, callers may compose `<Modal.Header>` inside `children`. */
  title?: React.ReactNode;
  /** Optional subtitle rendered beneath the dialog title. */
  subtitle?: React.ReactNode;
  /** Optional leading element rendered before the title (e.g. icon or back button). */
  headerLeading?: React.ReactNode;
  /** id used to associate the dialog with its heading for screen readers. */
  titleId?: string;
  /** Accessible label for the dialog when `title` is omitted or an explicit label is preferred. */
  ariaLabel?: string;
  children: React.ReactNode;
  /** Optional footer rendered beneath the scrollable body. */
  footer?: React.ReactNode;
  /** Standardized width variant. Defaults to `'2xl'`. */
  size?: ModalSize;
  /** Optional explicit max-width class override (preserved for backwards compatibility). */
  maxWidthClass?: string;
  /** Whether clicking the backdrop closes the modal. Defaults to `true`. */
  closeOnOverlayClick?: boolean;
  /** Whether pressing Escape closes the modal. Defaults to `true`. */
  closeOnEscape?: boolean;
  /** Whether to render the header close button. Defaults to `true`. */
  showCloseButton?: boolean;
  /** Accessible label for the header close button. Defaults to `'Close'`. */
  closeButtonLabel?: string;
  /** Optional `data-testid` for the header close button. */
  closeButtonTestId?: string;
  /** Optional `data-testid` on the dialog container. */
  testId?: string;
  /** Render the dialog in a portal attached to `document.body`. Defaults to `true`. */
  usePortal?: boolean;
  /** Additional classes for the backdrop overlay. */
  overlayClassName?: string;
  /** Additional classes for the dialog panel. */
  panelClassName?: string;
  /** Additional classes for the scrollable body wrapper. */
  bodyClassName?: string;
  /** Additional classes for the footer wrapper. */
  footerClassName?: string;
}

export interface ModalSectionProps {
  children: React.ReactNode;
  className?: string;
}

export interface ModalHeaderProps extends ModalSectionProps {
  titleId?: string;
  onClose?: () => void;
  closeButtonLabel?: string;
  closeButtonTestId?: string;
  showCloseButton?: boolean;
}

/** Selectors for the focusable elements a focus-trap needs to consider. */
const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

const getFocusableElements = (container: HTMLElement): HTMLElement[] => {
  const candidates = Array.from(
    container.querySelectorAll<HTMLElement>(FOCUSABLE)
  ).filter((el) => el.getAttribute('aria-hidden') !== 'true');

  const visible = candidates.filter((el) => el.offsetParent !== null);
  return visible.length > 0 ? visible : candidates;
};

const CloseIcon: React.FC = () => (
  <svg
    className="h-5 w-5"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
    aria-hidden="true"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M6 18L18 6M6 6l12 12"
    />
  </svg>
);

export const ModalHeader: React.FC<ModalHeaderProps> = ({
  children,
  className = '',
  onClose,
  closeButtonLabel = 'Close',
  closeButtonTestId,
  showCloseButton = Boolean(onClose),
}) => (
  <div
    className={`flex items-center justify-between border-b border-gray-100 px-6 py-4 dark:border-gray-700 ${className}`}
  >
    <div className="min-w-0 flex-1">{children}</div>
    {showCloseButton && onClose && (
      <button
        type="button"
        onClick={onClose}
        className="ml-3 rounded-lg p-1.5 text-gray-500 transition-colors hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700"
        aria-label={closeButtonLabel}
        data-testid={closeButtonTestId}
      >
        <CloseIcon />
      </button>
    )}
  </div>
);

export const ModalBody: React.FC<ModalSectionProps> = ({
  children,
  className = '',
}) => (
  <div className={`flex-1 overflow-y-auto px-6 py-5 ${className}`}>
    {children}
  </div>
);

export const ModalFooter: React.FC<ModalSectionProps> = ({
  children,
  className = '',
}) => (
  <div
    className={`border-t border-gray-100 px-6 py-4 dark:border-gray-700 ${className}`}
  >
    {children}
  </div>
);

interface ModalComponent extends React.FC<ModalProps> {
  Header: typeof ModalHeader;
  Body: typeof ModalBody;
  Footer: typeof ModalFooter;
}

/**
 * Shared accessible base modal dialog:
 * - Renders through a React portal into `document.body` (SSR-safe)
 * - Traps keyboard focus while open and restores focus on close
 * - Supports Escape key and overlay-click dismissal (both configurable)
 * - Locks body scroll while open
 * - Supports standardized `size` variants and compound subcomponents
 */
const ModalBase: React.FC<ModalProps> = ({
  open,
  onClose,
  title,
  subtitle,
  headerLeading,
  titleId,
  ariaLabel,
  children,
  footer,
  size = '2xl',
  maxWidthClass,
  closeOnOverlayClick = true,
  closeOnEscape = true,
  showCloseButton = true,
  closeButtonLabel = 'Close',
  closeButtonTestId,
  testId,
  usePortal = true,
  overlayClassName = 'bg-black/50 backdrop-blur-sm',
  panelClassName = '',
  bodyClassName = '',
  footerClassName = '',
}) => {
  const generatedTitleId = useId();
  const resolvedTitleId = titleId ?? `modal-title-${generatedTitleId}`;
  const panelRef = useRef<HTMLDivElement>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleClose = useCallback(() => onClose(), [onClose]);

  useEffect(() => {
    if (!open) return;

    restoreFocusRef.current = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (!closeOnEscape) return;
        e.preventDefault();
        handleClose();
        return;
      }
      if (e.key !== 'Tab') return;
      const panel = panelRef.current;
      if (!panel) return;
      const focusable = getFocusableElements(panel);
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
      restoreFocusRef.current?.focus?.();
    };
  }, [open, closeOnEscape, handleClose]);

  // Move focus into the panel when it opens (including after initial portal mount).
  useEffect(() => {
    if (!open || (usePortal && !mounted)) return;
    if (panelRef.current) {
      const focusable = getFocusableElements(panelRef.current);
      if (focusable.length > 0) {
        focusable[0].focus();
      } else {
        panelRef.current.focus();
      }
    }
  }, [open, mounted, usePortal]);

  if (!open) return null;
  if (usePortal && !mounted) return null;

  const widthClass = maxWidthClass ?? SIZE_CLASSES[size];
  const hasHeader = title !== undefined || headerLeading !== undefined;

  const dialog = (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby={hasHeader ? resolvedTitleId : undefined}
      aria-label={ariaLabel}
      data-testid={testId}
    >
      <div
        className={`absolute inset-0 ${overlayClassName}`}
        onClick={closeOnOverlayClick ? handleClose : undefined}
        aria-hidden="true"
        data-testid="modal-backdrop"
      />

      <div
        ref={panelRef}
        tabIndex={-1}
        className={`relative flex max-h-[90vh] w-full ${widthClass} flex-col rounded-2xl bg-white shadow-2xl outline-none dark:bg-gray-800 ${panelClassName}`}
      >
        {hasHeader && (
          <ModalHeader
            onClose={handleClose}
            showCloseButton={showCloseButton}
            closeButtonLabel={closeButtonLabel}
            closeButtonTestId={closeButtonTestId}
          >
            <div className="flex items-center gap-3">
              {headerLeading}
              <div className="min-w-0">
                {title !== undefined && (
                  <h2
                    id={resolvedTitleId}
                    className="text-lg font-bold text-gray-900 dark:text-white"
                  >
                    {title}
                  </h2>
                )}
                {subtitle && (
                  <p className="text-sm text-gray-500 dark:text-slate-400">
                    {subtitle}
                  </p>
                )}
              </div>
            </div>
          </ModalHeader>
        )}

        {hasHeader ? (
          <ModalBody className={bodyClassName}>{children}</ModalBody>
        ) : (
          children
        )}

        {footer && (
          <ModalFooter className={footerClassName}>{footer}</ModalFooter>
        )}
      </div>
    </div>
  );

  if (usePortal && mounted && typeof document !== 'undefined') {
    return createPortal(dialog, document.body);
  }

  return dialog;
};

export const Modal = Object.assign(ModalBase, {
  Header: ModalHeader,
  Body: ModalBody,
  Footer: ModalFooter,
}) as ModalComponent;

export default Modal;
