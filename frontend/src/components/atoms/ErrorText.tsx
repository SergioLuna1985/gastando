export function ErrorText({ error }: { error: unknown }) { return error ? <p role="alert" className="text-sm text-red-700">{error instanceof Error ? error.message : String(error)}</p> : null; }
