import { z } from 'zod';

// Configure before any schemas are created: Zod's JIT capability probe uses
// Function(), which triggers a violation under our production CSP.
z.config({ jitless: true });

export { z };
