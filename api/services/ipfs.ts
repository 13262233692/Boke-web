const IPFS_API_URL = process.env.IPFS_API_URL || 'http://127.0.0.1:5001'
const IPFS_GATEWAY = process.env.IPFS_GATEWAY || 'https://ipfs.io/ipfs'

export async function uploadToIPFS(content: string): Promise<string> {
  const formData = new FormData()
  formData.append('file', new Blob([content]), 'article.md')

  const res = await fetch(`${IPFS_API_URL}/api/v0/add`, {
    method: 'POST',
    body: formData,
  })

  if (!res.ok) {
    throw new Error(`IPFS upload failed: ${res.statusText}`)
  }

  const data = await res.json()
  return data.Hash as string
}

export async function fetchFromIPFS(cid: string): Promise<string> {
  const res = await fetch(`${IPFS_GATEWAY}/${cid}`)

  if (!res.ok) {
    throw new Error(`IPFS fetch failed: ${res.statusText}`)
  }

  return await res.text()
}

export async function pinCID(cid: string): Promise<boolean> {
  const res = await fetch(`${IPFS_API_URL}/api/v0/pin/add?arg=${cid}`, {
    method: 'POST',
  })

  if (!res.ok) {
    return false
  }

  return true
}

export async function isPinned(cid: string): Promise<boolean> {
  const res = await fetch(`${IPFS_API_URL}/api/v0/pin/ls?arg=${cid}`, {
    method: 'POST',
  })

  if (!res.ok) {
    return false
  }

  const data = await res.json()
  return data.Keys && data.Keys[cid] !== undefined
}
