/**
 * Calibration target for measuring the load generator's own ceiling: the cheapest possible
 * HTTP server (Bun.serve, static JSON). If the generator saturates this, it is not the bottleneck
 * for any real framework running a heavier workload.
 *
 *   bun bench/tools/calibration-server.ts            (PORT env, default 3000)
 */
declare const Bun: {
  serve(options: { port: number; hostname: string; routes: Record<string, Response> }): unknown;
};

const port = Number(process.env['PORT'] ?? 3000);
Bun.serve({
  port,
  hostname: process.env['HOST'] ?? '0.0.0.0',
  routes: { '/health': Response.json({ status: 'ok' }) },
});
process.stdout.write(`${JSON.stringify({ event: 'ready', framework: 'calibration', port })}\n`);
