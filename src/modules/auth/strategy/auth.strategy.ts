import { Injectable, UnauthorizedException } from "@nestjs/common";
import { PassportStrategy } from "@nestjs/passport";
import { ExtractJwt, Strategy } from "passport-jwt";
import { UserInterface } from "src/modules/user/interface/user.interface";
import { UsersService } from "src/modules/user/user.service";

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private userService: UsersService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: "ACCESS_SECRET", // In a real application, make sure to use a secure and unique secret key
    });
  }

  async validate(payload: UserInterface) {
    const user = await this.userService.findByidForAuthenticaion(payload);

    if (!user) {
      throw new UnauthorizedException();
    }

    return user;
  }
}
