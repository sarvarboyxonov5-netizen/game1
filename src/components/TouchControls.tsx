import React, { useRef, useState } from 'react';
import { Crosshair, RotateCw, ArrowUp, Zap, ZoomIn, ZoomOut, Hand } from 'lucide-react';
import { HudSnapshot, InputState } from '../game/types';
import { haptics } from '../game/haptics';

interface TouchControlsProps {
  engineInput: InputState;
  dashReady: boolean;
  reloading: boolean;
  showZoom: boolean;
  scoped: boolean;
  nearbyDrop: HudSnapshot['nearbyDrop'];
}

export const TouchControls: React.FC<TouchControlsProps> = ({
  engineInput,
  dashReady,
  reloading,
  showZoom,
  scoped,
  nearbyDrop,
}) => {
  const movePointerId = useRef<number | null>(null);
  const moveOrigin = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const lookPointerId = useRef<number | null>(null);
  const lastLookPos = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const firePointerId = useRef<number | null>(null);

  const [stickOffset, setStickOffset] = useState<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });
  const [firingActive, setFiringActive] = useState(false);

  const maxRadius = 44;

  // Left half: Virtual Joystick
  const onLeftPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (movePointerId.current !== null) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    movePointerId.current = e.pointerId;
    const rect = e.currentTarget.getBoundingClientRect();
    // Anchor around initial touch inside pad or pad center
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    moveOrigin.current = { x: cx, y: cy };
    updateJoystick(e.clientX, e.clientY);
  };

  const onLeftPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (movePointerId.current !== e.pointerId) return;
    e.stopPropagation();
    updateJoystick(e.clientX, e.clientY);
  };

  const onLeftPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (movePointerId.current !== e.pointerId) return;
    e.stopPropagation();
    movePointerId.current = null;
    engineInput.moveX = 0;
    engineInput.moveY = 0;
    engineInput.sprinting = false;
    setStickOffset({ x: 0, y: 0, active: false });
  };

  const updateJoystick = (clientX: number, clientY: number) => {
    const dx = clientX - moveOrigin.current.x;
    const dy = clientY - moveOrigin.current.y;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(dist, maxRadius);
    const angle = Math.atan2(dy, dx);
    const ox = Math.cos(angle) * clamped;
    const oy = Math.sin(angle) * clamped;

    const normX = ox / maxRadius;
    const normY = -oy / maxRadius; // Up on screen = forward (+1)
    engineInput.moveX = normX;
    engineInput.moveY = normY;
    engineInput.sprinting = clamped / maxRadius > 0.85;
    setStickOffset({ x: ox, y: oy, active: true });
  };

  // Right area: Camera Aim Surface
  const onAimPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (lookPointerId.current !== null) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    lookPointerId.current = e.pointerId;
    lastLookPos.current = { x: e.clientX, y: e.clientY };
  };

  const onAimPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (lookPointerId.current !== e.pointerId) return;
    const dx = e.clientX - lastLookPos.current.x;
    const dy = e.clientY - lastLookPos.current.y;
    lastLookPos.current = { x: e.clientX, y: e.clientY };
    engineInput.lookDeltaX += dx * 2.1;
    engineInput.lookDeltaY += dy * 1.85;
  };

  const onAimPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (lookPointerId.current !== e.pointerId) return;
    lookPointerId.current = null;
  };

  // Fire button (supports drag-aim while holding fire!)
  const onFireDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    firePointerId.current = e.pointerId;
    lastLookPos.current = { x: e.clientX, y: e.clientY };
    engineInput.firing = true;
    setFiringActive(true);
  };

  const onFireMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (firePointerId.current !== e.pointerId) return;
    e.stopPropagation();
    const dx = e.clientX - lastLookPos.current.x;
    const dy = e.clientY - lastLookPos.current.y;
    lastLookPos.current = { x: e.clientX, y: e.clientY };
    engineInput.lookDeltaX += dx * 1.8;
    engineInput.lookDeltaY += dy * 1.6;
  };

  const onFireUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (firePointerId.current !== e.pointerId) return;
    e.stopPropagation();
    firePointerId.current = null;
    engineInput.firing = false;
    setFiringActive(false);
  };

  return (
    <div className="fixed inset-0 z-20 pointer-events-none touch-surface">
      {/* Right half invisible aim pad */}
      <div
        className="absolute top-16 right-0 bottom-0 left-[42%] pointer-events-auto touch-surface"
        onPointerDown={onAimPointerDown}
        onPointerMove={onAimPointerMove}
        onPointerUp={onAimPointerUp}
        onPointerCancel={onAimPointerUp}
      />

      {/* Left Thumb Virtual Joystick */}
      <div
        className="absolute safe-joystick-pos w-32 h-32 rounded-full border-2 border-white/25 bg-[#0b101b]/55 flex items-center justify-center pointer-events-auto touch-surface"
        onPointerDown={onLeftPointerDown}
        onPointerMove={onLeftPointerMove}
        onPointerUp={onLeftPointerUp}
        onPointerCancel={onLeftPointerUp}
      >
        <div className="w-16 h-16 rounded-full border border-white/15 pointer-events-none" />
        <div
          className={`absolute w-12 h-12 rounded-full border-2 transition-colors pointer-events-none ${
            stickOffset.active
              ? 'bg-cyan-400/80 border-white'
              : 'bg-slate-200/45 border-white/60'
          }`}
          style={{
            transform: `translate(${stickOffset.x}px, ${stickOffset.y}px)`,
          }}
        />
      </div>

      {/* Context-sensitive Weapon Pickup Button for Mobile Touch */}
      {nearbyDrop && (
        <button
          type="button"
          onPointerDown={(e) => {
            e.stopPropagation();
            haptics.tap();
            engineInput.justPickedUp = true;
          }}
          className="absolute safe-pickup-pos left-1/2 -translate-x-1/2 min-h-[46px] px-4 py-2 rounded-xl bg-cyan-400 active:scale-95 text-slate-950 font-display font-bold text-xs flex items-center gap-2 pointer-events-auto whitespace-nowrap shadow-lg"
        >
          <Hand className="w-4 h-4 shrink-0" />
          <span>
            {nearbyDrop.alreadyCarried
              ? `To'ldirish: ${nearbyDrop.weaponName}`
              : `Olish: ${nearbyDrop.weaponName}`}
          </span>
        </button>
      )}

      {/* Right Thumb Action Cluster */}
      <div className="absolute safe-actions-pos flex items-end gap-3 pointer-events-auto touch-surface">
        <div className="flex flex-col gap-3 items-center">
          {showZoom && (
            <button
              type="button"
              aria-label="Optik yaqinlashtirish"
              onPointerDown={(e) => {
                e.stopPropagation();
                haptics.tap();
                engineInput.scoped = !engineInput.scoped;
              }}
              className={`w-12 h-12 rounded-full border flex items-center justify-center active:scale-95 transition-transform ${
                scoped
                  ? 'bg-emerald-400 border-white text-slate-950'
                  : 'bg-[#0b101b]/80 border-emerald-400/60 text-emerald-300'
              }`}
            >
              {scoped ? <ZoomOut className="w-5 h-5" /> : <ZoomIn className="w-5 h-5" />}
            </button>
          )}

          <button
            type="button"
            aria-label="Qayta o'qlash"
            onPointerDown={(e) => {
              e.stopPropagation();
              engineInput.justReloaded = true;
            }}
            className={`w-12 h-12 rounded-full border flex items-center justify-center active:scale-95 transition-transform ${
              reloading
                ? 'bg-amber-500/80 border-amber-300 text-slate-950'
                : 'bg-[#0b101b]/75 border-white/25 text-slate-100'
            }`}
          >
            <RotateCw className="w-5 h-5" />
          </button>

          <button
            type="button"
            aria-label="Tez siljish"
            onPointerDown={(e) => {
              e.stopPropagation();
              engineInput.justDashed = true;
            }}
            className={`w-12 h-12 rounded-full border flex items-center justify-center active:scale-95 transition-transform ${
              dashReady
                ? 'bg-[#0b101b]/80 border-cyan-400/70 text-cyan-300'
                : 'bg-[#0b101b]/45 border-white/15 text-slate-500'
            }`}
          >
            <Zap className="w-5 h-5" />
          </button>
        </div>

        <div className="flex flex-col gap-3 items-center">
          <button
            type="button"
            aria-label="Sakrash"
            onPointerDown={(e) => {
              e.stopPropagation();
              haptics.jump();
              engineInput.justJumped = true;
            }}
            className="w-12 h-12 rounded-full bg-[#0b101b]/75 border border-white/25 text-slate-100 flex items-center justify-center active:scale-95 transition-transform"
          >
            <ArrowUp className="w-5 h-5" />
          </button>

          <button
            type="button"
            aria-label="Otish"
            onPointerDown={onFireDown}
            onPointerMove={onFireMove}
            onPointerUp={onFireUp}
            onPointerCancel={onFireUp}
            className={`w-18 h-18 rounded-full border-2 flex items-center justify-center active:scale-95 transition-transform ${
              firingActive
                ? 'bg-rose-500 border-white text-white'
                : 'bg-rose-600/80 border-rose-300/70 text-white'
            }`}
          >
            <Crosshair className="w-7 h-7" />
          </button>
        </div>
      </div>
    </div>
  );
};
