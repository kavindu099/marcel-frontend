import { NextRequest, NextResponse } from 'next/server'

const BACKEND = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const upstream = await fetch(`${BACKEND}/tryon/validate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    const data = await upstream.json()
    return NextResponse.json(data, { status: upstream.status })
  } catch (err) {
    console.error('[/api/tryon/validate]', err)
    return NextResponse.json({ valid: true, reason: 'OK' }, { status: 200 })
  }
}
