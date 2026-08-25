import express from 'express'
import cors from 'cors'
import http from 'http'
import path from 'path'
import { fileURLToPath } from 'url'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'
import { Server } from 'socket.io'
import { Interface, JsonRpcProvider, verifyMessage } from 'ethers'
import { v4 as uuid } from 'uuid'
import { initStore, publicUser } from './store.js'
import { answer, allowedKbFor } from './ai.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const PORT = Number(process.env.PORT || 3001)
const JWT_SECRET = process.env.JWT_SECRET || 'eastbrook-square-secret'
const ASSET_CONTRACT_ADDRESS = String(process.env.ASSET_CONTRACT_ADDRESS || '').toLowerCase()
const BASE_SEPOLIA_RPC_URL = process.env.BASE_SEPOLIA_RPC_URL || 'https://sepolia.base.org'
const chainProvider = ASSET_CONTRACT_ADDRESS ? new JsonRpcProvider(BASE_SEPOLIA_RPC_URL, 84532) : null
const assetInterface = new Interface([
  'event WearablePurchased(address indexed buyer, uint256 indexed tokenId, uint256 amount, uint256 value)'
])
const TOKEN_ACCESSORIES = { 1: 'glasses', 2: 'cap', 3: 'pack', 4: 'scarf', 5: 'jacket' }
const store = initStore()

const app = express()
app.use(cors({ origin: true, credentials: true }))
app.use(express.json({ limit: '1mb' }))

function sign(user) {
  return jwt.sign({ sub: user.id, role: user.role }, JWT_SECRET, { expiresIn: '7d' })
}

function auth(req, res, next) {
  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : null
  if (!token) return res.status(401).json({ error: 'Sign in required' })
  try {
    const payload = jwt.verify(token, JWT_SECRET)
    const user = store.users.find((u) => u.id === payload.sub)
    if (!user) return res.status(401).json({ error: 'Unknown session' })
    req.user = user
    next()
  } catch {
    return res.status(401).json({ error: 'Session expired' })
  }
}

function adminOnly(req, res, next) {
  const role = store.roles.find((r) => r.id === req.user.role)
  if (!role?.admin) return res.status(403).json({ error: 'Admin only' })
  next()
}

function roleOf(user) {
  return store.roles.find((r) => r.id === user.role) || store.roles[0]
}

function worldPublic() {
  return {
    roles: store.roles,
    kbs: store.kbs,
    avatars: store.avatars,
    catalog: store.catalog
  }
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, name: 'Eastbrook Square', players: players.size })
})

app.get('/api/world', (_req, res) => {
  res.json(worldPublic())
})

function makeWalker(name) {
  return {
    id: uuid(),
    email: `walker-${uuid().slice(0, 8)}@eastbrook.app`,
    name,
    role: 'user',
    passwordHash: null,
    wallet: null,
    balance: 250,
    avatar: {
      color: '#6b5344',
      accent: '#e8dcc8',
      accessory: 'glasses',
      skin: '#e0ac69',
      hair: '#3b2a1a',
      hairStyle: 'short',
      nftId: null
    },
    owned: ['glasses', 'cap', 'scarf', 'pack', 'jacket'],
    gifts: [],
    createdAt: Date.now()
  }
}

app.post('/api/auth/enter', (_req, res) => {
  const names = ['Sam Cole', 'Jules Hart', 'Noor Ali', 'Robin West', 'Ivy Chen']
  const user = makeWalker(names[Math.floor(Math.random() * names.length)])
  store.users = [...store.users, user]
  res.json({ token: sign(user), user: publicUser(user), world: worldPublic() })
})

app.post('/api/auth/register', (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase()
  const name = String(req.body.name || '').trim()
  const password = String(req.body.password || '')
  if (!email.includes('@') || password.length < 4 || name.length < 2) {
    return res.status(400).json({ error: 'Name, email, and a password of 4+ characters are required.' })
  }
  if (store.users.some((u) => u.email === email)) {
    return res.status(409).json({ error: 'That email is already registered.' })
  }
  const user = {
    id: uuid(),
    email,
    name,
    role: 'user',
    passwordHash: bcrypt.hashSync(password, 8),
    wallet: null,
    balance: 250,
    avatar: {
      color: '#6b5344',
      accent: '#e8dcc8',
      accessory: 'glasses',
      skin: '#e0ac69',
      hair: '#3b2a1a',
      hairStyle: 'short',
      nftId: null
    },
    owned: ['glasses'],
    gifts: [],
    createdAt: Date.now()
  }
  store.users = [...store.users, user]
  res.json({ token: sign(user), user: publicUser(user), world: worldPublic() })
})

