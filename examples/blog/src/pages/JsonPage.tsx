export function JsonPage({ title, data }: { title: string; data: unknown }) {
  return (
    <main className="container">
      <div className="card" style={{ display: 'grid', gap: 14 }}>
        <header>
          <h1 style={{ margin: 0 }}>{title}</h1>
          <p className="muted" style={{ margin: 0 }}>
            These routes exist so the Strider map and MCP projection are available from TanStack Router.
          </p>
        </header>

        <pre style={{ margin: 0, overflow: 'auto' }}>
          <code>{JSON.stringify(data, null, 2)}</code>
        </pre>
      </div>
    </main>
  )
}

