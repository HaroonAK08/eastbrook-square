const TOKEN_KEY = 'eastbrook_token'

export function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token)
  else localStorage.removeItem(TOKEN_KEY)
}

export async function api(path, options = {}) {
  const headers = { ...(options.headers || {}) }
  if (options.body && !(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json'
  }
  const token = getToken()
  if (token) headers.Authorization = `Bearer ${token}`
  const res = await fetch(path, { ...options, headers })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || 'Request failed')
  return data
}

export async function connectMetaMask() {
  const eth = window.ethereum
  if (!eth) throw new Error('MetaMask is not installed in this browser.')
  const accounts = await eth.request({ method: 'eth_requestAccounts' })
  const address = accounts[0]
  const { nonce } = await api(`/api/auth/wallet-nonce?address=${address}`)
  const signature = await eth.request({
    method: 'personal_sign',
    params: [nonce, address]
  })
  return api('/api/auth/wallet', {
    method: 'POST',
    body: JSON.stringify({ address, signature })
  })
}

export function shortenAddress(address) {
  return address ? `${address.slice(0, 6)}…${address.slice(-4)}` : ''
}
