import type { Post } from "../types/post";

const API_BASE_URL = "https://jsonplaceholder.typicode.com";

interface PostsPageResponse {
  posts: Post[];
  totalCount: number;
}

type CacheEntry<TValue> = {
  value: TValue;
  createdAt: number;
};

const CACHE_TTL_MS = 5 * 60 * 1000;
const postsPageCache = new Map<string, CacheEntry<PostsPageResponse>>();
const postCache = new Map<number, CacheEntry<Post>>();

function isFresh<TValue>(entry: CacheEntry<TValue> | undefined): entry is CacheEntry<TValue> {
  return entry !== undefined && Date.now() - entry.createdAt < CACHE_TTL_MS;
}

async function fetchJson<TValue>(url: URL, signal?: AbortSignal): Promise<{ data: TValue; response: Response }> {
  const response = await fetch(url, { signal });

  if (!response.ok) {
    throw new Error(`Ошибка API: ${response.status} ${response.statusText}`);
  }

  const data: unknown = await response.json();

  return {
    data: data as TValue,
    response,
  };
}

export async function getPostsPage(page: number, limit: number, signal?: AbortSignal): Promise<PostsPageResponse> {
  const cacheKey = `${page}:${limit}`;
  const cached = postsPageCache.get(cacheKey);

  if (isFresh(cached)) {
    return cached.value;
  }

  const url = new URL("/posts", API_BASE_URL);
  url.searchParams.set("_page", String(page));
  url.searchParams.set("_limit", String(limit));

  const { data, response } = await fetchJson<Post[]>(url, signal);
  const totalCountHeader = response.headers.get("x-total-count");
  const totalCount = totalCountHeader ? Number(totalCountHeader) : data.length;
  const value: PostsPageResponse = {
    posts: data,
    totalCount: Number.isFinite(totalCount) ? totalCount : data.length,
  };

  postsPageCache.set(cacheKey, {
    value,
    createdAt: Date.now(),
  });

  for (const post of data) {
    postCache.set(post.id, {
      value: post,
      createdAt: Date.now(),
    });
  }

  return value;
}

export async function getPost(postId: number, signal?: AbortSignal): Promise<Post> {
  const cached = postCache.get(postId);

  if (isFresh(cached)) {
    return cached.value;
  }

  const url = new URL(`/posts/${postId}`, API_BASE_URL);
  const { data } = await fetchJson<Post>(url, signal);

  postCache.set(postId, {
    value: data,
    createdAt: Date.now(),
  });

  return data;
}
