// Pusher stub — wire up real Pusher keys in .env.local when ready

// Server-side Pusher (stub)
export const pusherServer = {
  trigger: async (channel: string, event: string, data: any) => {
    // TODO: Replace with real Pusher implementation
    // const Pusher = require('pusher')
    // const pusher = new Pusher({ appId, key, secret, cluster })
    // await pusher.trigger(channel, event, data)
    console.log(`[Pusher stub] ${channel} -> ${event}`, data)
  },
}

// Client-side Pusher (stub)
export const pusherChannels = {
  listing: (id: string) => `listing-${id}`,
  user: (id: string) => `user-${id}`,
}
