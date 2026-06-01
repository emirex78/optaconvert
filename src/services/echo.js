import Echo from 'laravel-echo'
import Pusher from 'pusher-js'
import api from './api'

window.Pusher = Pusher

// Enable Pusher logging in development to debug connection issues
// Pusher.logToConsole = true

const echo = new Echo({
  broadcaster: 'reverb',
  key: import.meta.env.VITE_REVERB_APP_KEY,
  wsHost: import.meta.env.VITE_REVERB_HOST,
  wsPort: parseInt(import.meta.env.VITE_REVERB_PORT),
  wssPort: parseInt(import.meta.env.VITE_REVERB_PORT),
  forceTLS: import.meta.env.VITE_REVERB_SCHEME === 'https',
  enabledTransports: ['ws', 'wss'],
  disableStats: true,
  authorizer: (channel) => {
    return {
      authorize: (socketId, callback) => {
        const apiUrl = import.meta.env.VITE_API_URL || 'http://optaconvert-api.test/api'
        const rootUrl = apiUrl.replace(/\/api$/, '')
        api
          .post(`${rootUrl}/broadcasting/auth`, {
            socket_id: socketId,
            channel_name: channel.name,
          })
          .then((response) => {
            callback(false, response.data)
          })
          .catch((error) => {
            callback(true, error)
          })
      },
    }
  },
})

export default echo
