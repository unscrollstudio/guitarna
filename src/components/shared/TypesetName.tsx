/**
 * Exhibitor without a logo: the name is typeset in its place. The size follows the width of the
 * frame and the longest word, so that long names never get cut.
 */
export function TypesetName({ name, maxRem }: { name: string; maxRem: number }) {
  const longest = Math.max(...name.split(/\s+/).map((w) => w.length));
  return (
    <span className="absolute inset-0 grid place-items-center p-1 text-center [container-type:inline-size]" dir="ltr">
      <span
        className="font-black uppercase leading-tight tracking-tight text-ink"
        style={{ fontSize: `min(${maxRem}rem, ${(118 / longest).toFixed(1)}cqw)` }}
      >
        {name}
      </span>
    </span>
  );
}
