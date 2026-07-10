import type { CreateExpressContextOptions } from "@trpc/server/adapters/express";
import type { AdminAccount, User } from "../../drizzle/schema";
import { sdk } from "./sdk";
import { getAdminFromRequest } from "../adminAuth";

export type TrpcContext = {
  req: CreateExpressContextOptions["req"];
  res: CreateExpressContextOptions["res"];
  user: User | null;
  admin: AdminAccount | null;
};

export async function createContext(
  opts: CreateExpressContextOptions
): Promise<TrpcContext> {
  let user: User | null = null;

  try {
    user = await sdk.authenticateRequest(opts.req);
  } catch (error) {
    // Authentication is optional for public procedures.
    user = null;
  }

  let admin: AdminAccount | null = null;
  try {
    admin = await getAdminFromRequest(opts.req);
  } catch (error) {
    admin = null;
  }

  return {
    req: opts.req,
    res: opts.res,
    user,
    admin,
  };
}