app.post('/api/auth/login', (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase()
  const password = String(req.body.password || '')
  const user = store.users.find((u) => u.email === email)
  if (!user || !user.passwordHash || !bcrypt.compareSync(password, user.passwordHash)) {
    return res.status(401).json({ error: 'Email or password is incorrect.' })
  }
  res.json({ token: sign(user), user: publicUser(user), world: worldPublic() })
})

app.get('/api/auth/wallet-nonce', (req, res) => {
  const address = String(req.body?.address || req.query.address || '').toLowerCase()
  if (!/^0x[a-f0-9]{40}$/.test(address)) {
    return res.status(400).json({ error: 'Valid wallet address required.' })
  }
  const nonce = `Eastbrook sign-in ${uuid()} at ${new Date().toISOString()}`
  const nonces = store.nonces
  nonces[address] = { nonce, at: Date.now() }
  store.nonces = nonces
  res.json({ nonce })
})

app.post('/api/auth/wallet', (req, res) => {
  const address = String(req.body.address || '').toLowerCase()
  const signature = String(req.body.signature || '')
  const record = store.nonces[address]
  if (!record || Date.now() - record.at > 10 * 60 * 1000) {
    return res.status(400).json({ error: 'Ask for a fresh nonce, then sign it in MetaMask.' })
  }
  let recovered
  try {
    recovered = verifyMessage(record.nonce, signature).toLowerCase()
  } catch {
    return res.status(400).json({ error: 'Signature could not be verified.' })
  }
  if (recovered !== address) return res.status(401).json({ error: 'Signature does not match wallet.' })

  const nonces = store.nonces
  delete nonces[address]
  store.nonces = nonces

  let user = store.users.find((u) => u.wallet === address)
  if (!user) {
    user = {
      id: uuid(),
      email: `${address.slice(0, 8)}@wallet.eastbrook`,
      name: `Wallet ${address.slice(0, 6)}`,
      role: 'user',
      passwordHash: null,
      wallet: address,
      balance: 250,
      avatar: {
        color: '#6b5344',
        accent: '#e8dcc8',
        accessory: 'none',
        skin: '#e0ac69',
        hair: '#2b1d14',
        hairStyle: 'short',
        nftId: null
      },
      owned: [],
      gifts: [],
      createdAt: Date.now()
    }
    store.users = [...store.users, user]
  }
  res.json({ token: sign(user), user: publicUser(user), world: worldPublic() })
})

app.get('/api/me', auth, (req, res) => {
  res.json({ user: publicUser(req.user), world: worldPublic(), role: roleOf(req.user) })
})

app.patch('/api/me/avatar', auth, (req, res) => {
  const users = store.users
  const user = users.find((u) => u.id === req.user.id)
  const color = req.body.color || user.avatar.color
  const accent = req.body.accent || user.avatar.accent
  let accessory = user.avatar.accessory
  if (req.body.accessory) {
    accessory = req.body.accessory
    if (accessory !== 'none' && !user.owned.includes(accessory)) {
      return res.status(403).json({ error: 'Purchase this wearable before equipping it.' })
    }
  }
  const skin = req.body.skin || user.avatar.skin
  const hair = req.body.hair || user.avatar.hair
  const hairStyle = req.body.hairStyle || user.avatar.hairStyle
  const nftId = user.avatar.nftId
  user.avatar = { ...user.avatar, color, accent, accessory, skin, hair, hairStyle, nftId }
  store.users = users
  res.json({ user: publicUser(user) })
})

app.post('/api/shop/buy', auth, (req, res) => {
  const item = store.catalog.find((c) => c.id === req.body.itemId)
  if (!item) return res.status(404).json({ error: 'Unknown item' })
  const users = store.users
  const user = users.find((u) => u.id === req.user.id)
  if (user.balance < item.price) return res.status(400).json({ error: 'Not enough marks' })

  if (item.kind === 'gift') {
    const targetId = req.body.targetId
    const target = store.avatars.find((a) => a.id === targetId)
    if (!target) return res.status(400).json({ error: 'Pick an avatar to gift.' })
    user.balance -= item.price
    user.gifts = [...user.gifts, { id: uuid(), to: targetId, at: Date.now() }]
    store.users = users
    const entry = { id: uuid(), type: 'gift', userId: user.id, itemId: item.id, targetId, at: Date.now() }
    store.ledger = [...store.ledger, entry]
    broadcast('world:event', { type: 'gift', from: user.name, to: target.name, item: item.name })
    return res.json({ user: publicUser(user), event: entry })
  }

  if (user.owned.includes(item.id)) return res.status(400).json({ error: 'You already own this wearable.' })
  user.balance -= item.price
  user.owned = [...user.owned, item.id]
  user.avatar.accessory = item.accessory
  store.users = users
  store.ledger = [...store.ledger, { id: uuid(), type: 'buy', userId: user.id, itemId: item.id, at: Date.now() }]
  res.json({ user: publicUser(user) })
})

