export const DEMO_PASSWORD = 'eastbrook'

export const roles = [
  {
    id: 'user',
    name: 'Visitor',
    description: 'Public square access: wayfinding and house rules.',
    kbs: ['global'],
    admin: false
  },
  {
    id: 'sales',
    name: 'Floor',
    description: 'Market stall inventory, gifts, and marks ledger.',
    kbs: ['global', 'sales'],
    admin: false
  },
  {
    id: 'manager',
    name: 'Ops',
    description: 'Crowd limits, publishing, and square health.',
    kbs: ['global', 'sales', 'manager'],
    admin: false
  },
  {
    id: 'vp',
    name: 'Director',
    description: 'Budget, chain notes, and shipping plan.',
    kbs: ['global', 'sales', 'manager', 'strategy'],
    admin: false
  },
  {
    id: 'admin',
    name: 'Admin',
    description: 'Staff desk: knowledge, people, and NPC briefs.',
    kbs: ['global', 'sales', 'manager', 'strategy'],
    admin: true
  }
]

export const knowledgeBases = [
  {
    id: 'global',
    name: 'Square notes',
    description: 'How to walk, where things sit, who to ask.',
    color: '#3d5a40'
  },
  {
    id: 'sales',
    name: 'Market floor',
    description: 'Stalls, outfits, gifts, marks.',
    color: '#b45a2a'
  },
  {
    id: 'manager',
    name: 'Ops binder',
    description: 'Capacity, publishing, incident notes.',
    color: '#4a5d73'
  },
  {
    id: 'strategy',
    name: 'Director file',
    description: 'Budget, chain, and the next two quarters.',
    color: '#6b3f2a'
  }
]

export const documents = [
  {
    id: 'g1',
    kbId: 'global',
    title: 'Getting around',
    body: 'Use WASD to walk. Hold Shift if you are in a hurry. Click the square once so the mouse steers the camera. When you are close to someone, press E to talk. C opens your wardrobe. B opens the market stall. Esc frees the mouse. That is the whole control set.'
  },
  {
    id: 'g2',
    kbId: 'global',
    title: 'The square',
    body: 'This is Eastbrook Square, a small harbour district built for the browser. North is the reading room where Mara helps visitors. East is Theo’s market. South is Elena’s workshop. West is the archive where Harun keeps the closed files. If you want a conversation, walk up to the person — they will not shout across the cobbles.'
  },
  {
    id: 'g3',
    kbId: 'global',
    title: 'Accounts',
    body: 'You can make an email account or sign in with MetaMask. Wallet login only asks you to sign a one-time message. Visitors see the public square notes. Floor, ops, and director each unlock extra files. That mapping lives on the staff desk, not in the client.'
  },
  {
    id: 'g4',
    kbId: 'global',
    title: 'Talking',
    body: 'The Talk button uses the browser speech API. Speak, we send the transcript to whoever you are standing next to, and they answer in the panel. They can read the reply aloud. Player-to-player voice is a later piece of work, not this build.'
  },
  {
    id: 's1',
    kbId: 'sales',
    title: 'Marks',
    body: 'Marks are the district demo currency. New visitors arrive with 250. Outfits run 55 to 140. Wallet visitors can instead settle a wearable purchase through the ERC-1155 contract on Base Sepolia. The server verifies the confirmed purchase event before adding the wearable to their profile.'
  },
  {
    id: 's2',
    kbId: 'sales',
    title: 'Stall list',
    body: 'On the rack this week: wire glasses (55), wool cap (70), canvas pack (90), linen scarf (80), field jacket (140), and a paper parcel (20). Guests can use marks. Wallet visitors can buy the five wearables on Base Sepolia and the wardrobe reads ownership from ERC-1155 balances.'
  },
  {
    id: 's3',
    kbId: 'sales',
    title: 'Gifts',
    body: 'From the stall, pick parcel, choose Mara, Theo, Elena, or Harun, and send. Marks come off the visitor, a ledger row is written, and anyone else on the square sees the notice. Floor staff can also settle a tab between two emails.'
  },
  {
    id: 'm1',
    kbId: 'manager',
    title: 'Crowd notes',
    body: 'This shard is comfortable at about eighty walkers. Poses go out at ten hertz. We drop updates past forty metres. Staff chat shares the same socket. If the tick climbs over eight milliseconds on a four-core box, start trimming distant bodies before touching AI.'
  },
  {
    id: 'm2',
    kbId: 'manager',
    title: 'Publishing',
    body: 'Ops can add square notes and market copy. They cannot open the director file. A new document is live on the next question. If visitors keep hitting a closed door with Harun, that is the permission map doing its job, not a crash.'
  },
  {
    id: 'm3',
    kbId: 'manager',
    title: 'If it stalls',
    body: 'Chat slower than two seconds: answer from files only until the worker is back. Socket drops: check sticky sessions. The stall does not track stock in this build. Do not page director for a visitor asking about budget.'
  },
  {
    id: 'v1',
    kbId: 'strategy',
    title: 'What we are shipping',
    body: 'Two-quarter plan already in motion: email and wallet identity, staff permissions on the knowledge files, a walkable square with people you can talk to, wearable receipts, stall commerce, then a voice room. This Node service is the working copy. The socket events are small enough to move to Go if we outgrow it.'
  },
  {
    id: 'v2',
    kbId: 'strategy',
    title: 'Budget notes',
    body: 'Working supply: one billion marks. Nine percent player pool, eleven percent partners, fourteen percent team over twenty months, rest in the district purse. A mint burns twelve percent of the fee. Pose data stays off the chain. This page is director-only.'
  },
  {
    id: 'v3',
    kbId: 'strategy',
    title: 'Chain notes',
    body: 'Settlement runs on the Base Sepolia EVM L2 testnet. Walking and talk stay on the server. ERC-1155 ownership and stall receipts go on-chain, while the Node service verifies purchase events and broadcasts the resulting avatar. Metadata uses IPFS URIs. Contracts use Hardhat and OpenZeppelin, and the client talks through Ethers.'
  }
]

