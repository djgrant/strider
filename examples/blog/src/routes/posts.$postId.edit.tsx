import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { useEffect, useState } from "react";
import { useConnection, withStriderRoute } from "../../../../src/index";
import { usePostQuery } from "../features/posts/queries";
import { updatePostAction } from "../features/posts/actions";

export const Route = createFileRoute("/posts/$postId/edit")({
  component: PostEditRoute,
});

const StriderRoute = withStriderRoute(Route, {
  description: "Edit an existing post",
  actions: {
    update: updatePostAction,
  },
  connections: {
    back: {
      id: "posts.back_to_detail",
      to: "/posts/$postId",
      relation: "back",
      description: "Return to the post detail view",
      params: z.object({
        postId: z.string().describe("The post to reopen"),
      }),
    },
  },
});

function PostEditRoute() {
  const { postId } = StriderRoute.useParams();
  const post = usePostQuery(postId);
  const { update } = StriderRoute.useActions();
  const { back } = StriderRoute.useConnections();

  const detailLink = useConnection(back, { postId });
  const mutation = update.use();

  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [tags, setTags] = useState("");

  useEffect(() => {
    if (!post.data) return;
    setTitle(post.data.title);
    setBody(post.data.body);
    setTags(post.data.tags.join(","));
  }, [post.data]);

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
      <div className="card">
        <div className="row">
          <h1>Edit Post</h1>
          <button
            type="button"
            className="button"
            onClick={detailLink.navigate}
          >
            Back to Post
          </button>
        </div>

        <label className="field">
          <span>Title</span>
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
          />
        </label>

        <label className="field">
          <span>Body</span>
          <textarea
            rows={8}
            value={body}
            onChange={(event) => setBody(event.target.value)}
          />
        </label>

        <label className="field">
          <span>Tags</span>
          <input
            value={tags}
            onChange={(event) => setTags(event.target.value)}
          />
        </label>

        <button
          type="button"
          className="button primary"
          disabled={mutation.isPending}
          onClick={() =>
            mutation.mutate({
              postId,
              title,
              body,
              tags: tags
                .split(",")
                .map((tag) => tag.trim())
                .filter(Boolean),
            })
          }
        >
          {mutation.isPending ? "Saving…" : "Save Changes"}
        </button>
      </div>
    </main>
  );
}
