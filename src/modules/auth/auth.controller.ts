import { Controller, Post, Body, Request } from "@nestjs/common";
import { AuthService } from "./auth.service";

import { UseGuards, Get } from "@nestjs/common";
import { UserRegDto } from "./dto/user-reg.dto";
import { LoginDto } from "./dto/login.dto";

@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post("register")
  async register(@Body() userRegDto: UserRegDto) {
    const data = await this.authService.signupLocal(userRegDto);
    return { data: data };
  }

  @Post("login")
  async login(@Body() loginDto: LoginDto) {
    const data = await this.authService.signinLocal(loginDto);
    return { data: data };
  }

  @Get("profile")
  @UseGuards(UseGuards)
  getProfile(@Request() req) {
    return req.user;
  }
}
