import Image from "next/image";

export function DeltaInlineLoader({ label = "Loading Delta" }: { label?: string }) {
  return (
    <div className="delta-inline-loader" role="status" aria-live="polite" aria-label={label}>
      <div className="loading-mark" aria-hidden="true">
        <Image src="/icon.svg" alt="" width={72} height={72} />
      </div>
      <span className="loading-word" aria-hidden="true">DELTA</span>
      <span className="loading-line" aria-hidden="true" />
    </div>
  );
}
