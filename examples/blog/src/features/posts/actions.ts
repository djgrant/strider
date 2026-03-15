import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { defineAction, type WebMcpClient } from "../../../../../src/index";
import {
  createBlogPost,
  deleteBlogPost,
  getBlogPost,
  listPostSummariesFiltered,
  publishBlogPost,
  updateBlogPost,
} from "./db";
import type { CreatePostInput, UpdatePostInput } from "./types";

export const listPostsAction = defineAction({
  id: "posts.list",
  description:
    "List blog posts (id/title/status/tags) so you can choose what to open or edit.",
  annotations: { readOnlyHint: true },
  input: z.object({
    query: z
      .string()
      .optional()
      .describe("Filter by title substring (case-insensitive)."),
    status: z
      .enum(["draft", "published"])
      .optional()
      .describe("Filter by post status."),
    tag: z.string().optional().describe("Filter by a tag slug."),
    limit: z
      .number()
      .optional()
      .describe("Max number of results to return (default: 50)."),
  }),
  output: z.array(
    z.object({
      id: z.string(),
      title: z.string(),
      status: z.enum(["draft", "published"]),
      tags: z.array(z.string()),
    }),
  ),
  hook: (fn) => {
    const queryClient = useQueryClient();

    const execute = fn(async (input) => {
      return queryClient.fetchQuery({
        queryKey: ["posts", "summaries", input],
        queryFn: async () => listPostSummariesFiltered(input),
      });
    });

    return { execute };
  },
  agent: (hook) => ({
    execute: hook.execute,
  }),
});

export const getPostAction = defineAction({
  id: "posts.get",
  description: "Fetch a single post (including body) by id.",
  annotations: { readOnlyHint: true },
  input: z.object({
    postId: z.string().describe('Post id like "p2".'),
  }),
  output: z.object({
    id: z.string(),
    title: z.string(),
    body: z.string(),
    tags: z.array(z.string()),
    status: z.enum(["draft", "published"]),
    publishedAt: z.string().datetime().optional(),
  }),
  hook: (fn) => {
    const queryClient = useQueryClient();

    const execute = fn(async ({ postId }: { postId: string }) => {
      return queryClient.fetchQuery({
        queryKey: ["posts", "detail", postId],
        queryFn: async () => getBlogPost(postId),
      });
    });

    return { execute };
  },
  agent: (hook) => ({
    execute: hook.execute,
  }),
});

export const createPostAction = defineAction({
  id: "posts.create",
  description: "Create a new blog post draft",
  input: z.object({
    title: z.string().describe("Post title"),
    body: z.string().describe("Post content as markdown"),
    tags: z.array(z.string()).describe("List of tag slugs"),
  }),
  output: z.object({
    postId: z.string().describe("The created post id"),
  }),
  hook: (fn) => {
    const queryClient = useQueryClient();

    return useMutation<{ postId: string }, Error, CreatePostInput>({
      mutationFn: fn(async (input: CreatePostInput) => createBlogPost(input)),
      onSuccess: async (data) => {
        const { postId } = data;
        await queryClient.invalidateQueries({
          queryKey: ["posts", "summaries"],
        });
        await queryClient.invalidateQueries({
          queryKey: ["posts", "detail", postId],
        });
      },
    });
  },
  agent: (hook) => ({
    execute: hook.mutateAsync,
  }),
});

export const updatePostAction = defineAction({
  id: "posts.update",
  description: "Persist edits to an existing post",
  input: z.object({
    postId: z.string(),
    title: z.string().describe("Updated title"),
    body: z.string().describe("Updated markdown content"),
    tags: z.array(z.string()),
  }),
  output: z.void(),
  hook: (fn) => {
    const queryClient = useQueryClient();

    return useMutation<void, Error, UpdatePostInput>({
      mutationFn: fn(async (input: UpdatePostInput) => updateBlogPost(input)),
      onSuccess: async (_data, input) => {
        await queryClient.invalidateQueries({
          queryKey: ["posts", "summaries"],
        });
        await queryClient.invalidateQueries({
          queryKey: ["posts", "detail", input.postId],
        });
      },
    });
  },
  agent: (hook) => ({
    execute: hook.mutateAsync,
  }),
});

export const publishPostAction = defineAction({
  id: "posts.publish",
  description: "Publish a draft post",
  input: z.object({ postId: z.string() }),
  output: z.object({
    publishedAt: z.string().datetime().describe("When the post went live"),
  }),
  hook: (fn) => {
    const queryClient = useQueryClient();

    return useMutation<{ publishedAt: string }, Error, { postId: string }>({
      mutationFn: fn(async ({ postId }: { postId: string }) =>
        publishBlogPost(postId),
      ),
      onSuccess: async (_data, input) => {
        await queryClient.invalidateQueries({
          queryKey: ["posts", "summaries"],
        });
        await queryClient.invalidateQueries({
          queryKey: ["posts", "detail", input.postId],
        });
      },
    });
  },
  agent: (hook) => ({
    execute: hook.mutateAsync,
  }),
});

export const deletePostAction = defineAction({
  id: "posts.delete",
  description: "Permanently delete a post",
  input: z.object({ postId: z.string() }),
  output: z.object({ ok: z.literal(true) }),
  hook: (fn) => {
    const queryClient = useQueryClient();

    return useMutation<{ ok: true }, Error, { postId: string }>({
      mutationFn: fn(async ({ postId }: { postId: string }) => {
        await deleteBlogPost(postId);
        return { ok: true as const };
      }),
      onSuccess: async (_data, input) => {
        await queryClient.invalidateQueries({
          queryKey: ["posts", "summaries"],
        });
        await queryClient.invalidateQueries({
          queryKey: ["posts", "detail", input.postId],
        });
      },
    });
  },
  agent: (hook) => ({
    execute: async (input: { postId: string }, client?: WebMcpClient) => {
      const perform = () => hook.mutateAsync(input);
      if (client?.requestUserInteraction) {
        await client.requestUserInteraction(perform);
        return { ok: true as const };
      }
      return perform();
    },
  }),
});
