"use client";

import { useCallback, useEffect, useState } from "react";
import { Composer } from "@/components/composer";
import { PostItem } from "@/components/post-item";
import { Button } from "@/components/ui/button";
import { fetchPosts, mergePosts, type Post } from "@/lib/posts";
import { supabase } from "@/lib/supabase";

export function Wall() {
  const [posts, setPosts] = useState<Post[] | null>(null);
  const [newIds, setNewIds] = useState<ReadonlySet<string>>(new Set());
  const [loadFailed, setLoadFailed] = useState(false);
  const [liveLost, setLiveLost] = useState(false);

  const load = useCallback(() => {
    fetchPosts().then(
      (latest) => {
        setPosts((current) => mergePosts(current ?? [], latest));
        setLoadFailed(false);
      },
      (cause) => {
        console.error("Loading posts failed", cause);
        setLoadFailed(true);
      },
    );
  }, []);

  // Your own post arrives twice, from the insert and from Realtime. Merging by
  // id keeps one copy.
  const addPost = useCallback((post: Post) => {
    setPosts((current) => mergePosts(current ?? [], [post]));
    setNewIds((current) => new Set(current).add(post.id));
  }, []);

  useEffect(() => {
    if (!supabase) return;
    const db = supabase;
    const channel = db
      .channel("wall-posts")
      .on<Post>(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "posts" },
        (change) => addPost(change.new),
      )
      .subscribe((status) => {
        setLiveLost(status === "CHANNEL_ERROR" || status === "TIMED_OUT");
        // Also runs after a reconnect, picking up anything missed meanwhile.
        if (status === "SUBSCRIBED") load();
      });
    // Don't wait for Realtime before showing the feed.
    load();
    return () => {
      db.removeChannel(channel);
    };
  }, [addPost, load]);

  return (
    <>
      <Composer disabled={!supabase} onShared={addPost} />

      {!supabase && (
        <p className="notice mt-3">
          This wall isn&apos;t connected to its database yet. Add the two Supabase values
          listed in .env.example, then restart the app.
        </p>
      )}
      {loadFailed && (
        <div role="alert" className="notice-error mt-3">
          The wall didn&apos;t load.{" "}
          <Button variant="link" className="h-auto p-0" onClick={load}>
            Try again
          </Button>
        </div>
      )}
      {liveLost && !loadFailed && (
        <p role="status" className="notice mt-3">
          Live updates are paused while the wall reconnects. Refresh to see the latest posts.
        </p>
      )}

      {supabase && !posts && !loadFailed && (
        <p role="status" className="px-2 py-6 text-sm text-muted-foreground">
          Loading posts…
        </p>
      )}
      {posts?.length === 0 && (
        <p className="px-2 py-6 text-sm text-muted-foreground">
          Nobody has written here yet. Be the first.
        </p>
      )}
      {posts && posts.length > 0 && (
        <ul aria-label="Posts" className="mt-4">
          {posts.map((post) => (
            <PostItem key={post.id} post={post} isNew={newIds.has(post.id)} />
          ))}
        </ul>
      )}
    </>
  );
}
