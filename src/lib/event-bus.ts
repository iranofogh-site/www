// ─── Lightweight Event Bus ──────────────────────────────────────────
// Simple pub/sub event system for internal communication between services.
// For production, replace with Redis Pub/Sub or RabbitMQ.

type EventHandler = (payload: any) => void | Promise<void>

const handlers = new Map<string, Set<EventHandler>>()
const asyncHandlers = new Map<string, Set<EventHandler>>()

// ─── Public API ───────────────────────────────────────────────────

export function on(event: string, handler: EventHandler): () => void {
  if (!handlers.has(event)) handlers.set(event, new Set())
  handlers.get(event)!.add(handler)
  return () => { handlers.get(event)?.delete(handler) }
}

export function onAsync(event: string, handler: EventHandler): () => void {
  if (!asyncHandlers.has(event)) asyncHandlers.set(event, new Set())
  asyncHandlers.get(event)!.add(handler)
  return () => { asyncHandlers.get(event)?.delete(handler) }
}

export function emit(event: string, payload?: any): void {
  const sync = handlers.get(event)
  if (sync) {
    for (const h of sync) {
      try { h(payload) } catch (e) { console.error(`[EventBus] Error in handler for "${event}":`, e) }
    }
  }
  const async = asyncHandlers.get(event)
  if (async) {
    for (const h of async) {
      Promise.resolve().then(() => {
        try { return h(payload) } catch (e) { console.error(`[EventBus] Async error for "${event}":`, e) }
      })
    }
  }
}

export function off(event: string): void {
  handlers.delete(event)
  asyncHandlers.delete(event)
}

export function listenerCount(event: string): number {
  return (handlers.get(event)?.size ?? 0) + (asyncHandlers.get(event)?.size ?? 0)
}

// ─── Predefined Events ────────────────────────────────────────────

export const Events = {
  ORDER_CREATED: "order:created",
  ORDER_STATUS_CHANGED: "order:status_changed",
  PRODUCT_CREATED: "product:created",
  PRODUCT_UPDATED: "product:updated",
  PRODUCT_DELETED: "product:deleted",
  USER_REGISTERED: "user:registered",
  USER_LOGIN: "user:login",
  PAYMENT_SUCCESS: "payment:success",
  PAYMENT_FAILED: "payment:failed",
  STOCK_LOW: "stock:low",
  STOCK_OUT: "stock:out",
  CACHE_INVALIDATE: "cache:invalidate",
  BACKUP_COMPLETED: "backup:completed",
  NEWSLETTER_SENT: "newsletter:sent",
  WALLET_TRANSACTION: "wallet:transaction",
} as const
