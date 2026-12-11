import test from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_MOBILE_SETTINGS,
  LEGACY_GAMEPAD_MODE_KEY,
  MOBILE_SETTINGS_STORAGE_KEY,
  computeControlCssVars,
  getJoystickDeadzoneRatio,
  loadMobileSettings,
  sanitizeMobileSettings,
  saveMobileSettings
} from "./mobileSettings";

function createMemoryStorage(initial: Record<string, string> = {}) {
  const map = new Map<string, string>(Object.entries(initial));
  return {
    getItem(key: string) {
      return map.has(key) ? map.get(key)! : null;
    },
    setItem(key: string, value: string) {
      map.set(key, value);
    }
  };
}

test("sanitizeMobileSettings clamps out-of-range numeric values and invalid enums", () => {
  const clean = sanitizeMobileSettings({
    gamepadMode: "invalid" as any,
    joystickSize: 9.5,
    buttonSize: 0.1,
    controlsOpacity: 0.05,
    bottomOffset: 500,
    joystickSensitivity: "extreme" as any,
    handedness: "middle" as any,
    tapToAttack: false,
    hapticsEnabled: false,
    screenShake: false
  });

  assert.equal(clean.gamepadMode, "auto");
  assert.equal(clean.joystickSize, 1.5);
  assert.equal(clean.buttonSize, 0.75);
  assert.equal(clean.controlsOpacity, 0.35);
  assert.equal(clean.bottomOffset, 64);
  assert.equal(clean.joystickSensitivity, "normal");
  assert.equal(clean.handedness, "right");
  assert.equal(clean.tapToAttack, false);
  assert.equal(clean.hapticsEnabled, false);
  assert.equal(clean.screenShake, false);
});

test("loadMobileSettings migrates legacy cp_gamepad_mode when v1 key does not exist", () => {
  const store = createMemoryStorage({ [LEGACY_GAMEPAD_MODE_KEY]: "show" });
  const loaded = loadMobileSettings(store);
  assert.equal(loaded.gamepadMode, "show");
  assert.equal(loaded.joystickSize, DEFAULT_MOBILE_SETTINGS.joystickSize);
});

test("saveMobileSettings persists full config and restores accurately", () => {
  const store = createMemoryStorage();
  saveMobileSettings(
    {
      ...DEFAULT_MOBILE_SETTINGS,
      gamepadMode: "show",
      joystickSize: 1.35,
      buttonSize: 1.2,
      controlsOpacity: 0.65,
      bottomOffset: 36,
      joystickSensitivity: "high",
      handedness: "left",
      tapToAttack: false,
      hapticsEnabled: false,
      screenShake: false
    },
    store
  );

  assert.ok(store.getItem(MOBILE_SETTINGS_STORAGE_KEY));
  assert.equal(store.getItem(LEGACY_GAMEPAD_MODE_KEY), "show");

  const reloaded = loadMobileSettings(store);
  assert.equal(reloaded.gamepadMode, "show");
  assert.equal(reloaded.joystickSize, 1.35);
  assert.equal(reloaded.buttonSize, 1.2);
  assert.equal(reloaded.controlsOpacity, 0.65);
  assert.equal(reloaded.bottomOffset, 36);
  assert.equal(reloaded.joystickSensitivity, "high");
  assert.equal(reloaded.handedness, "left");
  assert.equal(reloaded.tapToAttack, false);
  assert.equal(reloaded.hapticsEnabled, false);
  assert.equal(reloaded.screenShake, false);
});

test("getJoystickDeadzoneRatio scales inversely with sensitivity", () => {
  const low = getJoystickDeadzoneRatio("low");
  const normal = getJoystickDeadzoneRatio("normal");
  const high = getJoystickDeadzoneRatio("high");
  assert.ok(high < normal && normal < low);
});

test("computeControlCssVars outputs proportional pixel sizes and opacity", () => {
  const vars = computeControlCssVars({
    ...DEFAULT_MOBILE_SETTINGS,
    joystickSize: 1.5,
    buttonSize: 1.25,
    controlsOpacity: 0.7,
    bottomOffset: 40
  });

  assert.equal(vars["--joy-base-size"], "189px");
  assert.equal(vars["--joy-handle-size"], "84px");
  assert.equal(vars["--action-btn-size"], "70px");
  assert.equal(vars["--attack-btn-size"], "65px");
  assert.equal(vars["--controls-opacity"], "0.7");
  assert.equal(vars["--controls-bottom-offset"], "40px");
});
