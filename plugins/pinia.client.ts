/**
 * Pinia client-side plugin for additional store initialization
 * This plugin runs only on the client side to set up any client-specific store behavior
 */

export default defineNuxtPlugin(() => {
  // Any client-side store initialization can be done here
  // For now, we'll just ensure the store is available
  const { $pinia } = useNuxtApp()

  if (process.client) {
    // Client-side specific initialization
    console.log('Pinia store initialized on client')
  }
})
