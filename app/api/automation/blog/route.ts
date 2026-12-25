import { timingSafeEqual } from 'node:crypto'
import { NextResponse } from 'next/server'
import { parseNewBlogPostInput, readBlogJsonRequest } from '@/lib/blog/admin-input'
import { createBlogPost, getAllBlogPostsAdmin } from '@/lib/supabase/queries'

/**
 * Machine endpoint for the scheduled SEO writer.
 * It can only list posts and create DRAFTS. Publishing stays a human step in the dashboard.
 * Auth: `Authorization: Bearer <BLOG_AUTOMATION_TOKEN>` (env var, at least 32 characters).
 */

const MAX_DRAFTS_PER_DAY = 6

function json(data: unknown, status = 200) {
  const res = NextResponse.json(data, { status })
  res.headers.set('Cache-Control', 'no-store')
  return res
}

function authorized(request: Request): NextResponse | null {
  const secret = process.env.BLOG_AUTOMATION_TOKEN ?? ''
  if (secret.length < 32) return json({ error: 'Blog automation is not configured' }, 503)
  const header = request.headers.get('authorization') ?? ''
  const given = header.startsWith('Bearer ') ? header.slice(7).trim() : ''
  const a = Buffer.from(given)
  const b = Buffer.from(secret)
  if (a.length !== b.length || !timingSafeEqual(a, b)) return json({ error: 'Unauthorized' }, 401)
  return null
}

// GET: every post's slug, title, status and tags, so the writer avoids repeats and can link to older posts.
export async function GET(request: Request) {
  const denied = authorized(request)
  if (denied) return denied
  try {
    const posts = await getAllBlogPostsAdmin()
    return json({
      posts: posts.map((p) => ({
        slug: p.slug,
        title: p.title,
        status: p.status,
        tags: p.tags,
        category: p.category,
        url: p.status === 'published' ? `/blog/${p.slug}` : null,
        created_at: p.created_at,
      })),
    })
  } catch (error) {
    console.error('Automation list blog posts error:', error)
    return json({ error: 'Failed to list posts' }, 500)
  }
}

// POST: create a draft. Any status sent is ignored; drafts only.
export async function POST(request: Request) {
  const denied = authorized(request)
  if (denied) return denied

  const body = await readBlogJsonRequest(request)
  if (!body.ok) return json({ error: body.error }, body.status)

  const raw = body.value && typeof body.value === 'object' && !Array.isArray(body.value)
    ? { ...(body.value as Record<string, unknown>), status: 'draft', is_featured: false }
    : body.value
  const parsed = parseNewBlogPostInput(raw)
  if (!parsed.ok) return json({ error: parsed.error }, 400)

  try {
    const posts = await getAllBlogPostsAdmin()
    const dayAgo = Date.now() - 24 * 60 * 60 * 1000
    const recent = posts.filter((p) => p.status === 'draft' && Date.parse(p.created_at) > dayAgo).length
    if (recent >= MAX_DRAFTS_PER_DAY) return json({ error: 'Daily draft limit reached' }, 429)

    const post = await createBlogPost({ ...parsed.data, status: 'draft', is_featured: false })
    return json({ post: { id: post.id, slug: post.slug, title: post.title, status: post.status } }, 201)
  } catch (error) {
    console.error('Automation create blog draft error:', error)
    if ((error as { code?: string })?.code === '23505') return json({ error: 'A post with that slug already exists' }, 409)
    return json({ error: 'Failed to create draft' }, 500)
  }
}
