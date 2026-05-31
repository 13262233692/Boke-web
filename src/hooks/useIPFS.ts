import { useState } from 'react'

export function useIPFS() {
  const [isUploading, setIsUploading] = useState(false)
  const [cid, setCid] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const uploadContent = async (content: string): Promise<string> => {
    setIsUploading(true)
    setError(null)
    setCid(null)
    try {
      const res = await fetch('/api/pin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content }),
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: 'Upload failed' }))
        throw new Error(err.error || 'Upload failed')
      }
      const data = await res.json()
      const returnedCid = data.cid
      setCid(returnedCid)
      return returnedCid
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Upload failed'
      setError(message)
      throw err
    } finally {
      setIsUploading(false)
    }
  }

  return {
    uploadContent,
    isUploading,
    cid,
    error,
  }
}
