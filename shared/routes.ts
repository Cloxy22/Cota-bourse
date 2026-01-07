import { z } from 'zod';

export const errorSchemas = {
  notFound: z.object({ message: z.string() }),
  validation: z.object({ message: z.string(), field: z.string().optional() }),
};

export const api = {
  stocks: {
    search: {
      method: 'GET' as const,
      path: '/api/stocks/search/:query',
      responses: {
        200: z.array(z.object({
          symbol: z.string(),
          name: z.string(),
          price: z.number(),
          change: z.number(),
          changePercent: z.number(),
        })),
      },
    },
    quote: {
      method: 'GET' as const,
      path: '/api/stocks/quote/:symbol',
      responses: {
        200: z.object({
          symbol: z.string(),
          name: z.string(),
          price: z.number(),
          change: z.number(),
          changePercent: z.number(),
          history: z.array(z.object({ date: z.string(), price: z.number() })),
        }),
        404: errorSchemas.notFound,
      },
    },
    popular: {
      method: 'GET' as const,
      path: '/api/stocks/popular',
      responses: {
        200: z.array(z.object({
          symbol: z.string(),
          price: z.number(),
          change: z.number(),
        })),
      },
    },
  },
  auth: {
    me: {
      method: 'GET' as const,
      path: '/api/me',
      responses: {
        200: z.object({ id: z.number(), username: z.string(), email: z.string() }).nullable(),
      },
    },
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      url = url.replace(`:${key}`, String(value));
    });
  }
  return url;
}
