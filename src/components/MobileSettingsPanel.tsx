import React from "react";
import {
  DEFAULT_MOBILE_SETTINGS,
  GamepadMode,
  HandednessMode,
  JoystickSensitivity,
  MobileGameplaySettings
} from "../game/mobileSettings";

interface MobileSettingsPanelProps {
  settings: MobileGameplaySettings;
  onChange: (patch: Partial<MobileGameplaySettings>) => void;
  onReset: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
  showGuide?: boolean;
}

const JOYSTICK_PRESETS: { label: string; value: number }[] = [
  { label: "Chico", value: 0.8 },
  { label: "Normal", value: 1.0 },
  { label: "Grande", value: 1.25 },
  { label: "XL", value: 1.45 }
];

export const MobileSettingsPanel: React.FC<MobileSettingsPanelProps> = ({
  settings,
  onChange,
  onReset,
  isMuted,
  onToggleMute,
  showGuide = false
}) => {
  const isLeft = settings.handedness === "left";
  const joyPreviewPx = Math.round(44 * settings.joystickSize);
  const knobPreviewPx = Math.round(20 * settings.joystickSize);
  const btnPreviewPx = Math.round(22 * settings.buttonSize);
  const atkPreviewPx = Math.round(20 * settings.buttonSize);
  const previewBottomPx = Math.round(6 + ((settings.bottomOffset - 8) / 56) * 18);

  return (
    <div className="space-y-3.5 font-sans text-xs text-slate-200 select-none" data-testid="mobile-settings-panel">
      {/* Live Visual Preview of Controls */}
      <div className="rounded-xl border border-sky-500/40 bg-[#080d18] !p-3">
        <div className="flex items-center justify-between !mb-2">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-sky-300">
            📱 Vista previa en pantalla
          </span>
          <span className="text-[11px] font-bold text-slate-400">
            {settings.gamepadMode === "hide"
              ? "Ocultos"
              : `${Math.round(settings.joystickSize * 100)}% Joy · ${Math.round(settings.controlsOpacity * 100)}% Opac.`}
          </span>
        </div>

        <div
          className="relative w-full h-[94px] rounded-lg border border-slate-700/80 bg-gradient-to-b from-[#132238] via-[#1c3329] to-[#12241c] overflow-hidden"
          aria-label="Vista previa del joystick y botones"
        >
          {/* Mini road hint */}
          <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-5 bg-slate-800/70 border-y border-dashed border-amber-300/30" />

          {settings.gamepadMode === "hide" ? (
            <div className="absolute inset-0 flex items-center justify-center text-[11px] font-bold text-slate-300 bg-black/40">
              Controles táctiles ocultos (solo teclado / clic)
            </div>
          ) : (
            <div
              className={`absolute inset-x-3 flex items-end justify-between pointer-events-none transition-all duration-150 ${
                isLeft ? "flex-row-reverse" : "flex-row"
              }`}
              style={{
                bottom: `${previewBottomPx}px`,
                opacity: settings.controlsOpacity
              }}
            >
              {/* Preview Joystick */}
              <div
                className="rounded-full border-2 border-emerald-400/75 bg-slate-950/75 flex items-center justify-center shadow-[0_0_10px_rgba(74,222,128,0.28)] transition-all duration-150"
                style={{ width: `${joyPreviewPx}px`, height: `${joyPreviewPx}px` }}
              >
                <div
                  className="rounded-full border-2 border-amber-400/90 bg-slate-800 shadow-inner transition-all duration-150"
                  style={{ width: `${knobPreviewPx}px`, height: `${knobPreviewPx}px` }}
                />
              </div>

              {/* Preview Action Buttons */}
              <div
                className={`flex items-end gap-1.5 transition-all duration-150 ${
                  isLeft ? "flex-row-reverse" : "flex-row"
                }`}
              >
                <div
                  className="rounded-full bg-amber-700 border-2 border-amber-400 text-white flex items-center justify-center font-bold shadow"
                  style={{
                    width: `${atkPreviewPx}px`,
                    height: `${atkPreviewPx}px`,
                    fontSize: `${Math.max(9, Math.round(10 * settings.buttonSize))}px`
                  }}
                >
                  👊
                </div>
                <div
                  className="rounded-full bg-red-600 border-2 border-red-300 text-white flex items-center justify-center font-extrabold shadow"
                  style={{
                    width: `${btnPreviewPx}px`,
                    height: `${btnPreviewPx}px`,
                    fontSize: `${Math.max(9, Math.round(10 * settings.buttonSize))}px`
                  }}
                >
                  A
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Gamepad Visibility Mode */}
      <div className="rounded-xl border border-slate-800 bg-[#111524] !p-3 space-y-2">
        <div className="flex items-center justify-between">
          <span className="font-extrabold text-slate-100">🎮 Botones táctiles</span>
          <span className="text-[11px] text-sky-300 font-bold">
            {settings.gamepadMode === "auto"
              ? "Automático"
              : settings.gamepadMode === "show"
              ? "Siempre visibles"
              : "Ocultos"}
          </span>
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          {(
            [
              { id: "auto", label: "AUTO" },
              { id: "show", label: "SIEMPRE" },
              { id: "hide", label: "OCULTAR" }
            ] as { id: GamepadMode; label: string }[]
          ).map((opt) => {
            const active = settings.gamepadMode === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() => onChange({ gamepadMode: opt.id })}
                className={`min-h-[38px] !px-2 !py-1.5 rounded-lg border font-extrabold text-[11px] cursor-pointer transition ${
                  active
                    ? "bg-sky-500 border-sky-300 text-slate-950 shadow-[0_2px_0_#0369a1]"
                    : "bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Joystick Size + Presets */}
      <div className="rounded-xl border border-slate-800 bg-[#111524] !p-3 space-y-2.5">
        <div className="flex items-center justify-between">
          <label htmlFor="cfg-joystick-size" className="font-extrabold text-slate-100">
            🕹️ Tamaño del joystick
          </label>
          <span className="font-extrabold text-amber-300">
            {Math.round(settings.joystickSize * 100)}%
          </span>
        </div>
        <input
          id="cfg-joystick-size"
          type="range"
          min={0.7}
          max={1.5}
          step={0.05}
          value={settings.joystickSize}
          onChange={(e) => onChange({ joystickSize: parseFloat(e.target.value) })}
          className="w-full accent-amber-400 cursor-pointer h-2"
        />
        <div className="grid grid-cols-4 gap-1.5">
          {JOYSTICK_PRESETS.map((preset) => {
            const active = Math.abs(settings.joystickSize - preset.value) < 0.03;
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => onChange({ joystickSize: preset.value })}
                className={`min-h-[34px] !px-2 !py-1 rounded-lg border text-[11px] font-bold cursor-pointer transition ${
                  active
                    ? "bg-amber-400 border-amber-200 text-slate-950"
                    : "bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800"
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Button Size, Opacity & Bottom Height Sliders */}
      <div className="rounded-xl border border-slate-800 bg-[#111524] !p-3 space-y-3">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label htmlFor="cfg-button-size" className="font-extrabold text-slate-100">
              🔴 Tamaño de botones (A / 👊)
            </label>
            <span className="font-extrabold text-amber-300">
              {Math.round(settings.buttonSize * 100)}%
            </span>
          </div>
          <input
            id="cfg-button-size"
            type="range"
            min={0.75}
            max={1.45}
            step={0.05}
            value={settings.buttonSize}
            onChange={(e) => onChange({ buttonSize: parseFloat(e.target.value) })}
            className="w-full accent-rose-400 cursor-pointer h-2"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label htmlFor="cfg-controls-opacity" className="font-extrabold text-slate-100">
              👁️ Opacidad de controles
            </label>
            <span className="font-extrabold text-sky-300">
              {Math.round(settings.controlsOpacity * 100)}%
            </span>
          </div>
          <input
            id="cfg-controls-opacity"
            type="range"
            min={0.35}
            max={1.0}
            step={0.05}
            value={settings.controlsOpacity}
            onChange={(e) => onChange({ controlsOpacity: parseFloat(e.target.value) })}
            className="w-full accent-sky-400 cursor-pointer h-2"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label htmlFor="cfg-bottom-offset" className="font-extrabold text-slate-100">
              ⬆️ Altura desde el borde inferior
            </label>
            <span className="font-extrabold text-emerald-300">{settings.bottomOffset}px</span>
          </div>
          <input
            id="cfg-bottom-offset"
            type="range"
            min={8}
            max={64}
            step={4}
            value={settings.bottomOffset}
            onChange={(e) => onChange({ bottomOffset: parseInt(e.target.value, 10) })}
            className="w-full accent-emerald-400 cursor-pointer h-2"
          />
        </div>
      </div>

      {/* Sensitivity & Handedness */}
      <div className="rounded-xl border border-slate-800 bg-[#111524] !p-3 space-y-3">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="font-extrabold text-slate-100">⚡ Sensibilidad del joystick</span>
            <span className="text-[11px] text-slate-400 font-semibold">Zona muerta</span>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                { id: "low", label: "BAJA" },
                { id: "normal", label: "NORMAL" },
                { id: "high", label: "ALTA" }
              ] as { id: JoystickSensitivity; label: string }[]
            ).map((opt) => {
              const active = settings.joystickSensitivity === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChange({ joystickSensitivity: opt.id })}
                  className={`min-h-[36px] !px-2 !py-1 rounded-lg border font-extrabold text-[11px] cursor-pointer transition ${
                    active
                      ? "bg-emerald-500 border-emerald-300 text-slate-950"
                      : "bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-1.5">
          <span className="block font-extrabold text-slate-100">✋ Lado de controles</span>
          <div className="grid grid-cols-2 gap-1.5">
            {(
              [
                { id: "right", label: "Diestro (Joy Izq.)" },
                { id: "left", label: "Zurdo (Joy Der.)" }
              ] as { id: HandednessMode; label: string }[]
            ).map((opt) => {
              const active = settings.handedness === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChange({ handedness: opt.id })}
                  className={`min-h-[38px] !px-2.5 !py-1.5 rounded-lg border font-extrabold text-[11px] cursor-pointer transition ${
                    active
                      ? "bg-amber-400 border-amber-200 text-slate-950"
                      : "bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Gameplay Comfort Toggles */}
      <div className="rounded-xl border border-slate-800 bg-[#111524] !p-3 space-y-2">
        <div className="font-extrabold text-slate-100 !mb-1">⚙️ Opciones de jugabilidad</div>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            aria-pressed={settings.tapToAttack}
            onClick={() => onChange({ tapToAttack: !settings.tapToAttack })}
            className={`min-h-[42px] !px-2.5 !py-2 rounded-lg border text-left font-bold text-[11px] cursor-pointer transition flex items-center justify-between gap-1 ${
              settings.tapToAttack
                ? "bg-emerald-950/60 border-emerald-500/70 text-emerald-200"
                : "bg-slate-900 border-slate-700 text-slate-400"
            }`}
          >
            <span>👆 Tocar mapa pega</span>
            <span className="font-black">{settings.tapToAttack ? "SÍ" : "NO"}</span>
          </button>

          <button
            type="button"
            aria-pressed={settings.hapticsEnabled}
            onClick={() => onChange({ hapticsEnabled: !settings.hapticsEnabled })}
            className={`min-h-[42px] !px-2.5 !py-2 rounded-lg border text-left font-bold text-[11px] cursor-pointer transition flex items-center justify-between gap-1 ${
              settings.hapticsEnabled
                ? "bg-emerald-950/60 border-emerald-500/70 text-emerald-200"
                : "bg-slate-900 border-slate-700 text-slate-400"
            }`}
          >
            <span>📳 Vibración</span>
            <span className="font-black">{settings.hapticsEnabled ? "SÍ" : "NO"}</span>
          </button>

          <button
            type="button"
            aria-pressed={settings.screenShake}
            onClick={() => onChange({ screenShake: !settings.screenShake })}
            className={`min-h-[42px] !px-2.5 !py-2 rounded-lg border text-left font-bold text-[11px] cursor-pointer transition flex items-center justify-between gap-1 ${
              settings.screenShake
                ? "bg-emerald-950/60 border-emerald-500/70 text-emerald-200"
                : "bg-slate-900 border-slate-700 text-slate-400"
            }`}
          >
            <span>💥 Temblor cámara</span>
            <span className="font-black">{settings.screenShake ? "SÍ" : "NO"}</span>
          </button>

          <button
            type="button"
            aria-pressed={!isMuted}
            onClick={onToggleMute}
            className={`min-h-[42px] !px-2.5 !py-2 rounded-lg border text-left font-bold text-[11px] cursor-pointer transition flex items-center justify-between gap-1 ${
              !isMuted
                ? "bg-sky-950/60 border-sky-500/70 text-sky-200"
                : "bg-slate-900 border-slate-700 text-slate-400"
            }`}
          >
            <span>{isMuted ? "🔇 Audio" : "🔊 Audio"}</span>
            <span className="font-black">{isMuted ? "OFF" : "ON"}</span>
          </button>
        </div>
      </div>

      {showGuide && (
        <div className="rounded-xl border border-slate-800 bg-[#0d111e] !p-3 space-y-2 text-[11px] leading-relaxed text-slate-300">
          <div>
            <span className="text-sky-300 font-extrabold uppercase">📱 Celular: </span>
            Joystick para caminar, <b className="text-red-400">(A)</b> para hablar o interactuar, <b className="text-amber-300">👊</b> para pegar.
          </div>
          <div>
            <span className="text-amber-300 font-extrabold uppercase">⌨️ PC: </span>
            <b>WASD / Flechas</b> mover · <b>Espacio / E</b> hablar · <b>F / K</b> pegar · <b>Q / 1-4</b> arma · <b>Esc / P</b> pausa.
          </div>
        </div>
      )}

      {/* Reset defaults button */}
      <button
        type="button"
        onClick={onReset}
        disabled={
          JSON.stringify(settings) === JSON.stringify(DEFAULT_MOBILE_SETTINGS)
        }
        className="w-full min-h-[40px] !px-3 !py-2 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 disabled:opacity-45 disabled:cursor-not-allowed text-slate-200 font-bold text-xs cursor-pointer transition"
      >
        🔄 Restablecer controles por defecto
      </button>
    </div>
  );
};
