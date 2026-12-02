/**
 * A cache that keeps recently used entries.
 *
 * It keeps at least the `limit` most recently used entries and at most twice
 * as many. Rather than evicting single entries, it drops all entries not used
 * since it last filled up `limit` entries.
 *
 * Rules run once per element, and lint runs follow every change, while most
 * values stay the same between runs. Create a cache at module level, not per
 * rule instance, so that entries outlive a single lint run.
 *
 * A lint run reads values in the same order every time. If a diagram holds
 * more distinct values than `limit`, a run may drop entries before the next
 * run reads them.
 */
class LruCache {

  /**
   * @param { number } limit
   */
  constructor(limit) {
    this._limit = limit;

    this._recent = new Map();
    this._previous = new Map();
  }

  /**
   * Returns the value cached for `key`, or computes and caches it.
   *
   * @template T
   *
   * @param { string } key
   * @param { (key: string) => T } compute
   *
   * @return { T }
   */
  get(key, compute) {
    if (this._recent.has(key)) {
      return this._recent.get(key);
    }

    const value = this._previous.has(key) ? this._previous.get(key) : compute(key);

    // evicting the oldest key one at a time leaves deleted slots at the start
    // of a `Map`, which each lookup of the oldest key has to skip; drop the
    // older generation as a whole instead
    if (this._recent.size >= this._limit) {
      this._previous = this._recent;
      this._recent = new Map();
    }

    this._recent.set(key, value);

    return value;
  }
}

module.exports = {
  LruCache
};
