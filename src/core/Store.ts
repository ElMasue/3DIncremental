export type Listener<T> = (value: T) => void;

export class Store<T> {
  private _value: T;
  private listeners: Listener<T>[] = [];

  constructor(initial: T) {
    this._value = initial;
  }

  get value(): T {
    return this._value;
  }

  set value(v: T) {
    if (this._value === v) return;
    this._value = v;
    this.notify();
  }

  /**
   * Update the value using a transformation function.
   * Useful for objects/arrays.
   */
  update(fn: (val: T) => T) {
    this.value = fn(this._value);
  }

  subscribe(fn: Listener<T>): () => void {
    this.listeners.push(fn);
    fn(this._value);
    return () => {
      this.listeners = this.listeners.filter(l => l !== fn);
    };
  }

  private notify() {
    this.listeners.forEach(l => l(this._value));
  }
}