export const avatars = [
  {
    id: 'mara',
    name: 'Mara',
    title: 'Reading room',
    personality: 'Quiet, practical, talks like a local showing someone the way. Does not invent closed-file facts.',
    greeting: 'Mara. I can show you around the square if you are new.',
    color: '#c4b59a',
    accent: '#3d3a36',
    accessory: 'glasses',
    skin: '#c68642',
    hair: '#2b1d14',
    hairStyle: 'long',
    position: [0, 0, -15],
    kbs: ['global'],
    voicePitch: 1.12
  },
  {
    id: 'theo',
    name: 'Theo',
    title: 'Market',
    personality: 'Dry, a bit fast. Sells clothes and parcels. Sends money talk to Harun.',
    greeting: 'Theo. If you need a jacket or a parcel, I have the board.',
    color: '#6b3f2a',
    accent: '#e8dcc8',
    accessory: 'jacket',
    skin: '#e0ac69',
    hair: '#1a1410',
    hairStyle: 'short',
    position: [15, 0, 0],
    kbs: ['global', 'sales'],
    voicePitch: 0.88
  },
  {
    id: 'elena',
    name: 'Elena',
    title: 'Workshop',
    personality: 'Even voice. Talks in numbers and checklists, not slogans.',
    greeting: 'Elena. Ask about capacity, publishing, or whether the square is healthy.',
    color: '#4a5d73',
    accent: '#d7c4a8',
    accessory: 'scarf',
    skin: '#8d5524',
    hair: '#111111',
    hairStyle: 'bun',
    position: [0, 0, 15],
    kbs: ['global', 'sales', 'manager'],
    voicePitch: 1.02
  },
  {
    id: 'harun',
    name: 'Harun',
    title: 'Archive',
    personality: 'Short answers. Opens budget and chain notes only for director or admin.',
    greeting: 'Harun. If your desk has director clearance, we can talk the closed file.',
    color: '#3d3a36',
    accent: '#c4b59a',
    accessory: 'cap',
    skin: '#8d5524',
    hair: '#1c120c',
    hairStyle: 'short',
    position: [-15, 0, 0],
    kbs: ['global', 'strategy'],
    voicePitch: 0.8
  }
]

export const catalog = [
  { id: 'glasses', name: 'Wire glasses', kind: 'accessory', accessory: 'glasses', price: 55, desc: 'Thin frames. Mara wears a pair.' },
  { id: 'cap', name: 'Wool cap', kind: 'accessory', accessory: 'cap', price: 70, desc: 'Folded brim, charcoal.' },
  { id: 'pack', name: 'Canvas pack', kind: 'accessory', accessory: 'pack', price: 90, desc: 'Day bag, sits on the back.' },
  { id: 'scarf', name: 'Linen scarf', kind: 'accessory', accessory: 'scarf', price: 80, desc: 'Looped at the neck.' },
  { id: 'jacket', name: 'Field jacket', kind: 'accessory', accessory: 'jacket', price: 140, desc: 'Heavy cotton, open collar.' },
  { id: 'gift', name: 'Paper parcel', kind: 'gift', accessory: null, price: 20, desc: 'Tied packet you can send across the square.' }
]
