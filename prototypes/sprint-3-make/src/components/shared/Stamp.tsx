import { usePlaces } from "../../store/PlacesStore";

export default function Stamp({
  rating,
  size = "s",
  placeName,
  date,
}: {
  rating: number;
  size?: "s" | "m" | "l";
  placeName?: string;
  date?: string;
}) {
  const { state } = usePlaces();
  const label = state.ratingLabels[rating] ?? "";

  return (
    <span
      className={`rating-stamp rating-stamp-${size}`}
      role="img"
      aria-label={`Rated ${rating} of 5, ${label}`}
    >
      {size === "l" && placeName && (
        <span className="stamp-place">{placeName}</span>
      )}
      <strong>{rating}</strong>
      {size === "l" && date && <span className="stamp-date">{date}</span>}
    </span>
  );
}
