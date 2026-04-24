'use client'

import { useState } from 'react'
import { Bookmark, BookmarkCheck } from 'lucide-react'
import { toggleSavePost } from './save-action'

export default function SaveButton({
  postId,
  initialSaved,
}: {
  postId: string
  initialSaved: boolean
}) {
  const [isSaved, setIsSaved] = useState(initialSaved)
  const [loading, setLoading] = useState(false)

  const handleToggle = async () => {
    setLoading(true)
    const result = await toggleSavePost(postId, isSaved)
    if (result.success) {
      setIsSaved(!isSaved)
    } else {
      alert('Error: ' + result.error)
    }
    setLoading(false)
  }

  return (
    <button
      onClick={handleToggle}
      disabled={loading}
      className={`flex items-center space-x-2 px-4 py-2 rounded-md transition ${
        isSaved 
          ? 'bg-blue-100 text-blue-600 hover:bg-blue-200' 
          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
      }`}
    >
      {isSaved ? (
        <>
          <BookmarkCheck className="w-5 h-5 fill-current" />
          <span>Saved</span>
        </>
      ) : (
        <>
          <Bookmark className="w-5 h-5" />
          <span>Save Post</span>
        </>
      )}
    </button>
  )
}
