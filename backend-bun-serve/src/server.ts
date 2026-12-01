// Bun.serve exists only on Bun. Fail fast with an explanation instead of a ReferenceError in the bootstrap;
// the Bun-only module is imported lazily so that nothing else is evaluated on other runtimes.
if (process.versions.bun === undefined) {
  console.error(
    `backend-bun-serve requires the Bun runtime (it is built on Bun.serve); detected Node.js ${process.versions.node}. ` +
      'Start it with: bun dist/server.js',
  );
  process.exit(1);
}

await import('./main.js');
