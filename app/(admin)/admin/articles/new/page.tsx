import { ArticleForm } from '@/components/admin/articles/article-form'
import { ChatCard } from '@/components/admin/chat/chat-card'
import React from 'react'

const page = () => {
  return (
    <div className="min-h-screen w-full py-6 px-4">
      <div className="w-full">
        <ArticleForm />
      </div>
    </div>
  )
}

export default page
