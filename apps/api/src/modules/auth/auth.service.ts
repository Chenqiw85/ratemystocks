import { loginInputSchema, signupInputSchema } from "@ratemystocks/contracts";
import { hashPassword, verifyPassword } from "../../lib/password.js";
import type { AppRepositories } from "../../lib/repositories.js";

export const createAuthService = (repositories: AppRepositories) => ({
  async signup(input: unknown) {
    const data = signupInputSchema.parse(input);
    const existingUser = await repositories.users.findByEmail(data.email);

    if (existingUser) {
      throw new Error("Email is already registered");
    }

    return repositories.users.create({
      email: data.email,
      displayName: data.displayName,
      passwordHash: await hashPassword(data.password),
      preferredLanguage: data.preferredLanguage
    });
  },

  async login(input: unknown) {
    const data = loginInputSchema.parse(input);
    const user = await repositories.users.findByEmail(data.email);

    if (!user) {
      throw new Error("Invalid email or password");
    }

    const passwordMatches = await verifyPassword(data.password, user.passwordHash);

    if (!passwordMatches) {
      throw new Error("Invalid email or password");
    }

    return user;
  },

  async me(userId: string) {
    return repositories.users.findById(userId);
  }
});
