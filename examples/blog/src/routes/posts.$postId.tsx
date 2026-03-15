import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { useConnection, withStriderRoute } from "../../../../src/index";
import { usePostQuery } from "../features/posts/queries";
import {
  deletePostAction,
  getPostAction,
  publishPostAction,
} from "../features/posts/actions";

export const Route = createFileRoute("/posts/$postId")({
  component: PostDetailRoute,
});

const StriderRoute = withStriderRoute(Route, {
  description: "Read a post and perform post-level actions",
  actions: {
    get: getPostAction,
    publish: publishPostAction,
    remove: deletePostAction,
  },
  connections: {
    edit: {
      id: "posts.open_editor",
      to: "/posts/$postId/edit",
      relation: "edit",
      description: "Open the editor for this post",
      params: z.object({
        postId: z.string().describe("The post to edit"),
      }),
    },
    back: {
      id: "posts.back_to_list_from_detail",
      to: "/posts/",
      relation: "back",
      description: "Return to the post list",
    },
  },
});

function PostDetailRoute() {
  const { postId } = StriderRoute.useParams();
  const post = usePostQuery(postId);
  const { publish, remove } = StriderRoute.useActions();
  const { edit, back } = StriderRoute.useConnections();

  const editLink = useConnection(edit, { postId });
  const backLink = useConnection(back);

  const del = remove.use();
  const publishMutation = publish.use();

  if (post.isPending) {
    return (
      <main className="container">
        <div className="card">
          <p className="muted">Loading…</p>
        </div>
      </main>
    );
  }

  if (post.error || !post.data) {
    return (
      <main className="container">
        <div className="card">
          <p className="muted">Post not found.</p>
        </div>
      </main>
    );
  }

  return (
    <main className="container">
      <article className="card" style={{ display: "grid", gap: 14 }}>
        <header>
          <h1 style={{ margin: 0 }}>{post.data.title}</h1>
          <div className="meta">
            <span>Status: {post.data.status}</span>
            <span>Tags: {post.data.tags.join(", ")}</span>
          </div>
        </header>

        <p style={{ margin: 0 }}>{post.data.body}</p>

        <footer className="actions">
          <button type="button" className="button" onClick={backLink.navigate}>
            Back
          </button>
          <button type="button" className="button" onClick={editLink.navigate}>
            Edit
          </button>

          <button
            type="button"
            className="button primary"
            disabled={publishMutation.isPending}
            onClick={() => publishMutation.mutate({ postId })}
          >
            {publishMutation.isPending ? "Publishing…" : "Publish"}
          </button>

          <button
            type="button"
            className="button danger"
            disabled={del.isPending}
            onClick={() => {
              const ok =
                typeof window === "undefined"
                  ? true
                  : window.confirm(`Delete post "${postId}"?`);
              if (!ok) return;
              del.mutate({ postId });
            }}
          >
            {del.isPending ? "Deleting…" : "Delete"}
          </button>
        </footer>
      </article>
    </main>
  );
}
