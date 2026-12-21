"use client";

import { useEffect, useState } from "react";
import { fetchHomeBlogs, type HomeBlog } from "@/lib/api/homeBlogs";

export type HomeBlogsStatus = "loading" | "ready";

/** Published blogs from the CMS. `status` is "loading" until the API has answered (also when it answers with nothing or fails). */
export function useHomeBlogs(): { blogs: HomeBlog[]; status: HomeBlogsStatus } {
  const [state, setState] = useState<{ blogs: HomeBlog[]; status: HomeBlogsStatus }>({
    blogs: [],
    status: "loading",
  });

  useEffect(() => {
    const controller = new AbortController();

    fetchHomeBlogs(controller.signal)
      .then((blogs) => setState({ blogs, status: "ready" }))
      .catch((error: unknown) => {
        if ((error as { name?: string })?.name === "AbortError") return;
        setState({ blogs: [], status: "ready" });
      });

    return () => controller.abort();
  }, []);

  return state;
}