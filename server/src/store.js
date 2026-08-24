import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import bcrypt from 'bcryptjs'
import { v4 as uuid } from 'uuid'
import {
  DEMO_PASSWORD,
  roles,
  knowledgeBases,
  documents,
  avatars,
  catalog
} from './seed.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const dataDir = path.join(__dirname, '..', 'data')
const VERSION = 2

function load(name, fallback) {
  const file = path.join(dataDir, `${name}.json`)
  if (!fs.existsSync(file)) return fallback
  return JSON.parse(fs.readFileSync(file, 'utf8'))
}

function save(name, data) {
  fs.mkdirSync(dataDir, { recursive: true })
  fs.writeFileSync(path.join(dataDir, `${name}.json`), JSON.stringify(data, null, 2))
}

function demoUsers(passwordHash) {
  const make = (email, name, role, extras = {}) => ({
    id: uuid(),
    email,
    name,
    role,
    passwordHash,
    wallet: extras.wallet || null,
    balance: extras.balance ?? 250,
    avatar: {
      color: extras.color || '#6b5344',
      accent: extras.accent || '#e8dcc8',
      accessory: extras.accessory || 'glasses',
      skin: extras.skin || '#e0ac69',
      hair: extras.hair || '#2b1d14',
      hairStyle: extras.hairStyle || 'short',
      nftId: extras.nftId || null
    },
    owned: extras.owned || ['glasses'],
    gifts: [],
    createdAt: Date.now()
  })

  return [
    make('admin@eastbrook.app', 'Nadia Voss', 'admin', {
      color: '#4a5d73',
      accessory: 'glasses',
      skin: '#c68642',
      hair: '#1a1410',
      balance: 4200,
      owned: ['glasses', 'jacket', 'scarf']
    }),
    make('director@eastbrook.app', 'Owen Hart', 'vp', {
      color: '#3d3a36',
      accessory: 'cap',
      skin: '#8d5524',
      hair: '#111111',
      balance: 1100
    }),
    make('ops@eastbrook.app', 'Elena Park', 'manager', {
      color: '#4a5d73',
      accessory: 'scarf',
      skin: '#8d5524',
      hair: '#111111',
      hairStyle: 'bun',
      balance: 760
    }),
    make('floor@eastbrook.app', 'Theo Rahman', 'sales', {
      color: '#6b3f2a',
      accessory: 'jacket',
      skin: '#e0ac69',
      hair: '#1a1410',
      balance: 540
    }),
    make('guest@eastbrook.app', 'Sam Cole', 'user', {
      color: '#6b5344',
      accessory: 'glasses',
      skin: '#e0ac69',
      hair: '#3b2a1a',
      balance: 250
    })
  ]
}

export function initStore() {
  fs.mkdirSync(dataDir, { recursive: true })
  const existing = load('meta', null)
  if (!existing || existing.version < VERSION) {
    const passwordHash = bcrypt.hashSync(DEMO_PASSWORD, 8)
    save('roles', roles)
    save('kbs', knowledgeBases)
    save('docs', documents)
    save('avatars', avatars)
    save('catalog', catalog)
    save('users', demoUsers(passwordHash))
    save('nonces', {})
    save('ledger', [])
    save('meta', { seededAt: Date.now(), version: VERSION })
  }

  return {
    get roles() {
      return load('roles', [])
    },
    set roles(v) {
      save('roles', v)
    },
    get kbs() {
      return load('kbs', [])
    },
    set kbs(v) {
      save('kbs', v)
    },
    get docs() {
      return load('docs', [])
    },
    set docs(v) {
      save('docs', v)
    },
    get avatars() {
      return load('avatars', [])
    },
    set avatars(v) {
      save('avatars', v)
    },
    get catalog() {
      return load('catalog', [])
    },
    get users() {
      return load('users', [])
    },
    set users(v) {
      save('users', v)
    },
    get nonces() {
      return load('nonces', {})
    },
    set nonces(v) {
      save('nonces', v)
    },
    get ledger() {
      return load('ledger', [])
    },
    set ledger(v) {
      save('ledger', v)
    }
  }
}

export function publicUser(user) {
  if (!user) return null
  const { passwordHash, ...rest } = user
  return rest
}
