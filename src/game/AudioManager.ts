import type { SoundEventName } from '../types';

// Descubre automáticamente cualquier archivo .wav, .ogg o .mp3 en assets/audio/
// para que puedas reemplazar los sonidos temporales sin tocar código.
const audioModules = import.meta.glob('../../assets/audio/*.{wav,ogg,mp3}', {
  eager: true,
  query: '?url',
  import: 'default'
}) as Record<string, string>;

const SOUND_URLS = new Map<string, string>();
for (const [filePath, url] of Object.entries(audioModules)) {
  const match = filePath.match(/([^/\\]+)\.(wav|ogg|mp3)$/i);
  if (match) {
    const baseName = match[1].toLowerCase();
    // Si existen .ogg y .wav con el mismo nombre, prioriza .ogg/.mp3 si el usuario los añade
    if (!SOUND_URLS.has(baseName) || !filePath.toLowerCase().endsWith('.wav')) {
      SOUND_URLS.set(baseName, url);
    }
  }
}

export type MusicTrackId =
  | 'musica_titulo'
  | 'musica_laudes'
  | 'musica_tercia'
  | 'musica_sexta'
  | 'musica_visperas'
  | 'musica_completas'
  | 'musica_maitines'
  | 'musica_sagrada'
  | 'musica_biblioteca'
  | 'musica_escolta';

export const ALL_MUSIC_TRACKS: { id: MusicTrackId; label: string }[] = [
  { id: 'musica_titulo', label: '♪ Título / Pausa' },
  { id: 'musica_laudes', label: '♪ Laudes (Alba)' },
  { id: 'musica_tercia', label: '♪ Tercia (Mañana)' },
  { id: 'musica_sexta', label: '♪ Sexta (Mediodía)' },
  { id: 'musica_visperas', label: '♪ Vísperas (Ocaso)' },
  { id: 'musica_completas', label: '♪ Completas (Noche)' },
  { id: 'musica_maitines', label: '♪ Maitines (Madrugada)' },
  { id: 'musica_sagrada', label: '♪ Iglesia' },
  { id: 'musica_biblioteca', label: '♪ Biblioteca' },
  { id: 'musica_escolta', label: '♪ Descubierto / Escolta' }
];

export const ALL_SOUND_EVENTS: { id: SoundEventName; label: string }[] = [
  { id: 'paso_piedra', label: 'Paso piedra' },
  { id: 'campana_hora', label: 'Campana hora' },
  { id: 'interaccion', label: 'Interacción' },
  { id: 'pagina_pergamino', label: 'Pergamino' },
  { id: 'sospecha_alerta', label: 'Sospecha' },
  { id: 'deduccion_ok', label: 'Deducción OK' },
  { id: 'puerta_madera', label: 'Puerta madera' },
  { id: 'voz_murmullo', label: 'Voz murmullo' }
];

/**
 * Gestor de audio conectado a los archivos reales de `assets/audio/`.
 * Soporta volumen maestro (0..1), silencio (mute) y reproducción sin latencia.
 */
export class AudioManager {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private buffers = new Map<string, AudioBuffer>();
  private loading = new Map<string, Promise<AudioBuffer | null>>();

  private muted = false;
  private volume = 0.7;
  private musicVolume = 0.42;
  private desiredMusicTrack: MusicTrackId | null = null;
  private activeMusicTrack: MusicTrackId | null = null;
  private activeMusicSource: AudioBufferSourceNode | null = null;
  private activeMusicGain: GainNode | null = null;
  private musicRequestToken = 0;

  public setEnabled(enabled: boolean): void {
    this.setMuted(!enabled);
  }

