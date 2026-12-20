import { User, type IUser } from "../models/User.js";
import { RefreshToken } from "../models/RefreshToken.js";
import { hashPassword, comparePassword, hashToken, generateRandomToken } from "../utils/password.js";
import { signAccessToken, signRefreshToken, verifyRefreshToken } from "../utils/jwt.js";
import { ApiError } from "../utils/ApiError.js";

export interface RegisterDTO {
  name: string;
  email: string;
  password: string;
  avatarUrl?: string;
}

export interface LoginDTO {
  email: string;
  password: string;
}

export interface AuthResult {
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
    avatarUrl?: string;
  };
  accessToken: string;
  refreshToken: string;
}

export class AuthService {
  async register(data: RegisterDTO): Promise<AuthResult> {
    const existing = await User.findOne({ email: data.email.toLowerCase() });
    if (existing) {
      throw ApiError.conflict("Email is already registered", null, "EMAIL_EXISTS");
    }

    const hashedPassword = await hashPassword(data.password);
    const user = await User.create({
      name: data.name.trim(),
      email: data.email.toLowerCase().trim(),
      password: hashedPassword,
      avatarUrl: data.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(data.name)}`,
      role: "user",
    });

    const sessionId = generateRandomToken(16);
    const accessToken = signAccessToken(user.id, user.role);
    const refreshToken = signRefreshToken(user.id, sessionId);

    const expiresDays = Number(process.env.JWT_REFRESH_EXPIRES_DAYS || 7);
    const expiresAt = new Date(Date.now() + expiresDays * 24 * 60 * 60 * 1000);

    await RefreshToken.create({
      userId: user._id,
      sessionId,
      tokenHash: hashToken(refreshToken),
      expiresAt,
    });

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatarUrl: user.avatarUrl,
      },
      accessToken,
      refreshToken,
    };
  }

  async login(data: LoginDTO): Promise<AuthResult> {
    const user = await User.findOne({ email: data.email.toLowerCase() }).select("+password");
    if (!user || !user.password) {
      throw ApiError.unauthorized("Invalid email or password", null, "INVALID_CREDENTIALS");
    }

    const isMatch = await comparePassword(data.password, user.password);
    if (!isMatch) {
      throw ApiError.unauthorized("Invalid email or password", null, "INVALID_CREDENTIALS");
    }

    const sessionId = generateRandomToken(16);
    const accessToken = signAccessToken(user.id, user.role);
    const refreshToken = signRefreshToken(user.id, sessionId);

    const expiresDays = Number(process.env.JWT_REFRESH_EXPIRES_DAYS || 7);
    const expiresAt = new Date(Date.now() + expiresDays * 24 * 60 * 60 * 1000);

    await RefreshToken.create({
      userId: user._id,
      sessionId,
      tokenHash: hashToken(refreshToken),
      expiresAt,
    });

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatarUrl: user.avatarUrl,
      },
      accessToken,
      refreshToken,
    };
  }

  async refreshTokens(currentRefreshToken: string): Promise<AuthResult> {
    const decoded = verifyRefreshToken(currentRefreshToken);
    const tokenHash = hashToken(currentRefreshToken);

    const session = await RefreshToken.findOne({ sessionId: decoded.sid });
    if (!session) {
      throw ApiError.unauthorized("Session expired or invalid", null, "SESSION_EXPIRED");
    }

    // Refresh token rotation & reuse detection:
    // If stored hash doesn't match the presented token, potential reuse/attack
    if (session.tokenHash !== tokenHash) {
      // Invalidate session immediately
      await RefreshToken.deleteOne({ _id: session._id });
      throw ApiError.unauthorized("Token reuse detected, session invalidated", null, "TOKEN_REUSE");
    }

    const user = await User.findById(decoded.sub);
    if (!user) {
      await RefreshToken.deleteOne({ _id: session._id });
      throw ApiError.unauthorized("User no longer exists", null, "USER_NOT_FOUND");
    }

    // Rotate: Issue new sessionId and new tokens
    const newSessionId = generateRandomToken(16);
    const newAccessToken = signAccessToken(user.id, user.role);
    const newRefreshToken = signRefreshToken(user.id, newSessionId);

    const expiresDays = Number(process.env.JWT_REFRESH_EXPIRES_DAYS || 7);
    const expiresAt = new Date(Date.now() + expiresDays * 24 * 60 * 60 * 1000);

    // Atomically replace session record
    await RefreshToken.findByIdAndUpdate(session._id, {
      sessionId: newSessionId,
      tokenHash: hashToken(newRefreshToken),
      expiresAt,
    });

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatarUrl: user.avatarUrl,
      },
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
    };
  }

  async logout(refreshToken?: string): Promise<void> {
    if (!refreshToken) return;
    try {
      const decoded = verifyRefreshToken(refreshToken);
      await RefreshToken.deleteOne({ sessionId: decoded.sid });
    } catch {
      // If token is expired or malformed, hash and try direct cleanup
      const tokenHash = hashToken(refreshToken);
      await RefreshToken.deleteOne({ tokenHash });
    }
  }

  async getCurrentUser(userId: string): Promise<IUser> {
    const user = await User.findById(userId);
    if (!user) {
      throw ApiError.notFound("User not found");
    }
    return user;
  }
}

export const authService = new AuthService();
