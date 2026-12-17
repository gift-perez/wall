"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  countCharacters,
  createPost,
  MAX_BODY,
  MAX_NAME,
  MAX_PHOTO_BYTES,
  PHOTO_EXTENSIONS,
  uploadPhoto,
  type Post,
} from "@/lib/posts";

const NAME_KEY = "wall-name";

export function Composer({
  disabled,
  onShared,
}: {
  disabled: boolean;
  onShared: (post: Post) => void;
}) {
  const [body, setBody] = useState("");
  const [photo, setPhoto] = useState<{ file: File; preview: string } | null>(null);
  const [sharing, setSharing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  // Remembers a finished upload so retrying a failed post doesn't upload it twice.
  const uploaded = useRef<{ file: File; path: string } | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(NAME_KEY);
      const input = nameRef.current;
      // Leave the box alone if someone has already started typing in it.
      if (saved && input && !input.value) input.value = saved;
    } catch {
      // Storage can be blocked. The name just won't be remembered.
    }
  }, []);

  useEffect(() => {
    if (photo) return () => URL.revokeObjectURL(photo.preview);
  }, [photo]);

  const message = body.trim();
  const remaining = MAX_BODY - countCharacters(message);
  const canShare = !disabled && !sharing && message !== "" && remaining >= 0;

  function choosePhoto(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!PHOTO_EXTENSIONS[file.type]) {
      setError("That file can't be added. Choose a JPG, PNG, GIF or WebP photo.");
    } else if (file.size > MAX_PHOTO_BYTES) {
      setError("That photo is over 5 MB. Choose a smaller one.");
    } else {
      setError(null);
      setPhoto({ file, preview: URL.createObjectURL(file) });
    }
  }

  async function share() {
    if (!canShare) return;
    setSharing(true);
    setError(null);

    let photoPath: string | null = null;
    if (photo) {
      try {
        if (uploaded.current?.file !== photo.file) {
          uploaded.current = { file: photo.file, path: await uploadPhoto(photo.file) };
        }
        photoPath = uploaded.current.path;
      } catch (cause) {
        console.error("Photo upload failed", cause);
        setError("Your photo didn't upload. Try again, or remove it and share the message alone.");
        setSharing(false);
        return;
      }
    }

    const name = nameRef.current?.value.trim() ?? "";
    try {
      const post = await createPost({
        author_name: name || "Guest",
        body: message,
        photo_path: photoPath,
      });
      onShared(post);
      setBody("");
      setPhoto(null);
      uploaded.current = null;
      try {
        localStorage.setItem(NAME_KEY, name);
      } catch {
        // See above.
      }
    } catch (cause) {
      console.error("Sharing failed", cause);
      setError("Your message wasn't shared. Check your connection and try again.");
    }
    setSharing(false);
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        share();
      }}
    >
      <Input
        ref={nameRef}
        aria-label="Your name"
        placeholder="Your name (optional)"
        maxLength={MAX_NAME}
        autoComplete="name"
        disabled={disabled}
        className="mb-2 bg-white sm:w-60"
      />
      <Textarea
        aria-label="Message"
        aria-describedby="characters-left"
        aria-invalid={remaining < 0}
        placeholder="Write something…"
        value={body}
        readOnly={sharing}
        disabled={disabled}
        onChange={(event) => setBody(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) share();
        }}
        className="message-box min-h-24 border-2 border-dashed border-foreground px-3"
      />

      <div className="mt-2 flex items-center gap-3">
        <input
          ref={fileRef}
          type="file"
          accept={Object.keys(PHOTO_EXTENSIONS).join(",")}
          className="hidden"
          aria-label="Photo"
          onChange={choosePhoto}
        />
        <Button
          type="button"
          variant="link"
          className="px-0"
          disabled={disabled || sharing}
          onClick={() => fileRef.current?.click()}
        >
          {photo ? "Change photo" : "Add a photo"}
        </Button>
        <span
          id="characters-left"
          className={`ml-auto text-xs tabular-nums ${
            remaining < 0 ? "font-bold text-destructive" : "text-muted-foreground"
          }`}
        >
          {remaining < 0 ? `${-remaining} over the limit` : `${remaining} left`}
        </span>
        <Button type="submit" disabled={!canShare} className="h-9 px-6 font-bold">
          {sharing ? "Sharing…" : "Share"}
        </Button>
      </div>

      {photo && (
        <div className="mt-2 flex items-end gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photo.preview}
            alt="Photo to share"
            className="max-h-28 max-w-40 border border-input bg-background p-1"
          />
          <Button
            type="button"
            variant="link"
            className="px-0"
            disabled={sharing}
            onClick={() => setPhoto(null)}
          >
            Remove photo
          </Button>
        </div>
      )}

      {error && (
        <p role="alert" className="notice-error mt-2">
          {error}
        </p>
      )}
    </form>
  );
}