  public isEnabled(): boolean {
    return !this.muted;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    this.syncGain();
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setVolume(volume: number): void {
    this.volume = Math.max(0, Math.min(1, volume));
    this.syncGain();
  }

  public getVolume(): number {
    return this.volume;
  }

  private syncGain(): void {
    if (!this.masterGain || !this.ctx) return;
    const effective = this.muted ? 0 : this.volume;
    this.masterGain.gain.setTargetAtTime(effective, this.ctx.currentTime, 0.015);
  }

  private ensureContext(): AudioContext | null {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.muted ? 0 : this.volume;
        this.masterGain.connect(this.ctx.destination);
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {
        // El navegador requiere un gesto del usuario antes de desbloquear el audio
      });
    }
    return this.ctx;
  }

  private async loadBuffer(name: string, ctx: AudioContext): Promise<AudioBuffer | null> {
    const cached = this.buffers.get(name);
    if (cached) return cached;

    const existingPromise = this.loading.get(name);
    if (existingPromise) return existingPromise;

    const url = SOUND_URLS.get(name);
    if (!url) return null;

    const promise = fetch(url)
      .then((res) => (res.ok ? res.arrayBuffer() : null))
      .then((arr) => (arr ? ctx.decodeAudioData(arr) : null))
      .then((buf) => {
        if (buf) this.buffers.set(name, buf);
        this.loading.delete(name);
        return buf;
      })
      .catch(() => {
        this.loading.delete(name);
        return null;
      });

    this.loading.set(name, promise);
    return promise;
  }

  /**
   * Reproduce en bucle una melodía ambiental con fundido cruzado suave.
   * Se desbloquea automáticamente al primer clic o tecla del usuario.
   */
  public playMusic(track: MusicTrackId, fadeSeconds = 1.1): void {
    this.desiredMusicTrack = track;
    if (this.activeMusicTrack === track && this.activeMusicSource) {
      this.ensureContext();
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const fade = Math.max(0.15, fadeSeconds);
    const token = ++this.musicRequestToken;
    this.loadBuffer(track, ctx).then((buf) => {
      if (!buf || token !== this.musicRequestToken || !this.masterGain) return;
      if (this.activeMusicTrack === track && this.activeMusicSource) return;

      const now = ctx.currentTime;
      // Fundido de salida de la pista anterior
      if (this.activeMusicGain && this.activeMusicSource) {
        const oldGain = this.activeMusicGain;
        const oldSrc = this.activeMusicSource;
        try {
          oldGain.gain.cancelScheduledValues(now);
          oldGain.gain.setValueAtTime(oldGain.gain.value, now);
          oldGain.gain.linearRampToValueAtTime(0.0001, now + fade);
          oldSrc.stop(now + fade + 0.05);
        } catch {
          // ignore already stopped source
        }
      }

      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(this.musicVolume, now + fade + 0.08);

      src.connect(gain);
      gain.connect(this.masterGain);
      src.start(0);

      this.activeMusicSource = src;
      this.activeMusicGain = gain;
      this.activeMusicTrack = track;
    });
  }

  public unlockAudio(): void {
    const ctx = this.ensureContext();
    if (ctx && this.desiredMusicTrack && (!this.activeMusicSource || this.activeMusicTrack !== this.desiredMusicTrack)) {
      this.playMusic(this.desiredMusicTrack);
    }
  }

  public play(event: SoundEventName): void {
    if (this.muted || this.volume <= 0.001) return;

    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const cached = this.buffers.get(event);
    if (cached) {
      this.playBuffer(ctx, cached, event);
      return;
    }

    this.loadBuffer(event, ctx).then((buf) => {
      if (buf && !this.muted && this.volume > 0.001) {
        this.playBuffer(ctx, buf, event);
      }
    });
  }

  public playFootstep(surface: 'stone' | 'grass' | 'carpet'): void {
    if (this.muted || this.volume <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const trigger = (buffer: AudioBuffer) => {
      if (!this.masterGain || this.muted || this.volume <= 0.001) return;
      const source = ctx.createBufferSource();
      source.buffer = buffer;

      const gain = ctx.createGain();
      if (surface === 'grass') {
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 950;
        source.playbackRate.value = 0.8 + Math.random() * 0.1;
        gain.gain.value = 0.78;
        source.connect(filter);
        filter.connect(gain);
      } else if (surface === 'carpet') {
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 540;
        source.playbackRate.value = 0.72 + Math.random() * 0.1;
        gain.gain.value = 0.55;
        source.connect(filter);
        filter.connect(gain);
      } else {
        source.playbackRate.value = 0.94 + Math.random() * 0.12;
        gain.gain.value = 1.0;
        source.connect(gain);
      }
      gain.connect(this.masterGain);
      source.start(0);
    };

    const cached = this.buffers.get('paso_piedra');
    if (cached) {
      trigger(cached);
      return;
    }
    this.loadBuffer('paso_piedra', ctx).then((buf) => {
      if (buf) trigger(buf);
    });
  }

  private playBuffer(ctx: AudioContext, buffer: AudioBuffer, event: SoundEventName): void {
    if (!this.masterGain) return;
    const source = ctx.createBufferSource();
    source.buffer = buffer;

    // Variación muy sutil de tono en pasos y murmullos para evitar sensación repetitiva
    if (event === 'paso_piedra') {
      source.playbackRate.value = 0.94 + Math.random() * 0.12;
    } else if (event === 'voz_murmullo') {
      source.playbackRate.value = 0.96 + Math.random() * 0.08;
    }

    source.connect(this.masterGain);
    source.start(0);
  }
}
