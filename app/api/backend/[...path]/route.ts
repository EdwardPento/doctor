import { NextRequest } from 'next/server'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

const localApiUrl = (process.env.DOCTOR_AI_LOCAL_API_URL ?? 'http://127.0.0.1:8765').replace(/\/+$/, '')
const allowedEndpoints = new Set(['health', 'models', 'chat', 'chat/stream'])

type RouteContext = { params: Promise<{ path: string[] }> }

async function forward(request: NextRequest, context: RouteContext) {
  const { path } = await context.params
  const endpoint = path.join('/')
  if (!allowedEndpoints.has(endpoint)) {
    return Response.json({ detail: 'Endpoint not available.' }, { status: 404 })
  }

  try {
    const body = request.method === 'POST' ? await request.text() : undefined
    const upstream = await fetch(`${localApiUrl}/api/${endpoint}`, {
      method: request.method,
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body,
      cache: 'no-store',
      signal: request.signal,
    })
    const headers = new Headers()
    for (const name of ['content-type', 'cache-control', 'x-accel-buffering']) {
      const value = upstream.headers.get(name)
      if (value) headers.set(name, value)
    }
    return new Response(upstream.body, { status: upstream.status, headers })
  } catch {
    return Response.json(
      { detail: 'The local AI backend is unavailable. Start the DOCTOR AI desktop service and retry.' },
      { status: 503 },
    )
  }
}

export async function GET(request: NextRequest, context: RouteContext) {
  return forward(request, context)
}

export async function POST(request: NextRequest, context: RouteContext) {
  return forward(request, context)
}
