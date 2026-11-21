"use server";

/** Pretend to archive a message on the server. The client turns the result into a toast. */
export async function archiveMessage(
  id: string,
): Promise<{ ok: boolean; id: string }> {
  await new Promise((resolve) => setTimeout(resolve, 400));
  return { ok: true, id };
}
