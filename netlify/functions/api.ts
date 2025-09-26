import serverless from 'serverless-http';
import type { Handler } from '@netlify/functions';
import { createServer } from '../../server';

const app = createServer();

export const handler: Handler = serverless(app as any) as any;
