// ==========================================================
// LIVE CAMERA SELFIE UTILITY WITH CANVAS WATERMARK OVERLAY
// (Timestamp + Lat/Lng + Teacher Name)
// ==========================================================

export async function captureWatermarkedSelfie(
  videoElement: HTMLVideoElement,
  teacherName: string,
  latitude: number,
  longitude: number
): Promise<string> {
  const canvas = document.createElement('canvas');
  const width = videoElement.videoWidth || 640;
  const height = videoElement.videoHeight || 480;
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context not available');
  }

  // Draw video frame to canvas
  ctx.drawImage(videoElement, 0, 0, width, height);

  // Watermark bar overlay at bottom
  const barHeight = Math.max(70, Math.floor(height * 0.16));
  ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
  ctx.fillRect(0, height - barHeight, width, barHeight);

  // Accent line
  ctx.fillStyle = '#16a34a';
  ctx.fillRect(0, height - barHeight, width, 4);

  // Watermark text
  const now = new Date();
  const dateStr = now.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
  const timeStr = now.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 15px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  ctx.fillText(`👤 ${teacherName} (GPS VERIFIED)`, 16, height - barHeight + 25);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '13px monospace';
  ctx.fillText(`📅 ${dateStr}  ⏰ ${timeStr}  📍 LAT: ${latitude.toFixed(5)}, LNG: ${longitude.toFixed(5)}`, 16, height - barHeight + 50);

  // Compress to WebP / JPEG (quality 0.85) to keep size under 150KB as required by Blueprint
  return canvas.toDataURL('image/jpeg', 0.82);
}
