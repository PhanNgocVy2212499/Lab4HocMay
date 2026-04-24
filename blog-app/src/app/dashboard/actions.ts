'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'

export async function createPost(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Not authenticated')
  }

  const title = formData.get('title') as string
  const content = formData.get('content') as string
  const excerpt = formData.get('excerpt') as string
  const status = formData.get('status') as 'draft' | 'published'

  const { error } = await supabase.from('posts').insert({
    title,
    content,
    excerpt,
    status,
    author_id: user.id,
    published_at: status === 'published' ? new Date().toISOString() : null,
  })

  if (error) {
    console.error(error)
    redirect('/dashboard/new?error=' + encodeURIComponent(error.message))
  }

  revalidatePath('/')
  revalidatePath('/dashboard')
  redirect('/dashboard')
}

export async function updatePost(postId: string, formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Not authenticated')
  }

  const title = formData.get('title') as string
  const content = formData.get('content') as string
  const excerpt = formData.get('excerpt') as string
  const status = formData.get('status') as 'draft' | 'published'

  const { error } = await supabase
    .from('posts')
    .update({
      title,
      content,
      excerpt,
      status,
      published_at: status === 'published' ? new Date().toISOString() : null,
      updated_at: new Date().toISOString(),
    })
    .eq('id', postId)
    .eq('author_id', user.id)

  if (error) {
    console.error(error)
    redirect(`/dashboard/edit/${postId}?error=${encodeURIComponent(error.message)}`)
  }

  revalidatePath('/')
  revalidatePath('/dashboard')
  revalidatePath(`/posts/${postId}`) // This might be slug-based, but revalidating paths helps
  redirect('/dashboard')
}

export async function deletePost(postId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Not authenticated')
  }

  const { error } = await supabase
    .from('posts')
    .delete()
    .eq('id', postId)
    .eq('author_id', user.id)

  if (error) {
    console.error(error)
    return { error: error.message }
  }

  revalidatePath('/')
  revalidatePath('/dashboard')
  redirect('/dashboard')
}
