/**
 * Lightweight invalidation notifications for the local IndexedDB cache.
 * The actual user data stays in IndexedDB. These events only announce changes.
 */
export const DATA_CHANGED_EVENT = 'ritmo:data-changed';
export const DATA_CHANNEL_NAME = 'ritmo:data-sync';
export const DATA_SENDER_ID = Math.random().toString(36).slice(2);

let outgoingChannel: BroadcastChannel | undefined;

/** Call only after a database write/transaction has committed successfully. */
export function signalDataChanged(): void {
  if (typeof window === 'undefined') return;

  // The active tab must update immediately, even when BroadcastChannel is unsupported.
  window.dispatchEvent(new Event(DATA_CHANGED_EVENT));

  // Also refresh other open tabs of the same origin.
  if (typeof BroadcastChannel !== 'undefined') {
    try {
      outgoingChannel ??= new BroadcastChannel(DATA_CHANNEL_NAME);
      outgoingChannel.postMessage({ type: 'changed', sender: DATA_SENDER_ID });
    } catch {
      // BroadcastChannel is optional; Dexie + focus revalidation are still active.
    }
  }
}
