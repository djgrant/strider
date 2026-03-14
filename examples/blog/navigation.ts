type Navigate = (options: { to: string }) => Promise<unknown> | unknown

let navigate: Navigate | null = null

export function setNavigate(next: Navigate | null): void {
  navigate = next
}

export async function navigateTo(to: string): Promise<void> {
  if (!navigate) {
    throw new Error('Navigation is not ready yet')
  }

  await navigate({ to })
}

