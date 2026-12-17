import { Avatar } from "@/components/avatar";
import { photoUrl, type Post } from "@/lib/posts";

/** "3:14pm" today, "December 3, 3:14pm" otherwise, with the year if it's an older one. */
function postedAt(iso: string) {
  const date = new Date(iso);
  const now = new Date();
  const time = date
    .toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })
    .replace(/\s/g, "")
    .toLowerCase();
  if (date.toDateString() === now.toDateString()) return time;
  const day = date.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: date.getFullYear() === now.getFullYear() ? undefined : "numeric",
  });
  return `${day}, ${time}`;
}

export function PostItem({ post, isNew }: { post: Post; isNew: boolean }) {
  return (
    <li
      className={`flex gap-3 border-b-4 border-double border-input px-1 py-3 last:border-b-0 ${isNew ? "post-new" : ""}`}
    >
      <Avatar name={post.author_name} />
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-3">
          <p className="min-w-0 text-sm font-bold break-words text-primary">
            {post.author_name}
          </p>
          <time
            dateTime={post.created_at}
            className="shrink-0 text-xs text-muted-foreground"
          >
            {postedAt(post.created_at)}
          </time>
        </div>
        <p className="mt-1 text-[15px] leading-normal break-words whitespace-pre-wrap">
          {post.body}
        </p>
        {post.photo_path && (
          <a
            href={photoUrl(post.photo_path)}
            target="_blank"
            rel="noreferrer"
            className="mt-2 inline-block"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photoUrl(post.photo_path)}
              alt={`Photo from ${post.author_name}`}
              loading="lazy"
              className="max-h-80 max-w-full rounded-lg"
            />
          </a>
        )}
      </div>
    </li>
  );
}
