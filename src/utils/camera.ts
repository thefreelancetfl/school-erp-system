// ==========================================================
// LIVE CAMERA SELFIE, FRAME QUALITY & LIVENESS (BLINK) UTILITY
// Compresses to 360px width / 0.55 JPEG + IST Asia/Kolkata Watermark
// ==========================================================

export interface FrameAnalysis {
  valid: boolean;
  mean: number;
  std: number;
  eyeMean: number;
  reason?: string;
}

/**
 * Analyzes upper camera frame for dark/blank/covered lens and eye-region brightness for blink detection.
 */
export function analyzeFrameQuality(videoElement: HTMLVideoElement): FrameAnalysis {
  const w = 160;
  const h = 120;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx || videoElement.readyState < 2) {
    return { valid: false, mean: 0, std: 0, eyeMean: 0, reason: 'Camera warming up' };
  }

  ctx.drawImage(videoElement, 0, 0, w, h);
  // Analyze upper 70% of frame (face & eyes region)
  const sampleH = Math.floor(h * 0.7);
  const imgData = ctx.getImageData(0, 0, w, sampleH).data;

  let sum = 0;
  let sumSq = 0;
  const count = w * sampleH;
  for (let i = 0; i < imgData.length; i += 4) {
    const lum = 0.299 * imgData[i] + 0.587 * imgData[i + 1] + 0.114 * imgData[i + 2];
    sum += lum;
    sumSq += lum * lum;
  }
  const mean = sum / count;
  const variance = Math.max(0, sumSq / count - mean * mean);
  const std = Math.sqrt(variance);

  // Eye band (middle-upper 25% to 50% height, center 30% to 70% width)
  const eyeX = Math.floor(w * 0.3);
  const eyeY = Math.floor(h * 0.25);
  const eyeW = Math.floor(w * 0.4);
  const eyeH = Math.floor(h * 0.25);
  const eyeData = ctx.getImageData(eyeX, eyeY, eyeW, eyeH).data;
  let eyeSum = 0;
  const eyeCount = eyeW * eyeH;
  for (let i = 0; i < eyeData.length; i += 4) {
    eyeSum += 0.299 * eyeData[i] + 0.587 * eyeData[i + 1] + 0.114 * eyeData[i + 2];
  }
  const eyeMean = eyeSum / Math.max(1, eyeCount);

  if (mean < 20) {
    return { valid: false, mean, std, eyeMean, reason: 'फ्रेम बहुत अंधेरा है (Brightness < 20)' };
  }
  if (std < 8) {
    return { valid: false, mean, std, eyeMean, reason: 'कैमरा लेंस ढका या सपाट है (Low Contrast)' };
  }

  return { valid: true, mean, std, eyeMean };
}

export async function captureWatermarkedSelfie(
  videoElement: HTMLVideoElement,
  teacherName: string,
  latitude: number,
  longitude: number,
  schoolName = 'SARASWATI VIDYA MANDIR',
  distanceMeters = 0
): Promise<string> {
  const quality = analyzeFrameQuality(videoElement);
  if (!quality.valid) {
    throw new Error(quality.reason || 'Invalid camera frame');
  }

  // Scale to 360px width to keep KV/payload compact (~15-30KB)
  const srcW = videoElement.videoWidth || 640;
  const srcH = videoElement.videoHeight || 480;
  const width = 360;
  const height = Math.round((srcH / srcW) * width) || 270;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context not available');
  }

  ctx.drawImage(videoElement, 0, 0, width, height);

  // Watermark bar overlay at bottom
  const barHeight = Math.max(54, Math.floor(height * 0.22));
  ctx.fillStyle = 'rgba(0, 0, 0, 0.78)';
  ctx.fillRect(0, height - barHeight, width, barHeight);

  // Accent line
  ctx.fillStyle = '#10b981';
  ctx.fillRect(0, height - barHeight, width, 3);

  // Strictly format Indian Standard Time (Asia/Kolkata)
  const now = new Date();
  const dateStr = now.toLocaleDateString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const timeStr = now.toLocaleTimeString('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 10.5px sans-serif';
  ctx.fillText(`${teacherName} • ${schoolName.substring(0, 22)}`, 8, height - barHeight + 15);

  ctx.fillStyle = '#6ee7b7';
  ctx.font = 'bold 9.5px monospace';
  ctx.fillText(`${dateStr} | ${timeStr} IST | Dist: ${distanceMeters}m`, 8, height - barHeight + 30);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '9px monospace';
  ctx.fillText(`LAT ${latitude.toFixed(5)}, LNG ${longitude.toFixed(5)} (LIVE)`, 8, height - barHeight + 44);

  return canvas.toDataURL('image/jpeg', 0.55);
}
