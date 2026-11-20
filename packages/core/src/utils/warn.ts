const warned = new Set<string>();

function isProduction(): boolean {
  const runtime = globalThis as {
    process?: { env?: Record<string, string | undefined> };
  };
  return runtime.process?.env?.NODE_ENV === "production";
}

/**
 * Log a development warning once per key. Silent in production builds.
 * Framework-neutral so every adapter shares the same wording.
 */
export function warnOnce(key: string, message: string): void {
  if (isProduction() || warned.has(key)) {
    return;
  }
  warned.add(key);
  console.warn(`[notice] ${message}`);
}
