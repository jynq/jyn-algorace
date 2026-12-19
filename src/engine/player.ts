/**
 * Zegar odtwarzania niezależny od przeglądarki. Widok woła `tick(dtMs)` z requestAnimationFrame,
 * a Player mówi, ile kroków ma przybyć. Przy małej prędkości jeden krok trwa kilka klatek,
 * przy dużej jedna klatka obejmuje wiele kroków.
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

  /** Zwraca liczbę całych kroków do wykonania w tej klatce. */
  tick(dtMs: number): number {
    if (!this.playing) return 0
    // Ograniczenie chroni przed skokiem po powrocie do karty w tle.
    const dt = Math.min(dtMs, 250)
    this.carry += (dt * this.stepsPerSecond) / 1000
    const steps = Math.floor(this.carry)
    this.carry -= steps
    return steps
  }
}
