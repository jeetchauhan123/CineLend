import { useEffect, useRef } from "react";

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(",");

/*
 * Basic accessibility behaviour for a modal dialog:
 *  - Escape closes it
 *  - focus moves into it, stays inside while tabbing, and returns afterwards
 *  - the page behind it does not scroll
 *
 * Usage:
 *   const dialogRef = useModalA11y(isOpen, onClose);
 *   <div ref={dialogRef} role="dialog" aria-modal="true" tabIndex={-1}>...</div>
 */
function useModalA11y(isOpen, onClose) {
  const containerRef = useRef(null);
  const onCloseRef = useRef(onClose);

  // Always call the latest onClose without re-running the effect below
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;

    const container = containerRef.current;
    const previouslyFocused = document.activeElement;
    const previousOverflow = document.body.style.overflow;

    const getFocusable = () =>
      container
        ? Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR))
        : [];

    // Lock page scrolling while the dialog is open
    document.body.style.overflow = "hidden";

    // Move focus into the dialog (unless something inside, such as an
    // autoFocus input, already has it)
    if (container && !container.contains(document.activeElement)) {
      (getFocusable()[0] || container).focus();
    }

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onCloseRef.current?.();
        return;
      }

      if (event.key !== "Tab" || !container) return;

      const focusable = getFocusable();

      if (focusable.length === 0) {
        event.preventDefault();
        container.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      const isInside = container.contains(active);

      // Keep Tab / Shift+Tab inside the dialog
      if (event.shiftKey && (active === first || !isInside)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || !isInside)) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);

      document.body.style.overflow = previousOverflow;

      // Give focus back to what was focused before the dialog opened
      if (previouslyFocused instanceof HTMLElement) {
        previouslyFocused.focus();
      }
    };
  }, [isOpen]);

  return containerRef;
}

export default useModalA11y;
