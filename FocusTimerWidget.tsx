import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Headphones, Pause, Play, RotateCcw, Timer, Volume2, VolumeX, X } from 'lucide-react';

interface FocusTimerWidgetProps {
  open: boolean;
  onClose: () => void;
  onCompleteSprint: (minutes: number) => void;
}

type SoundMode = 'off' | 'rain' | 'lofi' | 'brown';

const PRESETS = [15, 25, 45] as const;

export function FocusTimerWidget({ open, onClose, onCompleteSprint }: FocusTimerWidgetProps) {
  const [presetMins, setPresetMins] = useState<(typeof PRESETS)[number]>(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [soundMode, setSoundMode] = useState<SoundMode>('off');
  const [volume, setVolume] = useState(0.28);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const activeNodesRef = useRef<AudioNode[]>([]);

  const stopAudio = () => {
    for (const node of activeNodesRef.current) {
      try {
        if ('stop' in node && typeof (node as OscillatorNode).stop === 'function') {
          (node as OscillatorNode).stop();
        }
        node.disconnect();
      } catch {
        // Ignore already-stopped nodes
      }
    }
    activeNodesRef.current = [];
  };

  const startSoundscape = (mode: SoundMode) => {
    stopAudio();
    if (mode === 'off' || typeof window === 'undefined') return;

    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioCtx();
    }
    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }

    const masterGain = ctx.createGain();
    masterGain.gain.value = volume * 0.25;
    masterGain.connect(ctx.destination);
    gainRef.current = masterGain;

    if (mode === 'rain' || mode === 'brown') {
      const bufferSize = ctx.sampleRate * 2;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = buffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        if (mode === 'brown') {
          output[i] = (lastOut + 0.02 * white) / 1.02;
          lastOut = output[i];
          output[i] *= 3.2;
        } else {
          output[i] = white * 0.55;
        }
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = mode === 'rain' ? 'bandpass' : 'lowpass';
      filter.frequency.value = mode === 'rain' ? 1100 : 320;

      noise.connect(filter);
      filter.connect(masterGain);
      noise.start();
      activeNodesRef.current = [noise, filter, masterGain];
    } else if (mode === 'lofi') {
      // Gentle warm chord pad (C-E-G-B soft sine/triangle)
      const freqs = [130.81, 164.81, 196.0, 246.94];
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 480;
      filter.connect(masterGain);

      const nodes: AudioNode[] = [filter, masterGain];
      for (const f of freqs) {
        const osc = ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.value = f;
        const g = ctx.createGain();
        g.gain.value = 0.08;
        osc.connect(g);
        g.connect(filter);
        osc.start();
        nodes.push(osc, g);
      }
      activeNodesRef.current = nodes;
    }
  };

  useEffect(() => {
    startSoundscape(soundMode);
    return () => stopAudio();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [soundMode]);

  useEffect(() => {
    if (gainRef.current) {
      gainRef.current.gain.value = volume * 0.25;
    }
  }, [volume]);

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          onCompleteSprint(presetMins);
          return presetMins * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [running, presetMins, onCompleteSprint]);

  if (!open) return null;

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const totalSecs = presetMins * 60;
  const pct = Math.round(((totalSecs - secondsLeft) / totalSecs) * 100);

  return (
    <div
      role="dialog"
      aria-label="PRISM Focus Mode Pomodoro Timer"
      className="prism-theme-popover fixed bottom-20 right-4 sm:right-6 z-40 w-[310px] rounded-2xl border p-4 shadow-2xl backdrop-blur-2xl"
    >
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200/70">
        <div className="flex items-center gap-2">
          <div className="prism-cta flex h-7 w-7 items-center justify-center rounded-lg text-white">
            <Timer className="h-3.5 w-3.5" aria-hidden="true" />
          </div>
          <div>
            <p className="font-display text-xs font-bold">Focus Studio &amp; Soundscapes</p>
            <p className="text-[10px] text-slate-500">Auto-logs to Weekly Ring + XP</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close focus timer"
          className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Presets */}
      <div className="mt-3 flex items-center gap-1.5">
        {PRESETS.map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => {
              setRunning(false);
              setPresetMins(m);
              setSecondsLeft(m * 60);
            }}
            className={`flex-1 rounded-lg py-1.5 text-xs font-bold transition-all ${
              presetMins === m
                ? 'prism-cta text-white'
                : 'border border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-300'
            }`}
          >
            {m}m
          </button>
        ))}
      </div>

      {/* Countdown Display */}
      <div className="mt-4 text-center space-y-2">
        <div className="font-mono-tabular text-4xl font-extrabold tracking-tight">
          {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
        </div>
        <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
          <div
            className="h-full rounded-full bg-blue-600 transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
        <div className="flex items-center justify-center gap-2 pt-1">
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            className="prism-cta inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white"
          >
            {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {running ? 'Pause' : 'Start Focus'}
          </button>
          <button
            type="button"
            onClick={() => {
              setRunning(false);
              setSecondsLeft(presetMins * 60);
            }}
            aria-label="Reset timer"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              setRunning(false);
              setSecondsLeft(presetMins * 60);
              onCompleteSprint(presetMins);
            }}
            title="Log this sprint as completed now"
            className="inline-flex items-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 px-2.5 py-2 text-[11px] font-bold text-emerald-700 hover:bg-emerald-100"
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            Log
          </button>
        </div>
      </div>

      {/* Ambient Soundscape Selector */}
      <div className="mt-4 pt-3 border-t border-slate-200/70 space-y-2">
        <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600">
          <span className="inline-flex items-center gap-1">
            <Headphones className="h-3.5 w-3.5 text-blue-600" />
            Ambient Soundscape
          </span>
          {soundMode === 'off' ? (
            <VolumeX className="h-3.5 w-3.5 text-slate-400" />
          ) : (
            <Volume2 className="h-3.5 w-3.5 text-blue-600" />
          )}
        </div>
        <div className="grid grid-cols-4 gap-1">
          {(
            [
              { id: 'off', label: 'Off' },
              { id: 'rain', label: 'Rain' },
              { id: 'lofi', label: 'Lo-Fi' },
              { id: 'brown', label: 'Warm' },
            ] as { id: SoundMode; label: string }[]
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSoundMode(item.id)}
              className={`rounded-lg py-1.5 text-[11px] font-semibold transition-colors ${
                soundMode === item.id
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
        {soundMode !== 'off' && (
          <input
            type="range"
            min={0.05}
            max={0.8}
            step={0.05}
            value={volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            aria-label="Ambient sound volume"
            className="w-full accent-blue-600"
          />
        )}
      </div>
    </div>
  );
}
