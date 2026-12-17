import { supabase } from "./supabase";

export type Post = {
  id: string;
  author_name: string;
  body: string;
  photo_path: string | null;
  created_at: string;
};

export const MAX_BODY = 280;
export const MAX_NAME = 40;
export const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
const FEED_SIZE = 50;
const BUCKET = "wall-photos";
const COLUMNS = "id, author_name, body, photo_path, created_at";

export const PHOTO_EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/gif": "gif",
  "image/webp": "webp",
};

function client() {
  if (!supabase) throw new Error("Supabase is not configured");
  return supabase;
}

/** Counts characters the way Postgres does, so an emoji isn't counted twice. */
export function countCharacters(text: string) {
  return [...text].length;
}

export async function fetchPosts(): Promise<Post[]> {
  const { data, error } = await client()
    .from("posts")
    .select(COLUMNS)
    .order("created_at", { ascending: false })
    .limit(FEED_SIZE);
  if (error) throw error;
  return data;
}

export async function createPost(post: {
  author_name: string;
  body: string;
  photo_path: string | null;
}): Promise<Post> {
  const { data, error } = await client()
    .from("posts")
    .insert(post)
    .select(COLUMNS)
    .single();
  if (error) throw error;
  return data;
}

export async function uploadPhoto(file: File): Promise<string> {
  const path = `${crypto.randomUUID()}.${PHOTO_EXTENSIONS[file.type]}`;
  const { error } = await client()
    .storage.from(BUCKET)
    .upload(path, file, { contentType: file.type });
  if (error) throw error;
  return path;
}

export function photoUrl(path: string) {
  return client().storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}

/** Combines two lists without duplicates, newest first. */
export function mergePosts(current: Post[], incoming: Post[]) {
  const byId = new Map([...current, ...incoming].map((post) => [post.id, post]));
  return [...byId.values()]
    .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at))
    .slice(0, FEED_SIZE);
}