app.post('/api/wallet/send', auth, (req, res) => {
  const amount = Number(req.body.amount)
  const toEmail = String(req.body.to || '').trim().toLowerCase()
  if (!Number.isFinite(amount) || amount <= 0) return res.status(400).json({ error: 'Invalid amount' })
  const users = store.users
  const from = users.find((u) => u.id === req.user.id)
  const to = users.find((u) => u.email === toEmail)
  if (!to) return res.status(404).json({ error: 'No player with that email.' })
  if (from.balance < amount) return res.status(400).json({ error: 'Not enough marks' })
  from.balance -= amount
  to.balance += amount
  store.users = users
  store.ledger = [...store.ledger, { id: uuid(), type: 'send', from: from.id, to: to.id, amount, at: Date.now() }]
  res.json({ user: publicUser(from) })
})

app.post('/api/blockchain/sync-purchase', auth, async (req, res) => {
  if (!chainProvider || !/^0x[a-f0-9]{40}$/.test(ASSET_CONTRACT_ADDRESS)) {
    return res.status(503).json({ error: 'On-chain settlement is not configured on this server.' })
  }
  if (!req.user.wallet) return res.status(400).json({ error: 'Authenticate with MetaMask first.' })

  const hash = String(req.body.hash || '')
  const expectedTokenId = Number(req.body.tokenId)
  if (!/^0x[a-fA-F0-9]{64}$/.test(hash) || !TOKEN_ACCESSORIES[expectedTokenId]) {
    return res.status(400).json({ error: 'A valid purchase transaction and wearable are required.' })
  }

  try {
    const receipt = await chainProvider.getTransactionReceipt(hash)
    if (!receipt || receipt.status !== 1 || receipt.to?.toLowerCase() !== ASSET_CONTRACT_ADDRESS) {
      return res.status(400).json({ error: 'The Base Sepolia purchase is not confirmed.' })
    }

    const purchase = receipt.logs
      .filter((log) => log.address.toLowerCase() === ASSET_CONTRACT_ADDRESS)
      .map((log) => {
        try {
          return assetInterface.parseLog(log)
        } catch {
          return null
        }
      })
      .find((event) =>
        event?.name === 'WearablePurchased' &&
        event.args.buyer.toLowerCase() === req.user.wallet.toLowerCase() &&
        Number(event.args.tokenId) === expectedTokenId &&
        event.args.amount > 0n
      )

    if (!purchase) return res.status(400).json({ error: 'No matching wearable purchase was found.' })
    if (store.ledger.some((entry) =>
      entry.userId === req.user.id && entry.transactionHash?.toLowerCase() === hash.toLowerCase()
    )) {
      return res.json({ user: publicUser(req.user), verified: true, alreadySynced: true })
    }

    const users = store.users
    const user = users.find((entry) => entry.id === req.user.id)
    const accessory = TOKEN_ACCESSORIES[expectedTokenId]
    if (!user.owned.includes(accessory)) user.owned = [...user.owned, accessory]
    user.avatar = {
      ...user.avatar,
      accessory,
      nftId: `BASE-${expectedTokenId}-${hash.slice(2, 8).toUpperCase()}`
    }
    store.users = users
    store.ledger = [...store.ledger, {
      id: uuid(),
      type: 'onchain-buy',
      userId: user.id,
      itemId: accessory,
      tokenId: expectedTokenId,
      transactionHash: hash,
      blockNumber: receipt.blockNumber,
      at: Date.now()
    }]
    res.json({ user: publicUser(user), verified: true })
  } catch {
    res.status(502).json({ error: 'Could not verify the transaction on Base Sepolia.' })
  }
})

app.get('/api/admin/state', auth, adminOnly, (_req, res) => {
  res.json({
    roles: store.roles,
    kbs: store.kbs,
    docs: store.docs,
    avatars: store.avatars,
    users: store.users.map(publicUser),
    ledger: store.ledger.slice(-40).reverse()
  })
})

app.post('/api/admin/docs', auth, adminOnly, (req, res) => {
  const kbId = req.body.kbId
  if (!store.kbs.some((k) => k.id === kbId)) return res.status(400).json({ error: 'Unknown knowledge base' })
  const doc = {
    id: uuid(),
    kbId,
    title: String(req.body.title || 'Untitled').slice(0, 80),
    body: String(req.body.body || '').slice(0, 4000)
  }
  if (doc.body.length < 20) return res.status(400).json({ error: 'Write at least a short paragraph.' })
  store.docs = [...store.docs, doc]
  res.json({ docs: store.docs })
})

app.delete('/api/admin/docs/:id', auth, adminOnly, (req, res) => {
  store.docs = store.docs.filter((d) => d.id !== req.params.id)
  res.json({ docs: store.docs })
})

