import jwt, { SignOptions } from "jsonwebtoken";
import ms from "ms";
import { User } from "../entities/User";

export interface JwtPayload {
  userId: string;
  email: string;
  role: string;
}

export class JwtUtils {
  private static readonly SECRET =
    process.env["JWT_SECRET"] ||
    "your-super-secret-jwt-key-change-in-production";
  private static readonly EXPIRES_IN = process.env["JWT_EXPIRES_IN"] || "24h";

  static generateToken(user: User): string {
    const payload: JwtPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
    };

    const options: SignOptions = {
      expiresIn: this.EXPIRES_IN as number | ms.StringValue,
    };

    return jwt.sign(payload, this.SECRET, options); 
  }

  static verifyToken(token: string): JwtPayload {
    try {
      return jwt.verify(token, this.SECRET as string) as JwtPayload;
    } catch (error) {
      throw new Error("Invalid or expired token");
    }
  }

  static extractTokenFromHeader(authHeader: string | undefined): string {
    if (!authHeader) {
      throw new Error("Authorization header is missing");
    }

    if (!authHeader.startsWith("Bearer ")) {
      throw new Error(
        "Invalid authorization header format. Use: Bearer <token>"
      );
    }

    const token = authHeader.substring(7);
    if (!token) {
      throw new Error("Token is missing from authorization header");
    }

    return token;
  }

  static isTokenExpired(token: string): boolean {
    try {
      const decoded = jwt.decode(token) as JwtPayload;
      if (!decoded || !("exp" in decoded)) {
        return true;
      }

      const currentTime = Math.floor(Date.now() / 1000);
      return (decoded.exp as number) < currentTime;
    } catch {
      return true;
    }
  }
}
