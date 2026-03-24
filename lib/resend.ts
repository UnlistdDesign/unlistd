// Resend email stub — add API key to .env.local when ready
import { Resend } from 'resend'

export const resend = new Resend(process.env.RESEND_API_KEY ?? 'placeholder')

export async function sendWelcomeEmail(email: string, name: string) {
  // TODO: Create proper email templates
  console.log(`[Email stub] Welcome email to ${email} (${name})`)
}

export async function sendBidConfirmation(email: string, listingAddress: string, amount: number) {
  console.log(`[Email stub] Bid confirmation to ${email} for ${listingAddress}: $${amount}`)
}

export async function sendOutbidNotification(email: string, listingAddress: string, newBid: number) {
  console.log(`[Email stub] Outbid notification to ${email} for ${listingAddress}: new bid $${newBid}`)
}

export async function sendAuctionWonEmail(email: string, listingAddress: string, finalBid: number) {
  console.log(`[Email stub] Auction won email to ${email} for ${listingAddress}: $${finalBid}`)
}