app.put('/api/admin/roles/:id', auth, adminOnly, (req, res) => {
  const roles = store.roles.map((r) => {
    if (r.id !== req.params.id) return r
    const kbs = Array.isArray(req.body.kbs) ? req.body.kbs : r.kbs
    return { ...r, kbs, description: req.body.description || r.description }
  })
  store.roles = roles
  res.json({ roles })
})

app.put('/api/admin/avatars/:id', auth, adminOnly, (req, res) => {
  const avatars = store.avatars.map((a) => {
    if (a.id !== req.params.id) return a
    return {
      ...a,
      name: req.body.name || a.name,
      title: req.body.title || a.title,
      personality: req.body.personality || a.personality,
      greeting: req.body.greeting || a.greeting,
      color: req.body.color || a.color,
      accent: req.body.accent || a.accent,
      accessory: req.body.accessory || a.accessory,
      kbs: Array.isArray(req.body.kbs) ? req.body.kbs : a.kbs,
      position: Array.isArray(req.body.position) ? req.body.position : a.position
    }
  })
  store.avatars = avatars
  broadcast('world:avatars', avatars)
  res.json({ avatars })
})

app.put('/api/admin/users/:id/role', auth, adminOnly, (req, res) => {
  const roleId = req.body.role
  if (!store.roles.some((r) => r.id === roleId)) return res.status(400).json({ error: 'Unknown role' })
  const users = store.users.map((u) => (u.id === req.params.id ? { ...u, role: roleId } : u))
  store.users = users
  res.json({ users: users.map(publicUser) })
})

const server = http.createServer(app)
const io = new Server(server, { cors: { origin: true } })
const players = new Map()

function broadcast(event, payload) {
  io.emit(event, payload)
}

function snapshot() {
  return [...players.values()].map(({ socketId, ...p }) => p)
}

io.use((socket, next) => {
  try {
    const token = socket.handshake.auth?.token
    const payload = jwt.verify(token, JWT_SECRET)
    const user = store.users.find((u) => u.id === payload.sub)
    if (!user) return next(new Error('Unknown user'))
    socket.user = user
    next()
  } catch {
    next(new Error('Unauthorized'))
  }
})

io.on('connection', (socket) => {
  const user = socket.user
  players.set(socket.id, {
    socketId: socket.id,
    id: user.id,
    name: user.name,
    role: user.role,
    avatar: user.avatar,
    x: 0,
    y: 0,
    z: 6,
    rot: 0
  })
  socket.emit('players:all', snapshot())
  socket.broadcast.emit('player:join', players.get(socket.id))

  socket.on('move', (pose) => {
    const current = players.get(socket.id)
    if (!current) return
    const x = Number(pose.x)
    const z = Number(pose.z)
    const rot = Number(pose.rot)
    if (![x, z, rot].every(Number.isFinite)) return
    current.x = Math.max(-38, Math.min(38, x))
    current.z = Math.max(-38, Math.min(38, z))
    current.rot = rot
    current.avatar = store.users.find((u) => u.id === user.id)?.avatar || current.avatar
    socket.broadcast.emit('player:move', {
      id: user.id,
      x: current.x,
      z: current.z,
      rot: current.rot,
      avatar: current.avatar
    })
  })

  socket.on('chat', async (payload, cb) => {
    try {
      const live = store.users.find((u) => u.id === user.id)
      const role = roleOf(live)
      const npc = store.avatars.find((a) => a.id === payload.npcId)
      if (!npc) return cb?.({ error: 'No avatar in range.' })
      const allowed = allowedKbFor(role)
      const avatarKbs = new Set(npc.kbs)
      const overlap = new Set([...allowed].filter((k) => avatarKbs.has(k)))
      if (!overlap.size) {
        const reply = {
          text: `${npc.name} cannot open a channel for the ${role.name} role. Ask an administrator to map your role onto this avatar’s knowledge bases.`,
          citations: [],
          source: 'rbac'
        }
        cb?.({ ok: true, reply, npcId: npc.id })
        return
      }
      const result = await answer({
        query: String(payload.message || '').slice(0, 500),
        avatar: npc,
        role,
        docs: store.docs,
        allowedKb: overlap,
        openaiKey: process.env.OPENAI_API_KEY
      })
      cb?.({ ok: true, reply: result, npcId: npc.id })
    } catch (err) {
      cb?.({ error: 'AI channel dropped. Try again.' })
    }
  })

  socket.on('disconnect', () => {
    players.delete(socket.id)
    socket.broadcast.emit('player:leave', user.id)
  })
})

const clientDist = path.join(__dirname, '../../client/dist')
app.use(express.static(clientDist))
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api') || req.path.startsWith('/socket.io')) return next()
  res.sendFile(path.join(clientDist, 'index.html'))
})

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Eastbrook square on http://0.0.0.0:${PORT}`)
})
