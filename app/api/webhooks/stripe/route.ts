import { NextRequest, NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'
import { prisma } from '@/lib/prisma'

export async function POST(request: NextRequest) {
  const body = await request.text()
  const sig = request.headers.get('stripe-signature')

  if (!sig || !process.env.STRIPE_WEBHOOK_SECRET) {
    return NextResponse.json({ error: 'Missing signature' }, { status: 400 })
  }

  let event

  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET)
  } catch (err: any) {
    return NextResponse.json({ error: `Webhook Error: ${err.message}` }, { status: 400 })
  }

  switch (event.type) {
    case 'payment_intent.succeeded': {
      const paymentIntent = event.data.object as any
      const { bidderId, listingId } = paymentIntent.metadata

      if (bidderId && listingId) {
        await prisma.earnestDeposit.updateMany({
          where: {
            bidderId,
            listingId,
            stripePaymentId: paymentIntent.id,
          },
          data: { status: 'PAID' },
        })
      }
      break
    }

    case 'payment_intent.payment_failed': {
      const paymentIntent = event.data.object as any
      const { bidderId, listingId } = paymentIntent.metadata

      if (bidderId && listingId) {
        await prisma.earnestDeposit.updateMany({
          where: {
            bidderId,
            listingId,
            stripePaymentId: paymentIntent.id,
          },
          data: { status: 'PENDING' },
        })
      }
      break
    }
  }

  return NextResponse.json({ received: true })
}
