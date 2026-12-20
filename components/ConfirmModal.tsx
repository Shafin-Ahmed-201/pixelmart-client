"use client";

// ConfirmModal — one small, reusable dialog that replaces the browser's
// confirm()/alert() popups. Built with plain Tailwind (no extra libraries) and
// uses our theme tokens (bg-card / border-line / text-ink) so it follows the
// light + dark mode automatically.
import { useEffect, useId, useRef } from "react";
import { Button } from "@/components/ui/button";

export interface ConfirmModalProps {
  /** Controls visibility — render nothing when false. */
  isOpen: boolean;
  title: string;
  /** Body copy under the title (a plain string is fine). */
  message?: React.ReactNode;
  confirmText?: string;
  cancelText?: string;
  /** "danger" paints the confirm button red (delete / reject / block). */
  variant?: "default" | "danger";
  /** True while the API call is running: spinner + both buttons disabled. */
  isLoading?: boolean;
  /** Extra validation — e.g. disabled until a required reason is typed. */
  confirmDisabled?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  /** Optional extra content between the message and the buttons (a textarea). */
  children?: React.ReactNode;
}

export default function ConfirmModal({
  isOpen,
  title,
  message,
  confirmText = "Confirm",
  cancelText = "Cancel",
  variant = "default",
  isLoading = false,
  confirmDisabled = false,
  onConfirm,
  onCancel,
  children,
}: ConfirmModalProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();

  // Escape closes the modal (but not while a request is running).
  useEffect(() => {
    if (!isOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && !isLoading) onCancel();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isOpen, isLoading, onCancel]);

  // Stop the page behind from scrolling while the modal is open.
  useEffect(() => {
    if (!isOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [isOpen]);

  // Put keyboard focus inside the dialog when it opens.
  useEffect(() => {
    if (isOpen) panelRef.current?.focus();
  }, [isOpen]);

  if (!isOpen) return null;

  const danger = variant === "danger";

  return (
    <div
      // Backdrop click closes the modal (only when the click starts on it).
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !isLoading) onCancel();
      }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm sm:p-6"
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-lg border border-line bg-card p-5 shadow-2xl outline-none animate-in fade-in-0 zoom-in-95 duration-150 sm:p-6"
      >
        <h2 id={titleId} className="font-heading text-lg font-bold text-ink sm:text-xl">
          {title}
        </h2>

        {message && (
          <div className="mt-2 text-sm leading-relaxed text-body">{message}</div>
        )}

        {children && <div className="mt-4">{children}</div>}

        {/* Buttons stack on mobile, sit side by side from sm up */}
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button
            variant="outline"
            onClick={onCancel}
            disabled={isLoading}
            className="border-line bg-card px-5 font-semibold text-ink hover:bg-canvas"
          >
            {cancelText}
          </Button>
          <Button
            onClick={onConfirm}
            disabled={isLoading || confirmDisabled}
            className={`px-5 font-semibold ${
              danger
                ? "bg-red-600 text-white hover:bg-red-700" // solid red for destructive actions
                : "bg-primary text-primary-foreground hover:bg-primary-dark"
            }`}
          >
            {isLoading && (
              <span
                className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
                aria-hidden="true"
              />
            )}
            {isLoading ? "Working…" : confirmText}
          </Button>
        </div>
      </div>
    </div>
  );
}
