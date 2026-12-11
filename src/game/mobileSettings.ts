export type GamepadMode = "auto" | "show" | "hide";
export type JoystickSensitivity = "low" | "normal" | "high";
export type HandednessMode = "right" | "left";

export interface MobileGameplaySettings {
  gamepadMode: GamepadMode;
  joystickSize: number;        // 0.70 .. 1.50 (default 1.0)
  buttonSize: number;          // 0.75 .. 1.45 (default 1.0)
  controlsOpacity: number;     // 0.35 .. 1.00 (default 0.90)
  bottomOffset: number;        // 8 .. 64 px   (default 12)
  joystickSensitivity: JoystickSensitivity;
  handedness: HandednessMode;
  tapToAttack: boolean;
  hapticsEnabled: boolean;
  screenShake: boolean;
}

export const MOBILE_SETTINGS_STORAGE_KEY = "cp_mobile_settings_v1";
export const LEGACY_GAMEPAD_MODE_KEY = "cp_gamepad_mode";

export const DEFAULT_MOBILE_SETTINGS: MobileGameplaySettings = {
  gamepadMode: "auto",
  joystickSize: 1.0,
  buttonSize: 1.0,
  controlsOpacity: 0.9,
  bottomOffset: 12,
  joystickSensitivity: "normal",
  handedness: "right",
  tapToAttack: true,
  hapticsEnabled: true,
  screenShake: true
};

export function clampNumber(value: unknown, min: number, max: number, fallback: number): number {
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.round(n * 100) / 100));
}

export function sanitizeMobileSettings(raw: Partial<MobileGameplaySettings> | null | undefined): MobileGameplaySettings {
  const input = raw && typeof raw === "object" ? raw : {};
  const gamepadMode: GamepadMode =
    input.gamepadMode === "auto" || input.gamepadMode === "show" || input.gamepadMode === "hide"
      ? input.gamepadMode
      : DEFAULT_MOBILE_SETTINGS.gamepadMode;

  const joystickSensitivity: JoystickSensitivity =
    input.joystickSensitivity === "low" ||
    input.joystickSensitivity === "normal" ||
    input.joystickSensitivity === "high"
      ? input.joystickSensitivity
      : DEFAULT_MOBILE_SETTINGS.joystickSensitivity;

  const handedness: HandednessMode =
    input.handedness === "right" || input.handedness === "left"
      ? input.handedness
      : DEFAULT_MOBILE_SETTINGS.handedness;

  return {
    gamepadMode,
    joystickSize: clampNumber(input.joystickSize, 0.7, 1.5, DEFAULT_MOBILE_SETTINGS.joystickSize),
    buttonSize: clampNumber(input.buttonSize, 0.75, 1.45, DEFAULT_MOBILE_SETTINGS.buttonSize),
    controlsOpacity: clampNumber(input.controlsOpacity, 0.35, 1.0, DEFAULT_MOBILE_SETTINGS.controlsOpacity),
    bottomOffset: Math.round(clampNumber(input.bottomOffset, 8, 64, DEFAULT_MOBILE_SETTINGS.bottomOffset)),
    joystickSensitivity,
    handedness,
    tapToAttack:
      typeof input.tapToAttack === "boolean" ? input.tapToAttack : DEFAULT_MOBILE_SETTINGS.tapToAttack,
    hapticsEnabled:
      typeof input.hapticsEnabled === "boolean" ? input.hapticsEnabled : DEFAULT_MOBILE_SETTINGS.hapticsEnabled,
    screenShake:
      typeof input.screenShake === "boolean" ? input.screenShake : DEFAULT_MOBILE_SETTINGS.screenShake
  };
}

export function loadMobileSettings(storage?: Pick<Storage, "getItem"> | null): MobileGameplaySettings {
  const store = storage ?? (typeof localStorage !== "undefined" ? localStorage : null);
  if (!store) return { ...DEFAULT_MOBILE_SETTINGS };

  try {
    const rawJson = store.getItem(MOBILE_SETTINGS_STORAGE_KEY);
    if (rawJson) {
      const parsed = JSON.parse(rawJson);
      return sanitizeMobileSettings(parsed);
    }
    const legacyMode = store.getItem(LEGACY_GAMEPAD_MODE_KEY);
    if (legacyMode === "auto" || legacyMode === "show" || legacyMode === "hide") {
      return sanitizeMobileSettings({ gamepadMode: legacyMode });
    }
  } catch {
    // Ignore corrupt JSON and fall back cleanly
  }
  return { ...DEFAULT_MOBILE_SETTINGS };
}

export function saveMobileSettings(
  settings: MobileGameplaySettings,
  storage?: Pick<Storage, "setItem"> | null
): MobileGameplaySettings {
  const clean = sanitizeMobileSettings(settings);
  const store = storage ?? (typeof localStorage !== "undefined" ? localStorage : null);
  if (store) {
    try {
      store.setItem(MOBILE_SETTINGS_STORAGE_KEY, JSON.stringify(clean));
      store.setItem(LEGACY_GAMEPAD_MODE_KEY, clean.gamepadMode);
    } catch {
      // Ignore storage quota errors
    }
  }
  return clean;
}

export function getJoystickDeadzoneRatio(sensitivity: JoystickSensitivity): number {
  switch (sensitivity) {
    case "high":
      return 0.14;
    case "low":
      return 0.3;
    case "normal":
    default:
      return 0.22;
  }
}

export function computeControlCssVars(settings: MobileGameplaySettings): Record<string, string> {
  const clean = sanitizeMobileSettings(settings);
  const basePx = Math.round(126 * clean.joystickSize);
  const containerPx = Math.round(138 * clean.joystickSize);
  const handlePx = Math.round(56 * clean.joystickSize);
  const gripPx = Math.round(26 * clean.joystickSize);
  const actionBtnPx = Math.round(56 * clean.buttonSize);
  const attackBtnPx = Math.round(52 * clean.buttonSize);

  return {
    "--joy-scale": String(clean.joystickSize),
    "--joy-container-size": `${containerPx}px`,
    "--joy-base-size": `${basePx}px`,
    "--joy-handle-size": `${handlePx}px`,
    "--joy-grip-size": `${gripPx}px`,
    "--btn-scale": String(clean.buttonSize),
    "--action-btn-size": `${actionBtnPx}px`,
    "--attack-btn-size": `${attackBtnPx}px`,
    "--controls-opacity": String(clean.controlsOpacity),
    "--controls-bottom-offset": `${clean.bottomOffset}px`
  };
}

export function applyMobileSettingsToDom(settings: MobileGameplaySettings): MobileGameplaySettings {
  const clean = sanitizeMobileSettings(settings);
  if (typeof window !== "undefined") {
    (window as any).CP_MOBILE_SETTINGS = {
      ...clean,
      deadzoneRatio: getJoystickDeadzoneRatio(clean.joystickSensitivity)
    };
  }
  if (typeof document !== "undefined") {
    const gc = document.getElementById("game-container");
    if (gc) {
      gc.classList.remove("force-virtual-gamepad", "hide-virtual-gamepad", "left-handed-controls");
      if (clean.gamepadMode === "show") gc.classList.add("force-virtual-gamepad");
      else if (clean.gamepadMode === "hide") gc.classList.add("hide-virtual-gamepad");
      if (clean.handedness === "left") gc.classList.add("left-handed-controls");

      const cssVars = computeControlCssVars(clean);
      for (const [key, val] of Object.entries(cssVars)) {
        gc.style.setProperty(key, val);
      }
    }
  }
  return clean;
}
