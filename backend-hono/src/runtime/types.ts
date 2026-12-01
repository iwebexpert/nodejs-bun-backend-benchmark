import type { ServerSettings } from '@nbb/shared';
import type { App } from '../app.js';

export interface RunningServer {
  /** Stops accepting connections; resolves once open connections are closed. */
  close(): Promise<void>;
}

/** Starts listening and calls `onListening` once the socket is bound. */
export type Listen = (app: App, settings: ServerSettings, onListening: () => void) => RunningServer;
