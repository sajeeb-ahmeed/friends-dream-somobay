import { z } from 'zod';
import { 
  insertMemberSchema, members, 
  insertShareSchema, shares,
  insertSavingsSchema, savings,
  insertLoanSchema, loans,
  insertTransactionSchema, transactions,
  insertNoticeSchema, notices,
  insertUserSchema, users
} from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  members: {
    list: {
      method: 'GET' as const,
      path: '/api/members',
      responses: {
        200: z.array(z.custom<typeof members.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/members',
      input: insertMemberSchema,
      responses: {
        201: z.custom<typeof members.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/members/:id',
      responses: {
        200: z.custom<typeof members.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/members/:id',
      input: insertMemberSchema.partial(),
      responses: {
        200: z.custom<typeof members.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
  },
  shares: {
    list: {
      method: 'GET' as const,
      path: '/api/shares',
      responses: {
        200: z.array(z.custom<typeof shares.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/shares',
      input: insertShareSchema,
      responses: {
        201: z.custom<typeof shares.$inferSelect>(),
      },
    },
  },
  savings: {
    list: {
      method: 'GET' as const,
      path: '/api/savings',
      responses: {
        200: z.array(z.custom<typeof savings.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/savings',
      input: insertSavingsSchema,
      responses: {
        201: z.custom<typeof savings.$inferSelect>(),
      },
    },
  },
  loans: {
    list: {
      method: 'GET' as const,
      path: '/api/loans',
      responses: {
        200: z.array(z.custom<typeof loans.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/loans',
      input: insertLoanSchema,
      responses: {
        201: z.custom<typeof loans.$inferSelect>(),
      },
    },
  },
  transactions: {
    list: {
      method: 'GET' as const,
      path: '/api/transactions',
      responses: {
        200: z.array(z.custom<typeof transactions.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/transactions',
      input: insertTransactionSchema,
      responses: {
        201: z.custom<typeof transactions.$inferSelect>(),
      },
    },
  },
  notices: {
    list: {
      method: 'GET' as const,
      path: '/api/notices',
      responses: {
        200: z.array(z.custom<typeof notices.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/notices',
      input: insertNoticeSchema,
      responses: {
        201: z.custom<typeof notices.$inferSelect>(),
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
