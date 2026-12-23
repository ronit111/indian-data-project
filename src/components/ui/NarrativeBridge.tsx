interface NarrativeBridgeProps {
  text: string;
}

/** The sentence that carries the reader from one section to the next. */
export function NarrativeBridge({ text }: NarrativeBridgeProps) {
  return (
    <div className="story-bridge">
      <p>{text}</p>
    </div>
  );
}
