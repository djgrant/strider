import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useConnection, withStriderRoute } from "../../../../src/index";
import { createPostAction } from "../features/posts/actions";

export const Route = createFileRoute("/posts/new")({
  component: PostCreateRoute,
});

const StriderRoute = withStriderRoute(Route, {
  description: "Write a new post",
  actions: {
    create: createPostAction,
  },
  connections: {
    back: {
      id: "posts.back_to_list",
      to: "/posts/",
      relation: "back",
      description: "Return to the post list without creating a draft",
    },
  },
});

function PostCreateRoute() {
  const { create } = StriderRoute.useActions();
  const { back } = StriderRoute.useConnections();
  const backLink = useConnection(back);
  const mutation = create.use();

  const [title, setTitle] = useState("A new post");
  const [body, setBody] = useState("Draft content for a brand-new blog post.");
  const [tags, setTags] = useState("agents,webmcp");

  return (
    <main className="container">
      <div className="card">
        <div className="row">
          <h1>New Post</h1>
          <button type="button" className="button" onClick={backLink.navigate}>
            Back to Posts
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
              title,
              body,
              tags: tags
                .split(",")
                .map((tag) => tag.trim())
                .filter(Boolean),
            })
          }
        >
          {mutation.isPending ? "Creating…" : "Create Draft"}
        </button>
      </div>
    </main>
  );
}
