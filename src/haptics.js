// Vibration works on most Android phones. iPhones (Safari) do not support it, so it silently does nothing there.
let enabled = true

export function setHaptics(on) {
  enabled = on
}

export function buzz(pattern) {
  try {
    if (enabled && navigator.vibrate) navigator.vibrate(pattern)
  } catch {
    /* ignore */
  }
}
