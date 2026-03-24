import { PrismaClient, Role, ListingStatus, PropertyType, CommentType, DepositStatus, VerificationStatus } from '@prisma/client'
import { createHash } from 'crypto'

const prisma = new PrismaClient()

function hashPassword(password: string): string {
  return createHash('sha256').update(password).digest('hex')
}

async function main() {
  console.log('🌱 Seeding database...')

  // Create admin users
  const admin1 = await prisma.user.upsert({
    where: { email: 'admin@unlistd.com' },
    update: {},
    create: {
      email: 'admin@unlistd.com',
      name: 'Alex Admin',
      password: hashPassword('admin123'),
      role: Role.ADMIN,
      verified: true,
    },
  })

  const admin2 = await prisma.user.upsert({
    where: { email: 'ops@unlistd.com' },
    update: {},
    create: {
      email: 'ops@unlistd.com',
      name: 'Sam Operations',
      password: hashPassword('admin123'),
      role: Role.ADMIN,
      verified: true,
    },
  })

  // Create seller users
  const seller1 = await prisma.user.upsert({
    where: { email: 'seller1@example.com' },
    update: {},
    create: {
      email: 'seller1@example.com',
      name: 'Marcus Thompson',
      password: hashPassword('password123'),
      role: Role.SELLER,
      verified: true,
    },
  })

  const seller2 = await prisma.user.upsert({
    where: { email: 'seller2@example.com' },
    update: {},
    create: {
      email: 'seller2@example.com',
      name: 'Jennifer Walsh',
      password: hashPassword('password123'),
      role: Role.SELLER,
      verified: true,
    },
  })

  // Create verified bidders
  const bidder1 = await prisma.user.upsert({
    where: { email: 'bidder1@example.com' },
    update: {},
    create: {
      email: 'bidder1@example.com',
      name: 'Robert Chen',
      password: hashPassword('password123'),
      role: Role.BIDDER,
      verified: true,
    },
  })

  const bidder2 = await prisma.user.upsert({
    where: { email: 'bidder2@example.com' },
    update: {},
    create: {
      email: 'bidder2@example.com',
      name: 'Sarah Martinez',
      password: hashPassword('password123'),
      role: Role.BIDDER,
      verified: true,
    },
  })

  const bidder3 = await prisma.user.upsert({
    where: { email: 'bidder3@example.com' },
    update: {},
    create: {
      email: 'bidder3@example.com',
      name: 'David Kim',
      password: hashPassword('password123'),
      role: Role.BIDDER,
      verified: true,
    },
  })

  // Create bidder verifications
  for (const bidder of [bidder1, bidder2, bidder3]) {
    await prisma.bidderVerification.upsert({
      where: { userId: bidder.id },
      update: {},
      create: {
        userId: bidder.id,
        status: VerificationStatus.APPROVED,
        mortgagePreApprovalUrl: 'https://example.com/pre-approval.pdf',
        reviewedAt: new Date(),
      },
    })
  }

  // Define 5 Austin TX listings
  const listingsData = [
    {
      address: '2847 Barton Hills Drive',
      city: 'Austin',
      state: 'TX',
      zip: '78704',
      lat: 30.2428,
      lng: -97.7784,
      type: PropertyType.SINGLE_FAMILY,
      beds: 4,
      baths: 3,
      sqft: 2850,
      yearBuilt: 2008,
      description: 'Stunning South Austin gem in the sought-after Barton Hills neighborhood. This meticulously maintained 4/3 features an open floor plan, chef\'s kitchen with quartz countertops, and a gorgeous backyard oasis with pool and outdoor kitchen. Walking distance to Barton Springs Pool and the Greenbelt. No HOA. Recent updates include new roof (2022), HVAC (2021), and full kitchen renovation.',
      reservePrice: 875000,
      currentBid: 892000,
      status: ListingStatus.ACTIVE,
      auctionEnd: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
      photos: [
        { url: 'https://picsum.photos/seed/house1a/1200/800', isPrimary: true, caption: 'Front exterior' },
        { url: 'https://picsum.photos/seed/house1b/1200/800', caption: 'Living room' },
        { url: 'https://picsum.photos/seed/house1c/1200/800', caption: 'Kitchen' },
        { url: 'https://picsum.photos/seed/house1d/1200/800', caption: 'Master bedroom' },
        { url: 'https://picsum.photos/seed/house1e/1200/800', caption: 'Backyard pool' },
        { url: 'https://picsum.photos/seed/house1f/1200/800', caption: 'Dining area' },
      ],
      bids: [
        { amount: 820000, bidder: bidder1, daysAgo: 6 },
        { amount: 835000, bidder: bidder2, daysAgo: 5 },
        { amount: 848000, bidder: bidder3, daysAgo: 5 },
        { amount: 855000, bidder: bidder1, daysAgo: 4 },
        { amount: 862000, bidder: bidder2, daysAgo: 4 },
        { amount: 870000, bidder: bidder3, daysAgo: 3 },
        { amount: 878000, bidder: bidder1, daysAgo: 2 },
        { amount: 882000, bidder: bidder2, daysAgo: 2 },
        { amount: 888000, bidder: bidder3, daysAgo: 1 },
        { amount: 892000, bidder: bidder1, daysAgo: 0 },
      ],
    },
    {
      address: '1204 Clarkson Street',
      city: 'Austin',
      state: 'TX',
      zip: '78702',
      lat: 30.2567,
      lng: -97.7234,
      type: PropertyType.SINGLE_FAMILY,
      beds: 3,
      baths: 2,
      sqft: 1850,
      yearBuilt: 1965,
      description: 'Charming East Austin bungalow on a prime corner lot. Fully renovated with original character preserved — exposed brick, refinished hardwoods, and period-appropriate details. The updated kitchen opens to a large screened porch perfect for Austin evenings. Massive backyard with potential for ADU (zoning confirmed). Steps from the best restaurants and bars on 6th and 7th streets.',
      reservePrice: 645000,
      currentBid: 658000,
      status: ListingStatus.ACTIVE,
      auctionEnd: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000 + 14 * 60 * 60 * 1000),
      photos: [
        { url: 'https://picsum.photos/seed/house2a/1200/800', isPrimary: true, caption: 'Front exterior' },
        { url: 'https://picsum.photos/seed/house2b/1200/800', caption: 'Living room with original brick' },
        { url: 'https://picsum.photos/seed/house2c/1200/800', caption: 'Renovated kitchen' },
        { url: 'https://picsum.photos/seed/house2d/1200/800', caption: 'Screened porch' },
        { url: 'https://picsum.photos/seed/house2e/1200/800', caption: 'Spacious backyard' },
      ],
      bids: [
        { amount: 610000, bidder: bidder2, daysAgo: 7 },
        { amount: 622000, bidder: bidder3, daysAgo: 6 },
        { amount: 630000, bidder: bidder1, daysAgo: 6 },
        { amount: 638000, bidder: bidder2, daysAgo: 5 },
        { amount: 644000, bidder: bidder3, daysAgo: 4 },
        { amount: 649000, bidder: bidder1, daysAgo: 3 },
        { amount: 653000, bidder: bidder2, daysAgo: 2 },
        { amount: 658000, bidder: bidder3, daysAgo: 1 },
      ],
    },
    {
      address: '5523 Mesa Drive',
      city: 'Austin',
      state: 'TX',
      zip: '78731',
      lat: 30.3567,
      lng: -97.7634,
      type: PropertyType.SINGLE_FAMILY,
      beds: 5,
      baths: 4,
      sqft: 4200,
      yearBuilt: 2015,
      description: 'Exceptional Northwest Hills estate with panoramic canyon views. This contemporary masterpiece features soaring ceilings, floor-to-ceiling windows capturing Hill Country vistas, and a gourmet kitchen with Wolf/Sub-Zero appliances. The primary suite is a true retreat with spa bath and private balcony. Entertain effortlessly with the resort-style pool, outdoor kitchen, and covered living areas.',
      reservePrice: 1450000,
      currentBid: 1487000,
      status: ListingStatus.ACTIVE,
      auctionEnd: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000),
      photos: [
        { url: 'https://picsum.photos/seed/house3a/1200/800', isPrimary: true, caption: 'Aerial view' },
        { url: 'https://picsum.photos/seed/house3b/1200/800', caption: 'Grand entry' },
        { url: 'https://picsum.photos/seed/house3c/1200/800', caption: 'Living room with canyon views' },
        { url: 'https://picsum.photos/seed/house3d/1200/800', caption: 'Gourmet kitchen' },
        { url: 'https://picsum.photos/seed/house3e/1200/800', caption: 'Primary suite' },
        { url: 'https://picsum.photos/seed/house3f/1200/800', caption: 'Resort pool' },
        { url: 'https://picsum.photos/seed/house3g/1200/800', caption: 'Hill Country views' },
      ],
      bids: [
        { amount: 1400000, bidder: bidder1, daysAgo: 8 },
        { amount: 1415000, bidder: bidder3, daysAgo: 7 },
        { amount: 1428000, bidder: bidder2, daysAgo: 6 },
        { amount: 1435000, bidder: bidder1, daysAgo: 5 },
        { amount: 1442000, bidder: bidder3, daysAgo: 4 },
        { amount: 1450000, bidder: bidder2, daysAgo: 3 },
        { amount: 1460000, bidder: bidder1, daysAgo: 2 },
        { amount: 1472000, bidder: bidder3, daysAgo: 1 },
        { amount: 1480000, bidder: bidder2, daysAgo: 1 },
        { amount: 1487000, bidder: bidder1, daysAgo: 0 },
      ],
    },
    {
      address: '3301 Duval Street, Unit 4B',
      city: 'Austin',
      state: 'TX',
      zip: '78705',
      lat: 30.2915,
      lng: -97.7383,
      type: PropertyType.CONDO,
      beds: 2,
      baths: 2,
      sqft: 1120,
      yearBuilt: 2019,
      description: 'Modern condo in the heart of Hyde Park with walkability that\'s hard to beat. This 2/2 features an open plan with high-end finishes throughout — quartz counters, stainless appliances, in-unit laundry, and a private balcony overlooking tree-lined Duval. HOA covers water, trash, exterior maintenance, and building insurance. Assigned parking + storage unit included.',
      reservePrice: 385000,
      currentBid: 397000,
      status: ListingStatus.ACTIVE,
      auctionEnd: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000 + 6 * 60 * 60 * 1000),
      photos: [
        { url: 'https://picsum.photos/seed/house4a/1200/800', isPrimary: true, caption: 'Building exterior' },
        { url: 'https://picsum.photos/seed/house4b/1200/800', caption: 'Open plan living' },
        { url: 'https://picsum.photos/seed/house4c/1200/800', caption: 'Kitchen' },
        { url: 'https://picsum.photos/seed/house4d/1200/800', caption: 'Primary bedroom' },
        { url: 'https://picsum.photos/seed/house4e/1200/800', caption: 'Balcony view' },
      ],
      bids: [
        { amount: 370000, bidder: bidder3, daysAgo: 6 },
        { amount: 375000, bidder: bidder1, daysAgo: 5 },
        { amount: 380000, bidder: bidder2, daysAgo: 5 },
        { amount: 385000, bidder: bidder3, daysAgo: 4 },
        { amount: 389000, bidder: bidder1, daysAgo: 3 },
        { amount: 392000, bidder: bidder2, daysAgo: 2 },
        { amount: 395000, bidder: bidder3, daysAgo: 1 },
        { amount: 397000, bidder: bidder1, daysAgo: 0 },
      ],
    },
    {
      address: '9847 Scenic Loop Road',
      city: 'Austin',
      state: 'TX',
      zip: '78730',
      lat: 30.4234,
      lng: -97.8156,
      type: PropertyType.SINGLE_FAMILY,
      beds: 4,
      baths: 3.5,
      sqft: 3400,
      yearBuilt: 2001,
      description: 'Rare Hill Country estate on 2.3 private acres just 20 minutes from downtown. This stone and cedar home features a dramatic great room with exposed beams, a chef\'s kitchen, and multiple outdoor living areas that take full advantage of the wooded setting. The 4-car garage is perfect for car enthusiasts. A natural swimming tank and seasonal creek add to the magic. Wildlife exemption in place.',
      reservePrice: 1150000,
      currentBid: 1162000,
      status: ListingStatus.ACTIVE,
      auctionEnd: new Date(Date.now() + 11 * 24 * 60 * 60 * 1000),
      photos: [
        { url: 'https://picsum.photos/seed/house5a/1200/800', isPrimary: true, caption: 'Stone exterior' },
        { url: 'https://picsum.photos/seed/house5b/1200/800', caption: 'Great room with beams' },
        { url: 'https://picsum.photos/seed/house5c/1200/800', caption: 'Chef\'s kitchen' },
        { url: 'https://picsum.photos/seed/house5d/1200/800', caption: 'Outdoor living' },
        { url: 'https://picsum.photos/seed/house5e/1200/800', caption: 'Natural swimming tank' },
        { url: 'https://picsum.photos/seed/house5f/1200/800', caption: 'Wooded acreage' },
      ],
      bids: [
        { amount: 1100000, bidder: bidder2, daysAgo: 10 },
        { amount: 1115000, bidder: bidder1, daysAgo: 9 },
        { amount: 1122000, bidder: bidder3, daysAgo: 8 },
        { amount: 1128000, bidder: bidder2, daysAgo: 7 },
        { amount: 1133000, bidder: bidder1, daysAgo: 5 },
        { amount: 1140000, bidder: bidder3, daysAgo: 4 },
        { amount: 1147000, bidder: bidder2, daysAgo: 3 },
        { amount: 1152000, bidder: bidder1, daysAgo: 2 },
        { amount: 1157000, bidder: bidder3, daysAgo: 1 },
        { amount: 1162000, bidder: bidder2, daysAgo: 0 },
      ],
    },
  ]

  const sellers = [seller1, seller2, seller1, seller2, seller1]
  const biddersList = [bidder1, bidder2, bidder3]

  const createdListings = []

  for (let i = 0; i < listingsData.length; i++) {
    const data = listingsData[i]
    const seller = sellers[i]

    const listing = await prisma.listing.create({
      data: {
        address: data.address,
        city: data.city,
        state: data.state,
        zip: data.zip,
        lat: data.lat,
        lng: data.lng,
        type: data.type,
        beds: data.beds,
        baths: data.baths,
        sqft: data.sqft,
        yearBuilt: data.yearBuilt,
        description: data.description,
        reservePrice: data.reservePrice,
        currentBid: data.currentBid,
        status: data.status,
        auctionStart: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
        auctionEnd: data.auctionEnd,
        sellerId: seller.id,
      },
    })

    // Add photos
    for (const photo of data.photos) {
      await prisma.photo.create({
        data: {
          url: photo.url,
          listingId: listing.id,
          uploadedById: seller.id,
          caption: photo.caption,
          isPrimary: photo.isPrimary || false,
        },
      })
    }

    // Add bids
    let lastBidId: string | null = null
    for (const bid of data.bids) {
      const timestamp = new Date(Date.now() - bid.daysAgo * 24 * 60 * 60 * 1000)
      const createdBid = await prisma.bid.create({
        data: {
          amount: bid.amount,
          bidderId: bid.bidder.id,
          listingId: listing.id,
          timestamp,
          isWinning: false,
        },
      })
      lastBidId = createdBid.id
    }

    // Mark last bid as winning
    if (lastBidId) {
      await prisma.bid.update({
        where: { id: lastBidId },
        data: { isWinning: true },
      })
    }

    // Add documents
    await prisma.document.create({
      data: {
        url: 'https://example.com/inspection-report.pdf',
        listingId: listing.id,
        type: 'INSPECTION',
      },
    })
    await prisma.document.create({
      data: {
        url: 'https://example.com/disclosure.pdf',
        listingId: listing.id,
        type: 'DISCLOSURE',
      },
    })

    // Add community comments
    const commentsData = [
      { text: 'What\'s the HOA situation? Any monthly fees?', type: CommentType.QUESTION, bidder: bidder1 },
      { text: 'No HOA on this one — that\'s one of the great things about this property!', type: CommentType.ANSWER, bidder: bidder2 },
      { text: 'I walked by yesterday — the neighborhood is incredibly quiet for being so close to everything.', type: CommentType.COMMUNITY, bidder: bidder3 },
      { text: 'Are there any known issues with the foundation or roof?', type: CommentType.QUESTION, bidder: bidder2 },
      { text: 'Inspection report is available in the Documents section. Roof was replaced in 2022, foundation has a clean bill of health.', type: CommentType.ANSWER, bidder: bidder1 },
      { text: 'I\'m a neighbor two houses down. This block is amazing — great neighbors, very safe. Highly recommend!', type: CommentType.COMMUNITY, bidder: bidder3 },
      { text: 'What are the schools like in this area?', type: CommentType.QUESTION, bidder: bidder1 },
      { text: 'Zoned for some of the best schools in Austin — check the neighborhood data below.', type: CommentType.ANSWER, bidder: bidder2 },
      { text: 'The commute to downtown is only about 15 minutes — I drive it every day from nearby.', type: CommentType.COMMUNITY, bidder: bidder3 },
      { text: 'Is the seller flexible on the closing timeline?', type: CommentType.QUESTION, bidder: bidder2 },
      { text: 'The standard auction terms apply — 14 days from auction close.', type: CommentType.ANSWER, bidder: bidder1 },
      { text: 'Attended the open house last weekend. The space is even more impressive in person.', type: CommentType.COMMUNITY, bidder: bidder3 },
    ]

    for (const comment of commentsData) {
      await prisma.comment.create({
        data: {
          text: comment.text,
          authorId: comment.bidder.id,
          listingId: listing.id,
          type: comment.type,
          createdAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000),
        },
      })
    }

    createdListings.push(listing)
  }

  console.log(`✅ Created ${createdListings.length} listings`)
  console.log(`✅ Created 2 admin users`)
  console.log(`✅ Created 3 verified bidders`)
  console.log(`✅ Created bids, comments, and documents`)
  console.log('🎉 Seed complete!')
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
