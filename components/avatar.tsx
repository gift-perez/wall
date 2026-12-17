import { profile } from "@/lib/profile";

// All dark enough for white initials to stay readable.
const COLORS = ["#8a4b2a", "#2f6b4f", "#6a4a8c", "#9a3b5b", "#3f5f7d", "#6b6420"];

function colorFor(name: string) {
  let hash = 0;
  for (const character of name) hash = (hash * 31 + character.codePointAt(0)!) % 9973;
  return COLORS[hash % COLORS.length];
}

function initials(name: string) {
  const words = name.trim().split(/\s+/);
  const picked = words.length > 1 ? [words[0], words[words.length - 1]] : words;
  return picked
    .map((word) => [...word][0])
    .join("")
    .toUpperCase();
}

/** The wall owner's photo on their own posts, initials for everyone else. */
export function Avatar({ name }: { name: string }) {
  const shape = "size-12 shrink-0 rounded-sm";
  if (name === profile.name) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={profile.photo}
        alt=""
        width={48}
        height={48}
        className={`${shape} object-cover`}
      />
    );
  }
  return (
    <span
      aria-hidden
      className={`${shape} flex items-center justify-center text-base font-bold text-white`}
      style={{ backgroundColor: colorFor(name) }}
    >
      {initials(name)}
    </span>
  );
}
