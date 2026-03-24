import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const createCommentSchema = z.object({
  listingId: z.string(),
  text: z.string().min(1).max(2000),
  type: z.enum(['QUESTION', 'ANSWER', 'COMMUNITY']),
  parentId: z.string().optional(),
})

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const userId = (session.user as any).id
  const body = await request.json()
  const result = createCommentSchema.safeParse(body)

  if (!result.success) {
    return NextResponse.json({ error: result.error.issues }, { status: 400 })
  }

  const comment = await prisma.comment.create({
    data: {
      ...result.data,
      authorId: userId,
    },
    include: {
      author: { select: { id: true, name: true, role: true } },
    },
  })

  return NextResponse.json(comment, { status: 201 })
}
