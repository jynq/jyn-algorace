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
