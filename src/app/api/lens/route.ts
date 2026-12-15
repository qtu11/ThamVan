import { assistant } from '@/lib/hive';
export const POST = (req: Request) => assistant(req, 'lens');
