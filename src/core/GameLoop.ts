export interface Updatable {
  update(delta: number): void;
}

export class GameLoop {
  private lastTime: number = 0;
  private updatables: Updatable[] = [];
  private isRunning: boolean = false;
  private rafId: number | null = null;

  constructor() {}

  public register(updatable: Updatable) {
    this.updatables.push(updatable);
  }

  public unregister(updatable: Updatable) {
    this.updatables = this.updatables.filter(u => u !== updatable);
  }

  public start() {
    if (this.isRunning) return;
    this.isRunning = true;
    this.lastTime = performance.now();
    this.loop(this.lastTime);
  }

  public stop() {
    this.isRunning = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private loop = (currentTime: number) => {
    if (!this.isRunning) return;

    const delta = (currentTime - this.lastTime) / 1000; // In seconds
    this.lastTime = currentTime;

    // Cap delta to avoid huge jumps (e.g. tab switching)
    const cappedDelta = Math.min(delta, 0.1);

    for (const updatable of this.updatables) {
      updatable.update(cappedDelta);
    }

    this.rafId = requestAnimationFrame(this.loop);
  };
}

export const gameLoop = new GameLoop();
