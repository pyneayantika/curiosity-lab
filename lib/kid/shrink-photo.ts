/**
 * Runs in the browser. Turns any camera photo into a JPEG no larger than 1024 px, so it uploads
 * quickly on slow 4G and stays well under 4 MB. Redrawing also drops metadata; the server
 * removes it again anyway (CLAUDE.md section 5).
 */
const MAX_SIDE = 1024;

export async function shrinkPhoto(file: File): Promise<Blob> {
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85));
    if (blob) return blob;
  } catch {
    // Fall through: send the original if the browser cannot redraw it.
  }
  return file;
}
