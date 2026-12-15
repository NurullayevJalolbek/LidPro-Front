export async function prepareCrmImage(file: File, kind: "photo" | "logo"): Promise<string> {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 10 * 1024 * 1024) {
    throw new Error("10 MB gacha PNG, JPEG yoki WebP rasm tanlang.");
  }

  const bitmap = await createImageBitmap(file).catch(() => {
    throw new Error("Rasmni ochib bo‘lmadi. Boshqa fayl tanlang.");
  });
  try {
    const scale = Math.min(1, 224 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Rasmni tayyorlab bo‘lmadi.");
    if (kind === "photo") {
      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, canvas.width, canvas.height);
    }
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const format = kind === "logo" ? "image/webp" : "image/jpeg";
    const source = canvas.toDataURL(format, 0.75);
    if (source.length > 90_000) throw new Error("Rasm hajmi juda katta. Boshqa rasm tanlang.");
    return source;
  } finally {
    bitmap.close();
  }
}
