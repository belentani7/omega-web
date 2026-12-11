
/**
 * Three.js Adaptive Tier System for Intel UHD 620
 * Based on BELENTANI belentani-webgl skill specifications
 */

export type Tier = 'low' | 'medium' | 'high';

export interface TierConfig {
  dpr: number;
  maxParticles: number;
  postprocessing: boolean;
  multisampling: number;
  audioFFT: number;
  audioChannels: string[];
}

export const TIER_CONFIGS: Record<Tier, TierConfig> = {
  low: {
    dpr: 1,
    maxParticles: 1500,
    postprocessing: false,
    multisampling: 0,
    audioFFT: 512,
    audioChannels: ['bass'],
  },
  medium: {
    dpr: Math.min(window.devicePixelRatio || 1, 1.25),
    maxParticles: 4000,
    postprocessing: true, // bloom half-res + subtle chromatic aberration
    multisampling: 0,
    audioFFT: 1024,
    audioChannels: ['bass', 'mid'],
  },
  high: {
    dpr: Math.min(window.devicePixelRatio || 1, typeof navigator !== 'undefined' && navigator.gpu ? 2 : 1.5),
    maxParticles: 8000,
    postprocessing: true, // full chain
    multisampling: 4,
    audioFFT: 2048,
    audioChannels: ['bass', 'mid', 'treble', 'beat'],
  },
};

let currentTier: Tier = 'medium';
let frameTimeHistory: number[] = [];
const FRAME_HISTORY_SIZE = 30; // ~500ms at 60fps
let lastDowngrade = 0;
let lastUpgrade = 0;
const HYSTERESIS_MS = 3000;

export function detectGPUTier(): Tier {
  if (typeof window === 'undefined') return 'medium';
  
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
  if (!gl) return 'low';
  
  const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
  if (debugInfo) {
    const renderer = gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL);
    const vendor = gl.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL);
    const rendererLower = renderer.toLowerCase();
    const vendorLower = vendor.toLowerCase();
    
    // Intel UHD 620 detection
    if (rendererLower.includes('intel') || rendererLower.includes('uhd') || rendererLower.includes('iris') ||
        vendorLower.includes('intel')) {
      return 'medium'; // Start at medium for Intel integrated
    }
    
    // Discrete GPU indicators
    if (rendererLower.includes('nvidia') || rendererLower.includes('geforce') || rendererLower.includes('rtx') ||
        rendererLower.includes('amd') || rendererLower.includes('radeon') ||
        vendorLower.includes('nvidia') || vendorLower.includes('amd')) {
      return 'high';
    }
  }
  
  // Fallback: check for WebGL2
  const gl2 = canvas.getContext('webgl2');
  if (!gl2) return 'low';
  
  return 'medium';
}

export function getCurrentTier(): Tier {
  return currentTier;
}

export function setTier(tier: Tier): void {
  currentTier = tier;
  // Dispatch custom event for other systems to react
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('belentani-tier-change', { detail: { tier } }));
  }
}

export function getTierConfig(tier?: Tier): TierConfig {
  return TIER_CONFIGS[tier || currentTier];
}

export function recordFrameTime(frameTime: number): void {
  frameTimeHistory.push(frameTime);
  if (frameTimeHistory.length > FRAME_HISTORY_SIZE) {
    frameTimeHistory.shift();
  }
  
  const now = Date.now();
  const avgFrameTime = frameTimeHistory.reduce((a, b) => a + b, 0) / frameTimeHistory.length;
  
  // Downgrade if sustained high frame time (>22ms = ~45fps)
  if (avgFrameTime > 22 && now - lastDowngrade > HYSTERESIS_MS) {
    if (currentTier === 'high') {
      setTier('medium');
      lastDowngrade = now;
    } else if (currentTier === 'medium') {
      setTier('low');
      lastDowngrade = now;
    }
  }
  
  // Upgrade if sustained low frame time (<12ms = ~83fps) for 3 seconds
  if (avgFrameTime < 12 && now - lastUpgrade > HYSTERESIS_MS && currentTier !== 'high') {
    const detected = detectGPUTier();
    if (detected === 'high' || currentTier === 'low') {
      const newTier = currentTier === 'low' ? 'medium' : 'high';
      setTier(newTier);
      lastUpgrade = now;
    }
  }
}

export function initAdaptiveTier(): void {
  if (typeof window === 'undefined') return;
  
  currentTier = detectGPUTier();
  
  // Listen for prefers-reduced-motion
  const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const handleChange = (e: MediaQueryListEvent) => {
    if (e.matches) {
      setTier('low');
    } else {
      setTier(detectGPUTier());
    }
  };
  mediaQuery.addEventListener('change', handleChange);
  
  // Listen for visibility change to pause
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      window.dispatchEvent(new CustomEvent('belentani-pause'));
    } else {
      window.dispatchEvent(new CustomEvent('belentani-resume'));
    }
  });
  
  // Expose for debugging
  (window as any).__BELENTANI_TIER__ = {
    getTier: getCurrentTier,
    getConfig: getTierConfig,
    setTier,
  };
}

export function createAdaptiveRenderer(
  canvas: HTMLCanvasElement,
  options: { alpha?: boolean; antialias?: boolean } = {}
): THREE.WebGLRenderer {
  const config = getTierConfig();
  
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: options.alpha ?? true,
    antialias: options.antialias ?? config.multisampling > 0,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: false,
  });
  
  renderer.setPixelRatio(config.dpr);
  renderer.setSize(canvas.clientWidth, canvas.clientHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.physicallyCorrectLights = true;
  
  // Auto-resize with ResizeObserver
  const resizeObserver = new ResizeObserver(() => {
    renderer.setSize(canvas.clientWidth, canvas.clientHeight);
    renderer.setPixelRatio(getTierConfig().dpr);
  });
  resizeObserver.observe(canvas);
  
  // Store cleanup
  (renderer as any).__belentaniCleanup = () => {
    resizeObserver.disconnect();
    renderer.dispose();
  };
  
  return renderer;
}
