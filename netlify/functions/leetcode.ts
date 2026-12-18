import { serveActivity } from '../lib/leetcode.ts'
export const config = { path: '/api/leetcode' }
export default (request: Request) =>
  request.method === 'GET'
    ? serveActivity(new URL(request.url))
    : new Response(null, { status: 405 })
