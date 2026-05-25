// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function getCFEnv(): Promise<{ DB?: any }> {
  try {
    const { getCloudflareContext } = await import("@opennextjs/cloudflare");
    const ctx = await getCloudflareContext({ async: true });
    return ctx.env as { DB?: any };
  } catch {
    return {};
  }
}
