/**
 * Pure Web Audio API 8-bit chiptune synthesizer for CH 2030 Super Wan-an 1-1.
 * Zero external audio assets required; syncs cleanly with TV host volume/mute.
 */
class ChiptuneEngine {
  private ctx: AudioContext | null = null
  private masterGain: GainNode | null = null
  private bgmTimer: number | null = null
  private bgmStep = 0
  private volume = 0.65
  private muted = false
  private bgmPlaying = false

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (!AudioCtx) return null
      this.ctx = new AudioCtx()
      this.masterGain = this.ctx.createGain()
      this.masterGain.gain.value = this.muted ? 0 : this.volume
      this.masterGain.connect(this.ctx.destination)
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume()
    }
    return this.ctx
  }

  public unlock(): void {
    this.ensureContext()
  }

  public setVolume(v: number): void {
    this.volume = Math.max(0, Math.min(1, v))
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : this.volume, this.ctx.currentTime, 0.02)
    }
  }

  public setMuted(m: boolean): void {
    this.muted = m
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : this.volume, this.ctx.currentTime, 0.02)
    }
  }

  public isMuted(): boolean {
    return this.muted
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'square',
    gainLevel = 0.12,
    delay = 0,
    endFreq?: number,
  ): void {
    if (this.muted || this.volume <= 0.001) return
    const ctx = this.ensureContext()
    if (!ctx || !this.masterGain) return

    const now = ctx.currentTime + delay
    const osc = ctx.createOscillator()
    const env = ctx.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(freq, now)
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration)
    }

    env.gain.setValueAtTime(0.0001, now)
    env.gain.linearRampToValueAtTime(gainLevel, now + 0.008)
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration)

    osc.connect(env)
    env.connect(this.masterGain)
    osc.start(now)
    osc.stop(now + duration + 0.015)
  }

  private playNoise(duration: number, gainLevel = 0.14, delay = 0): void {
    if (this.muted || this.volume <= 0.001) return
    const ctx = this.ensureContext()
    if (!ctx || !this.masterGain) return

    const now = ctx.currentTime + delay
    const bufferSize = Math.max(1, Math.floor(ctx.sampleRate * duration))
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < bufferSize; i += 1) {
      data[i] = Math.random() * 2 - 1
    }

    const noise = ctx.createBufferSource()
    noise.buffer = buffer

    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(900, now)

    const env = ctx.createGain()
    env.gain.setValueAtTime(gainLevel, now)
    env.gain.exponentialRampToValueAtTime(0.001, now + duration)

    noise.connect(filter)
    filter.connect(env)
    env.connect(this.masterGain)
    noise.start(now)
    noise.stop(now + duration)
  }

  public startBgm(): void {
    if (this.bgmPlaying) return
    this.ensureContext()
    this.bgmPlaying = true
    this.bgmStep = 0

    // Cheerful original 8-bit overworld loop (C major / G7 bounce)
    const melody: Array<number | null> = [
      659.25, 659.25, null, 659.25, null, 523.25, 659.25, null,
      783.99, null, null, null, 392.0, null, null, null,
      523.25, null, null, 392.0, null, null, 329.63, null,
      null, 440.0, null, 493.88, null, 466.16, 440.0, null,
      392.0, 659.25, 783.99, 880.0, null, 698.46, 783.99, null,
      659.25, null, 523.25, 587.33, 493.88, null, null, null,
      523.25, null, 392.0, null, 659.25, 587.33, 523.25, null,
      440.0, 523.25, 587.33, null, 783.99, null, null, null,
    ]
    const bass: Array<number | null> = [
      130.81, null, 196.0, null, 130.81, null, 196.0, null,
      196.0, null, 246.94, null, 196.0, null, 146.83, null,
      130.81, null, 164.81, null, 196.0, null, 164.81, null,
      174.61, null, 220.0, null, 196.0, null, 146.83, null,
      130.81, null, 196.0, null, 174.61, null, 220.0, null,
      164.81, null, 196.0, null, 146.83, null, 196.0, null,
      130.81, null, 164.81, null, 196.0, null, 130.81, null,
      174.61, null, 196.0, null, 130.81, null, 196.0, null,
    ]

    const stepMs = 135
    this.bgmTimer = window.setInterval(() => {
      if (!this.bgmPlaying || this.muted) return
      const idx = this.bgmStep % melody.length
      const lead = melody[idx]
      const low = bass[idx]
      if (lead) {
        this.playTone(lead, 0.11, 'square', 0.045)
      }
      if (low) {
        this.playTone(low, 0.13, 'triangle', 0.065)
      }
      this.bgmStep += 1
    }, stepMs)
  }

  public stopBgm(): void {
    this.bgmPlaying = false
    if (this.bgmTimer !== null) {
      window.clearInterval(this.bgmTimer)
      this.bgmTimer = null
    }
  }

  public playJump(isSuper: boolean): void {
    const start = isSuper ? 220 : 280
    const end = isSuper ? 560 : 680
    this.playTone(start, 0.16, 'square', 0.11, 0, end)
  }

  public playCoin(): void {
    this.playTone(987.77, 0.075, 'square', 0.11, 0)
    this.playTone(1318.51, 0.24, 'square', 0.11, 0.07)
  }

  public playBump(): void {
    this.playTone(145, 0.085, 'triangle', 0.16, 0, 75)
  }

  public playBrickBreak(): void {
    this.playNoise(0.14, 0.16, 0)
    this.playTone(210, 0.11, 'square', 0.09, 0, 80)
  }

  public playStomp(): void {
    this.playTone(340, 0.09, 'square', 0.12, 0, 120)
    this.playTone(520, 0.07, 'square', 0.09, 0.05, 680)
  }

  public playShellKick(): void {
    this.playTone(180, 0.09, 'square', 0.13, 0, 480)
  }

  public playPowerUpAppear(): void {
    const notes = [330, 392, 494, 587, 659, 784]
    notes.forEach((n, idx) => {
      this.playTone(n, 0.06, 'square', 0.09, idx * 0.045)
    })
  }

  public playPowerUpCollect(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.51]
    notes.forEach((n, idx) => {
      this.playTone(n, 0.075, 'square', 0.11, idx * 0.055)
    })
  }

  public playShrink(): void {
    const notes = [520, 420, 340, 260, 190]
    notes.forEach((n, idx) => {
      this.playTone(n, 0.065, 'sawtooth', 0.09, idx * 0.05)
    })
  }

  public playDie(): void {
    this.stopBgm()
    this.playTone(493.88, 0.09, 'square', 0.12, 0.02)
    this.playTone(698.46, 0.1, 'square', 0.12, 0.12)
    this.playTone(698.46, 0.09, 'square', 0.12, 0.24)
    this.playTone(659.25, 0.11, 'square', 0.12, 0.35)
    this.playTone(587.33, 0.11, 'square', 0.12, 0.47)
    this.playTone(523.25, 0.24, 'square', 0.12, 0.59, 260)
  }

  public playFlagpole(): void {
    this.stopBgm()
    this.playTone(880, 0.55, 'square', 0.1, 0, 220)
  }

  public playVictoryFanfare(): void {
    this.stopBgm()
    const melody: Array<[number, number, number]> = [
      [392.0, 0.1, 0.0],
      [523.25, 0.1, 0.11],
      [659.25, 0.1, 0.22],
      [783.99, 0.1, 0.33],
      [1046.5, 0.14, 0.44],
      [783.99, 0.12, 0.6],
      [1046.5, 0.45, 0.74],
    ]
    for (const [freq, dur, delay] of melody) {
      this.playTone(freq, dur, 'square', 0.12, delay)
      this.playTone(freq * 0.5, dur, 'triangle', 0.09, delay)
    }
  }

  public playTalkBlip(isJensen: boolean): void {
    const base = isJensen ? 310 : 420
    const jitter = (Math.random() - 0.5) * 40
    this.playTone(base + jitter, 0.032, 'square', 0.055)
  }
}

export const chiptune = new ChiptuneEngine()
