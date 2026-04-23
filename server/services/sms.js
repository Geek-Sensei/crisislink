export async function sendSms(phone, message) {
  try {
    console.log(`MSG91 simulated SMS to ${phone}: ${message}`)
    return { ok: true }
  } catch (error) {
    console.error('SMS unavailable:', error.message)
    return { ok: false }
  }
}
