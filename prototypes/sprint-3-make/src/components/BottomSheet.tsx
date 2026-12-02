import { useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

export default function BottomSheet({
  title,
  children,
  footer,
  onClose,
  className,
}: {
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  onClose: () => void;
  className?: string;
}) {
  const [closing, setClosing] = useState(false);
  const frame = document.querySelector(".phone-frame");
  const requestClose = () => {
    if (closing) return;
    setClosing(true);
    window.setTimeout(onClose, 200);
  };
  const sheet = (
    <div
      className={`sheet-backdrop ${closing ? "closing" : ""}`}
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) requestClose();
      }}
    >
      <section
        className={`bottom-sheet ${className ?? ""} ${
          closing ? "closing" : ""
        }`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="sheet-handle" aria-hidden="true" />
        <header className="sheet-header">
          <h2>{title}</h2>
        </header>
        <div className="sheet-options">{children}</div>
        {footer && <footer className="sheet-footer">{footer}</footer>}
      </section>
    </div>
  );

  return createPortal(sheet, frame ?? document.body);
}
