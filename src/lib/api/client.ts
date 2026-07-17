import { ApiClient } from './types';
import { MockApi } from './mock';

export type { ApiClient } from './types';

// Single entry point for all data. Replace MockApi with an HttpAdapter
// (see docs/api-contract.md) to connect a real backend — no UI changes.
export const api: ApiClient = new MockApi();
