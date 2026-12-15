import { del, issueSignedToken, presignUrl, put } from "@vercel/blob";

/** Media baru disimpan di Vercel Blob (private). Penandanya segmen "/vb/". */
export const isBlobPath = (path: string) => path.includes("/vb/");

export async function uploadBlob(path: string, body: ArrayBuffer, contentType: string) {
  await put(path, body, { access: "private", contentType, addRandomSuffix: false });
}

export async function signBlob(path: string, ttlSeconds: number): Promise<string | null> {
  try {
    const validUntil = Date.now() + ttlSeconds * 1000;
    const token = await issueSignedToken({ pathname: path, operations: ["get"], validUntil });
    const { presignedUrl } = await presignUrl(token, {
      operation: "get",
      pathname: path,
      access: "private",
      validUntil,
    });
    return presignedUrl;
  } catch {
    return null;
  }
}

export async function removeBlobs(paths: string[]) {
  await del(paths);
}
