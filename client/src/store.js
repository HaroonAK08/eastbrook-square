import { create } from 'zustand'
import { api, getToken, setToken } from './api.js'

export const useStore = create((set, get) => ({
  user: null,
  world: null,
  role: null,
  nearby: null,
  others: {},
  panel: null,
  toast: '',
  messages: [],
  ownedWearables: {},
  transaction: null,
  locked: false,
  pose: { x: 0, z: 6 },

  setLocked: (locked) => set({ locked }),
  setNearby: (nearby) => set({ nearby }),
  setPanel: (panel) => set({ panel }),
  setOwnedWearables: (ownedWearables) => set({ ownedWearables }),
  setTransaction: (transaction) => set({ transaction }),
  flash: (toast) => {
    set({ toast })
    setTimeout(() => set({ toast: '' }), 2800)
  },

  upsertOther: (p) => set({ others: { ...get().others, [p.id]: p } }),
  removeOther: (id) => {
    const others = { ...get().others }
    delete others[id]
    set({ others })
  },
  loadOthers: (list) => {
    const others = {}
    const me = get().user?.id
    for (const p of list) if (p.id !== me) others[p.id] = p
    set({ others })
  },
  pushMessage: (msg) => set({ messages: [...get().messages, msg].slice(-40) }),
  clearChat: () => set({ messages: [] }),

  hydrate: async () => {
    if (!getToken()) return
    try {
      const data = await api('/api/me')
      set({ user: data.user, world: data.world, role: data.role })
    } catch {
      setToken(null)
      set({ user: null })
    }
  },

  loginSuccess: (data) => {
    setToken(data.token)
    const role = data.world.roles.find((r) => r.id === data.user.role)
    set({ user: data.user, world: data.world, role, ownedWearables: {}, transaction: null })
  },

  logout: () => {
    setToken(null)
    set({ user: null, others: {}, messages: [], panel: null, ownedWearables: {}, transaction: null })
  },

  setUser: (user) => set({ user })
}))
