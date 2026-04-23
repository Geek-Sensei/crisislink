import Anthropic from '@anthropic-ai/sdk'

const classifierFallback = {
  type: 'general',
  severity: 'critical',
  guestAction: 'Stay calm and follow hotel staff instructions.',
  summary: 'Emergency alert has been raised',
  translations: {},
}

function client() {
  if (!process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_API_KEY.startsWith('sk-ant-...')) return null
  return new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
}

export async function classifyAlert(description) {
  const prompt = `Classify this hotel emergency report.
Respond ONLY in valid JSON. No extra text. No markdown backticks.
Fields:
- type: one of ["fire","medical","security","general"]
- severity: one of ["critical","high","low"]
- guestAction: one calm instruction sentence for the guest (max 20 words)
- summary: exactly 5 words for hotel dashboard
- translations: object with keys hi, ta, zh, fr - each containing guestAction translated into that language

Report: "${description}"`

  try {
    const anthropic = client()
    if (!anthropic) return localClassify(description)
    const response = await anthropic.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 400,
      messages: [{ role: 'user', content: prompt }],
    })
    const text = response.content?.[0]?.text || ''
    return { ...classifierFallback, ...JSON.parse(text) }
  } catch {
    return localClassify(description)
  }
}

function localClassify(description = '') {
  const text = description.toLowerCase()
  if (text.includes('smoke') || text.includes('fire') || text.includes('burn')) {
    return {
      type: 'fire',
      severity: 'critical',
      guestAction: 'Stay low, cover your mouth, and move toward the nearest stairwell.',
      summary: 'Smoke reported near guest room',
      translations: {},
    }
  }
  if (text.includes('hurt') || text.includes('chest') || text.includes('blood') || text.includes('medical')) {
    return {
      type: 'medical',
      severity: 'critical',
      guestAction: 'Stay seated or lying down and keep your phone nearby.',
      summary: 'Guest needs medical assistance',
      translations: {},
    }
  }
  if (text.includes('threat') || text.includes('suspicious') || text.includes('security')) {
    return {
      type: 'security',
      severity: 'high',
      guestAction: 'Lock your door and stay away from the hallway until staff arrive.',
      summary: 'Security concern reported onsite',
      translations: {},
    }
  }
  return classifierFallback
}

export async function generateIncidentReport(alert, hotel, guest, responder) {
  const prompt = `Generate a professional hotel incident report from this event log.
Sections: Executive Summary, Timeline of Events, Responder Actions, Guest Safety Status, Recommendations.
Use formal language. Be factual. Be concise.

Hotel: ${hotel.name}
Alert Type: ${alert.type} | Severity: ${alert.severity}
Floor: ${alert.floor} | Room: ${alert.room}
Guest: ${guest.name}
Responder: ${responder?.name || 'Not assigned'}
Timeline:
${alert.events.map((e) => `${e.time}: ${e.actor} - ${e.action}`).join('\n')}`

  try {
    const anthropic = client()
    if (!anthropic) return fallbackReport(alert, hotel, guest, responder)
    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 900,
      messages: [{ role: 'user', content: prompt }],
    })
    return response.content?.[0]?.text || fallbackReport(alert, hotel, guest, responder)
  } catch {
    return fallbackReport(alert, hotel, guest, responder)
  }
}

function fallbackReport(alert, hotel, guest, responder) {
  return `Executive Summary
${hotel.name} managed a ${alert.severity} ${alert.type} alert for Floor ${alert.floor}, Room ${alert.room}. The guest was ${guest.name}. The incident status is ${alert.status}.

Timeline of Events
${alert.events.map((e) => `- ${new Date(e.time).toLocaleString()}: ${e.actor} - ${e.action}`).join('\n')}

Responder Actions
${responder?.name || 'Assigned responder'} coordinated with the hotel team and updated response status through CrisisLink.

Guest Safety Status
Safety confirmed: ${alert.safetyConfirmed ? 'Yes' : 'No'}.

Recommendations
Review floor communication, verify evacuation route visibility, and refresh staff response drills.`
}
