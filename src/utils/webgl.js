// Safely detect whether WebGL is supported in the current browser/device.
export function isWebGLSupported() {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return false;
  }

  try {
    const canvas = document.createElement('canvas');
    if (!window.WebGLRenderingContext) return false;

    const gl =
      canvas.getContext('webgl2') ||
      canvas.getContext('webgl') ||
      canvas.getContext('experimental-webgl');

    if (!gl) return false;

    // Clean up temporary probe context so we don't hit context limits on mobile.
    const loseExt = gl.getExtension && gl.getExtension('WEBGL_lose_context');
    if (loseExt) loseExt.loseContext();

    return true;
  } catch {
    return false;
  }
}
