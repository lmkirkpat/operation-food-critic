import { createPortal } from "react-dom";

export default function AppToast({ message }: { message: string }) {
  const frame = document.querySelector(".phone-frame");
  return createPortal(
    <div className="app-toast" role="status">
      {message}
    </div>,
    frame ?? document.body,
  );
}
