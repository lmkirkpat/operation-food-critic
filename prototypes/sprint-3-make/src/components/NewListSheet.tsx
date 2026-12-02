import { useEffect, useRef, useState } from "react";
import { LoaderCircle } from "lucide-react";
import { usePlaces } from "../store/PlacesStore";
import type { PlaceList } from "../store/types";
import BottomSheet from "./BottomSheet";

export default function NewListSheet({
  onClose,
  onCreated,
}: {
  onClose: () => void;
  onCreated: (list: PlaceList) => void;
}) {
  const { dispatch } = usePlaces();
  const [name, setName] = useState("");
  const [isMaking, setIsMaking] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const makeList = () => {
    const trimmedName = name.trim();
    if (!trimmedName || isMaking) return;
    setIsMaking(true);
    window.setTimeout(() => {
      const list: PlaceList = {
        id: `my-list-${Date.now()}`,
        name: trimmedName,
        from: "made here",
      };
      dispatch({ type: "addList", list });
      setIsMaking(false);
      onCreated(list);
    }, 600);
  };

  return (
    <BottomSheet
      title="New list"
      onClose={onClose}
      footer={
        <button
          className="primary-button sheet-done-button"
          type="button"
          onClick={makeList}
          disabled={!name.trim() || isMaking}
        >
          {isMaking ? (
            <LoaderCircle
              className="spinner"
              size={20}
              aria-label="Making list"
            />
          ) : (
            "Make it"
          )}
        </button>
      }
    >
      <label className="dish-name-field">
        <span>Name</span>
        <input
          ref={inputRef}
          value={name}
          onChange={(event) => setName(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") makeList();
          }}
          placeholder="Date night, road trip…"
        />
      </label>
    </BottomSheet>
  );
}
