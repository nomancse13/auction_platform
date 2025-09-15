import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { InjectRepository } from "@nestjs/typeorm";
import * as bcrypt from "bcrypt";
import { User } from "src/entities/user.entity";
import { Repository } from "typeorm";
import { UserRegDto } from "./dto/user-reg.dto";
import { LoginDto } from "./dto/login.dto";
import { UserInterface } from "../user/interface/user.interface";

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    private jwtService: JwtService,
  ) {}

  // ********** GENERAL USER ********

  async signupLocal(userRegDtoto: UserRegDto): Promise<any> {
    try {
      // Check if user already exists
      const dataCheck_both = await this.usersRepository.findOne({
        where: { email: userRegDtoto.email, username: userRegDtoto.username },
      });
      const dataCheck_email = await this.usersRepository.findOne({
        where: { email: userRegDtoto.email },
      });
      const dataCheck_username = await this.usersRepository.findOne({
        where: { username: userRegDtoto.username },
      });

      if (dataCheck_both || dataCheck_email || dataCheck_username) {
        return `this username is already exist!`;
      }

      // Get secret code from config
      // const secPass = this.configService.get<string>("GENERATE_SECRET_CODE");
      const secPass = "sec_pass_1234";

      // Hash password
      userRegDtoto.password =
        userRegDtoto &&
        userRegDtoto.password &&
        userRegDtoto.password.length > 1
          ? bcrypt.hashSync(userRegDtoto.password, 10)
          : bcrypt.hashSync(secPass, 10);

      // Create user document
      const insertData = await this.usersRepository.save(userRegDtoto);

      // Generate tokens
      let tokens;
      if (insertData) {
        tokens = await this.getTokens({
          id: insertData.id.toString(),
        });
      }

      return tokens;
    } catch (err) {
      throw err;
    }
  }

  async signinLocal(loginDto: LoginDto): Promise<any> {
    try {
      const user = await this.usersRepository.findOne({
        where: {
          username: loginDto.username,
        },
      });

      if (!user) throw new ForbiddenException("User not found!");

      const passwordMatches = await bcrypt.compare(
        loginDto.password,
        user.password,
      );
      if (!passwordMatches) throw new ForbiddenException("Invalid password!");

      const tokens = await this.getTokens({
        id: user.id.toString(),
      });

      return tokens;
    } catch (err) {
      throw err;
    }
  }

  async validateToken(token: string) {
    try {
      const payload = this.jwtService.verify(token);
      return payload;
    } catch (error) {
      throw new BadRequestException("Invalid token");
    }
  }

  async hashPassword(password: string) {
    return bcrypt.hashSync(password, 10);
  }

  async getTokens(userPayload: UserInterface) {
    try {
      const payload = {
        id: userPayload.id,
      };

      const [at] = await Promise.all([
        this.jwtService.signAsync(payload, {
          secret: "ACCESS_SECRET",
          expiresIn: "10d",
        }),
      ]);

      return {
        access_token: at,
      };
    } catch (err) {
      throw err;
    }
  }
}
