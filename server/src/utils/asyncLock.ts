class AsyncLock {
  private tail: Promise<unknown> = Promise.resolve()

  run<T>(fn: () => Promise<T>): Promise<T> {
    const exec = this.tail.then(() => fn())
    this.tail = exec.then(
      () => undefined,
      () => undefined
    )
    return exec
  }
}

const lockMap = new Map<string, AsyncLock>()

export const withLock = async <T>(key: string, fn: () => Promise<T>): Promise<T> => {
  let lock = lockMap.get(key)
  if (!lock) {
    lock = new AsyncLock()
    lockMap.set(key, lock)
  }
  return lock.run(fn)
}

export const clearLocks = () => lockMap.clear()
