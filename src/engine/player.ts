/**
 * Browser-independent playback clock. The view calls `tick(dtMs)` from requestAnimationFrame
 * and Player says how many steps to add. At low speed one step lasts several frames,
 * at high speed one frame covers many steps.
 */
export class Player {
  playing = false
  private carry = 0

  stepsPerSecond: number

  constructor(stepsPerSecond = 30) {
    this.stepsPerSecond = stepsPerSecond
  }

  play(): void {
    this.playing = true
  }

  pause(): void {
    this.playing = false
    this.carry = 0
  }

  /** Returns the number of whole steps to perform in this frame. */
  tick(dtMs: number): number {
    if (!this.playing) return 0
    // The cap prevents a jump after returning to a background tab.
    const dt = Math.min(dtMs, 250)
    this.carry += (dt * this.stepsPerSecond) / 1000
    const steps = Math.floor(this.carry)
    this.carry -= steps
    return steps
  }
}
