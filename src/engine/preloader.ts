// Preload gambar sebelum game dimulai dengan progres dan batas waktu maksimum
export function preloadImages(
  urls: string[],
  onProgress?: (loaded: number, total: number) => void,
  timeoutMs = 2500
): Promise<void> {
  const total = urls.length;
  if (total === 0) {
    onProgress?.(1, 1);
    return Promise.resolve();
  }

  return new Promise<void>((resolve) => {
    let loaded = 0;
    let settled = false;

    const finish = () => {
      if (settled) return;
      settled = true;
      onProgress?.(total, total);
      resolve();
    };

    const timer = window.setTimeout(finish, timeoutMs);

    const handleOne = () => {
      loaded += 1;
      if (!settled) {
        onProgress?.(loaded, total);
      }
      if (loaded >= total) {
        window.clearTimeout(timer);
        finish();
      }
    };

    urls.forEach((url) => {
      const img = new Image();
      img.onload = handleOne;
      img.onerror = handleOne;
      img.src = url;
    });
  });
}
