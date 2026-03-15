import type { MouseEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { useConnection, withStriderRoute } from "../../../../src/index";
import {
  usePostSummariesQuery,
  type BlogPostSummary,
} from "../features/posts/queries";
import { listPostsAction } from "../features/posts/actions";

export const Route = createFileRoute("/posts/")({
  component: PostsListRoute,
});

const StriderRoute = withStriderRoute(Route, {
  description: "Browse and search all posts",
  actions: {
    list: listPostsAction,
  },
  connections: {
    openPost: {
      id: "posts.open",
      to: "/posts/$postId",
      relation: "view",
      description: "Open a specific post in the UI by id.",
      params: z.object({
        postId: z.string().describe("The post to view"),
      }),
    },
    openCreate: {
      id: "posts.open_create",
      to: "/posts/new",
      relation: "create",
      description: "Navigate to the create post form",
    },
  },
});

function PostRow(props: { post: BlogPostSummary }) {
  const { openPost } = StriderRoute.useConnections();
  const view = useConnection(openPost, { postId: props.post.id });

  return (
    <li className="post">
      <h2>{props.post.title}</h2>
      <p style={{ margin: 0 }}>{props.post.excerpt}</p>
      <div className="meta">
        <span>Status: {props.post.status}</span>
        <span>Id: {props.post.id}</span>
      </div>
      <a
        href={view.href}
        onClick={(event: MouseEvent<HTMLAnchorElement>) => {
          event.preventDefault();
          view.navigate();
        }}
      >
        View
      </a>
    </li>
  );
}

function PostsListRoute() {
  const posts = usePostSummariesQuery();
  const { openCreate } = StriderRoute.useConnections();
  const createRoute = useConnection(openCreate);

  return (
    <main className="container">
      <div className="card">
        <div className="row">
          <h1>Posts</h1>
          <button
            type="button"
            className="button primary"
            onClick={createRoute.navigate}
          >
            New Post
          </button>
        </div>

        {posts.isPending ? <p className="muted">Loading…</p> : null}
        {posts.error ? <p className="muted">Failed to load posts.</p> : null}

        <ul className="posts">
          {(posts.data ?? []).map((post) => (
            <PostRow key={post.id} post={post} />
          ))}
        </ul>
      </div>
    </main>
  );
}
