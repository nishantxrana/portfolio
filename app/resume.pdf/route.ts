import { createElement } from 'react'
import { renderToBuffer } from '@react-pdf/renderer'
import { ResumeDocument } from '@/lib/resume-pdf'

export async function GET() {
  const pdf = await renderToBuffer(createElement(ResumeDocument) as Parameters<typeof renderToBuffer>[0])
  return new Response(new Uint8Array(pdf), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'inline; filename="Nishant-Rana-Resume.pdf"',
    },
  })
}
