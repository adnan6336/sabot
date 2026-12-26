declare module 'cloudflare:workers' { export class DurableObject<E = unknown> { ctx: any; env: E; constructor(ctx: any, env: E); fetch?(r: Request): Promise<Response>; } }
