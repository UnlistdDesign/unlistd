import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const createListingSchema = z.object({
  address: z.string().min(1),
  city: z.string().min(1),
  state: z.string().min(2).max(2),
  zip: z.string().min(5),
  lat: z.number().optional(),
  lng: z.number().optional(),
  type: z.enum(['SINGLE_FAMILY', 'CONDO', 'TOWNHOUSE', 'MULTI_FAMILY', 'LAND']),
  beds: z.number().int().min(0),
  baths: z.number().min(0),
  sqft: z.number().int().min(1),
  yearBuilt: z.number().int().optional(),
  description: z.string().min(1),
  reservePrice: z.number().min(1),
  auctionStart: z.string().optional(),
})

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)

  const status = searchParams.get('status')
  const city = searchParams.get('city')
  const minPrice = searchParams.get('minPrice')
  const maxPrice = searchParams.get('maxPrice')
  const beds = searchParams.get('beds')
  const type = searchParams.get('type')
  const sort = searchParams.get('sort') || 'ending_soonest'
  const page = parseInt(searchParams.get('page') || '1')
  const limit = parseInt(searchParams.get('limit') || '12')

  const where: any = {}

  if (status) where.status = status
  else where.status = 'ACTIVE'

  if (city) where.city = { contains: city, mode: 'insensitive' }
  if (beds) where.beds = { gte: parseInt(beds) }
  if (type) where.type = type
  if (minPrice || maxPrice) {
    where.currentBid = {}
    if (minPrice) where.currentBid.gte = parseFloat(minPrice)
    if (maxPrice) where.currentBid.lte = parseFloat(maxPrice)
  }

  let orderBy: any = { auctionEnd: 'asc' }
  if (sort === 'price_low') orderBy = { currentBid: 'asc' }
  if (sort === 'price_high') orderBy = { currentBid: 'desc' }
  if (sort === 'newest') orderBy = { createdAt: 'desc' }

  const [listings, total] = await Promise.all([
    prisma.listing.findMany({
      where,
      include: {
        photos: { where: { isPrimary: true }, take: 1 },
        bids: { select: { id: true } },
        _count: { select: { bids: true } },
      },
      orderBy,
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.listing.count({ where }),
  ])

  return NextResponse.json({
    listings,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  })
}

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json()
  const result = createListingSchema.safeParse(body)

  if (!result.success) {
    return NextResponse.json({ error: result.error.issues }, { status: 400 })
  }

  const data = result.data
  const userId = (session.user as any).id

  const listing = await prisma.listing.create({
    data: {
      ...data,
      sellerId: userId,
      status: 'PENDING',
    },
  })

  return NextResponse.json(listing, { status: 201 })
}
