import { prisma } from './prisma'

/**
 * Log activity and dispatch in-app + email notifications
 * to all watchers, the seller, and previous bidders on a listing.
 */
export async function notifyListingActivity(
  listingId: string,
  activityType: string,
  actorId: string,      // userId of the person taking the action
  actorName: string,
  title: string,
  description: string,
  linkPath: string,
  linkLabel: string,
  metadata?: string,
): Promise<{ activityId: string; notificationCount: number; emailCount: number }> {
  // 1. Create activity log entry
  const activity = await prisma.activity.create({
    data: {
      listingId,
      activityType,
      actorName,
      title,
      description,
      linkPath,
      linkLabel,
      metadata: metadata ?? null,
    },
  })

  // 2. Get listing context
  const listing = await prisma.listing.findUnique({ where: { id: listingId } })
  if (!listing) {
    return { activityId: activity.id, notificationCount: 0, emailCount: 0 }
  }

  // 3. Gather recipients (deduped, excluding the actor)
  type Recipient = {
    userId: string
    name: string
    email: string | null
    emailNotifications: boolean
  }
  const recipientMap = new Map<string, Recipient>()

  // Watchers
  const watcherList = await prisma.watcher.findMany({
    where: { listingId },
    include: { user: true },
  })
  for (const w of watcherList) {
    if (w.userId !== actorId) {
      recipientMap.set(w.userId, {
        userId: w.userId,
        name: w.user.name ?? w.user.email,
        email: w.user.email,
        emailNotifications: w.emailNotifications,
      })
    }
  }

  // Seller
  const seller = await prisma.user.findUnique({ where: { id: listing.sellerId } })
  if (seller && seller.id !== actorId && !recipientMap.has(seller.id)) {
    recipientMap.set(seller.id, {
      userId: seller.id,
      name: seller.name ?? seller.email,
      email: seller.email,
      emailNotifications: true,
    })
  }

  // Bidders
  const bids = await prisma.bid.findMany({
    where: { listingId },
    include: { bidder: true },
    distinct: ['bidderId'],
  })
  for (const bid of bids) {
    if (bid.bidderId !== actorId && !recipientMap.has(bid.bidderId)) {
      recipientMap.set(bid.bidderId, {
        userId: bid.bidderId,
        name: bid.bidder.name ?? bid.bidder.email,
        email: bid.bidder.email,
        emailNotifications: true,
      })
    }
  }

  let notificationCount = 0
  let emailCount = 0

  // 4. Create notifications and email logs
  for (const [, recipient] of Array.from(recipientMap)) {
    await prisma.notification.create({
      data: {
        userId: recipient.userId,
        type: activityType,
        message: `${title} — ${description}`,
      },
    })
    notificationCount++

    if (recipient.emailNotifications && recipient.email) {
      const subject = `[Unlistd] ${title} — ${listing.address}, ${listing.city}`
      const body = buildEmailHtml({
        title,
        description,
        listingAddress: `${listing.address}, ${listing.city}, ${listing.state} ${listing.zip}`,
        linkPath,
        linkLabel,
        recipientName: recipient.name ?? 'there',
      })

      await prisma.emailLog.create({
        data: {
          recipientEmail: recipient.email,
          recipientName: recipient.name ?? recipient.email,
          subject,
          body,
          listingId,
          activityId: activity.id,
          status: 'sent',
        },
      })
      emailCount++

      // TODO: swap the line below with a real email provider (Resend, SendGrid, etc.)
      // await sendEmail({ to: recipient.email, subject, html: body })
    }
  }

  return { activityId: activity.id, notificationCount, emailCount }
}

// ─── Email template ───────────────────────────────────────────────────────────

function buildEmailHtml(opts: {
  title: string
  description: string
  listingAddress: string
  linkPath: string
  linkLabel: string
  recipientName: string
}): string {
  const { title, description, listingAddress, linkPath, linkLabel, recipientName } = opts
  return `<!DOCTYPE html>
<html>
<head><meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" /></head>
<body style="font-family:'Familjen Grotesk',Arial,sans-serif;background:#0A0A0A;margin:0;padding:32px 16px">
  <div style="max-width:560px;margin:0 auto">

    <!-- Header -->
    <div style="background:#111111;border:1px solid #222;border-radius:12px 12px 0 0;padding:20px 28px;display:flex;align-items:center;gap:12px">
      <div style="background:#00C882;width:8px;height:8px;border-radius:50%;flex-shrink:0"></div>
      <span style="color:#F5F5F0;font-size:18px;font-weight:700;letter-spacing:-0.3px">Unlistd</span>
    </div>

    <!-- Body -->
    <div style="background:#111111;border:1px solid #222;border-top:0;padding:28px;border-radius:0 0 12px 12px">
      <p style="color:#999;font-size:14px;margin:0 0 20px">Hi ${recipientName},</p>
      <h2 style="color:#F5F5F0;font-size:20px;font-weight:700;margin:0 0 8px;letter-spacing:-0.3px">${title}</h2>
      <p style="color:#999;font-size:14px;margin:0 0 20px;line-height:1.6">${description}</p>

      <div style="background:#1a1a1a;border:1px solid #2a2a2a;border-radius:8px;padding:16px;margin-bottom:24px">
        <p style="color:#666;font-size:11px;text-transform:uppercase;letter-spacing:0.8px;margin:0 0 4px">Property</p>
        <p style="color:#F5F5F0;font-size:14px;font-weight:600;margin:0">${listingAddress}</p>
      </div>

      <a href="https://unlistd.com${linkPath}"
         style="display:inline-block;background:#00C882;color:#0A0A0A;font-weight:700;font-size:14px;padding:12px 24px;border-radius:8px;text-decoration:none">
        ${linkLabel}
      </a>
    </div>

    <!-- Footer -->
    <p style="color:#444;font-size:12px;text-align:center;margin-top:24px;line-height:1.6">
      You received this because you are watching or participating in this listing on Unlistd.<br />
      <a href="https://unlistd.com/dashboard" style="color:#00C882;text-decoration:none">Manage notifications</a>
    </p>
  </div>
</body>
</html>`
}
