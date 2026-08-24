# Eastbrook Square

A walkable harbour square in the browser. You step in, look around, and talk to people standing on the cobbles. No account. One click.

Live demo: [http://169.58.77.237:3088](http://169.58.77.237:3088)

![Enter the square](docs/enter.png)

![The square](docs/square.png)

![Wardrobe](docs/wardrobe.png)

## What it is

A small 3D district you can send to someone as a link.

- Third-person walk (WASD)
- Other visitors appear if they are in the square at the same time
- Four locals (Mara, Theo, Elena, Harun) answer from staff notes
- Wardrobe: skin, hair, clothes, extras — applied on click
- Stall for gifts and marks
- Optional MetaMask receipt in the wardrobe

## Try it locally

```bash
npm run setup
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) and click **Enter the square**.

| Key | Action |
| --- | --- |
| WASD | Walk |
| Shift | Hurry |
| Click the square | Look around |
| Esc | Free the mouse |
| E | Talk to whoever is next to you |
| C | Wardrobe |
| B | Stall |

Ask Mara how to get around. Ask Harun about budget as a visitor — he should refuse.

## Stack

| Layer | What |
| --- | --- |
| World | Three.js, React Three Fiber |
| Client | React, Vite |
| Server | Node, Express |
| Presence | Socket.IO |
| Session | JWT after you enter |
| Wallet | MetaMask (optional) |

Data is JSON on disk. That is enough for a public demo. A production build would sit on Postgres, Redis, and a vector store.

## Repo

`eastbrook-square` — keep that name on GitHub. It matches the world, and it does not look like a brief clone.
