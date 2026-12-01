import { buildJsonResume } from '@/lib/resume-json'

export function GET() {
  return new Response(JSON.stringify(buildJsonResume(), null, 2), {
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Access-Control-Allow-Origin': '*' },
  })
}
