import { Prisma } from "@prisma/client";
import { loginInputSchema, signupInputSchema } from "@ratemystocks/contracts";
import { hashPassword, verifyPassword } from "../../lib/password.js";
import type { AppRepositories } from "../../lib/repositories.js";

export class AuthError extends Error {
  constructor(
    message: string,
    public readonly statusCode: 401 | 409
  ) {
    super(message);
    this.name = "AuthError";
  }
}

const isUniqueConstraintError = (error: unknown) =>
  error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";

export const createAuthService = (repositories: AppRepositories) => ({
  async signup(input: unknown) {
    const data = signupInputSchema.parse(input);
    const existingUser = await repositories.users.findByEmail(data.email);

    if (existingUser) {
      throw new AuthError("Email is already registered", 409);
    }

    try {
      return await repositories.users.create({
        email: data.email,
        displayName: data.displayName,
        passwordHash: await hashPassword(data.password),
        preferredLanguage: data.preferredLanguage
      });
    } catch (error) {
      if (isUniqueConstraintError(error)) {
        throw new AuthError("Email is already registered", 409);
      }

      throw error;
    }
  },

  async login(input: unknown) {
    const data = loginInputSchema.parse(input);
    const user = await repositories.users.findByEmail(data.email);

    if (!user) {
      throw new AuthError("Invalid email or password", 401);
    }

    const passwordMatches = await verifyPassword(data.password, user.passwordHash);

    if (!passwordMatches) {
      throw new AuthError("Invalid email or password", 401);
    }

    return user;
  },

  async me(userId: string) {
    return repositories.users.findById(userId);
  }
});
