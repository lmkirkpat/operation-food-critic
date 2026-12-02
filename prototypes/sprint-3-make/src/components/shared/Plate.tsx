import type { ReactNode } from "react";

export default function Plate({
  line,
  title,
  back,
  action,
}: {
  line: string;
  title: string;
  back?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <header className={`plate ${back ? "has-back" : ""}`}>
      {back && <div className="plate-back-row">{back}</div>}
      <div className="plate-main">
        <div className="plate-copy">
          <p>{line}</p>
          <h1>{title}</h1>
        </div>
        {action}
      </div>
    </header>
  );
}
