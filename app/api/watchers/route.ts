import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const schema = z.object({ listingId: z.string() })

/** GET /api/watchers?listingId=xxx  — check if current user watches a listing */
export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ watching: false })

  const userId = (session.user as any).id
  const listingId = request.nextUrl.searchParams.get('listingId')
  if (!listingId) return NextResponse.json({ error: 'listingId required' }, { status: 400 })

  const watcher = await prisma.watcher.findUnique({
    where: { userId_listingId: { userId, listingId } },
  })
  return NextResponse.json({ watching: !!watcher })
}

/** POST /api/watchers — watch a listing */
export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const userId = (session.user as any).id
  const body = await request.json()
  const parsed = schema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues }, { status: 400 })

  const watcher = await prisma.watcher.upsert({
    where: { userId_listingId: { userId, listingId: parsed.data.listingId } },
    update: {},
    create: { userId, listingId: parsed.data.listingId },
  })
  return NextResponse.json(watcher, { status: 201 })
}

/** DELETE /api/watchers — unwatch a listing */
export async function DELETE(request: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const userId = (session.user as any).id
  const body = await request.json()
  const parsed = schema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues }, { status: 400 })

  await prisma.watcher.deleteMany({
    where: { userId, listingId: parsed.data.listingId },
  })
  return NextResponse.json({ ok: true })
}
