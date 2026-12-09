import { beforeAll, describe, expect, it, vi } from "vitest"

type Store = typeof import("./store")
let store: Store

// The stores save to sessionStorage, which doesn't exist in Node, so give them a simple fake first.
beforeAll(async () => {
  const data = new Map<string, string>()
  vi.stubGlobal("sessionStorage", {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
    removeItem: (key: string) => void data.delete(key),
  })
  store = await import("./store")
})

describe("useSessionId", () => {
  it("starts with no session", () => {
    expect(store.useSessionId.getState().gameSessionId).toBeNull()
  })

  it("remembers the game session id", () => {
    store.useSessionId.getState().updateGameSessionId("abc-123")
    expect(store.useSessionId.getState().gameSessionId).toBe("abc-123")
  })

  it("keeps the purchase token empty unless one is given", () => {
    store.useSessionId.getState().updateShopSessionId("shop-1")
    expect(store.useSessionId.getState().shopPurchaseToken).toBeNull()
    store.useSessionId.getState().updateShopSessionId("shop-1", "token")
    expect(store.useSessionId.getState().shopPurchaseToken).toBe("token")
  })
})

describe("useGameSession", () => {
  it("updates the credits", () => {
    store.useGameSession.getState().updateCredits(25)
    expect(store.useGameSession.getState().amountSpend).toBe(25)
  })
})
