import { useState } from "react";
import { createPortal } from "react-dom";
import { ImageOff } from "lucide-react";
import { usePhotoUrl } from "../../store/photos";

/** Full-screen photo over a dark backdrop. Tap anywhere to close. */
function PhotoViewer({ url, label, onClose }: { url: string; label: string; onClose: () => void }) {
  const frame = document.querySelector(".phone-frame");
  return createPortal(
    <button
      className="photo-viewer"
      type="button"
      onClick={onClose}
      aria-label={`Close photo of ${label}`}
    >
      <img src={url} alt={label} />
    </button>,
    frame ?? document.body,
  );
}

/** A dish photo thumbnail; tapping it opens the photo full-screen (unless zoomable is false). */
export default function PhotoThumb({
  photoId,
  label,
  size,
  zoomable = true,
}: {
  photoId: string;
  label: string;
  size: 48 | 72;
  zoomable?: boolean;
}) {
  const url = usePhotoUrl(photoId);
  const [open, setOpen] = useState(false);
  const style = { width: size, height: size };

  const inner = url ? (
    <img src={url} alt="" />
  ) : (
    <ImageOff size={size > 48 ? 22 : 16} aria-hidden="true" />
  );

  if (!zoomable || !url) {
    return (
      <span className="photo-thumb" style={style} role="img" aria-label={`Photo of ${label}`}>
        {inner}
      </span>
    );
  }

  return (
    <>
      <button
        className="photo-thumb"
        style={style}
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          setOpen(true);
        }}
        aria-label={`Open photo of ${label}`}
      >
        {inner}
      </button>
      {open && <PhotoViewer url={url} label={label} onClose={() => setOpen(false)} />}
    </>
  );
}
