import { Body, Controller, Get, Patch, UseGuards } from "@nestjs/common";
import { UserPayload } from "src/decorator/user-payload.decorator";
import { UserGuards } from "../auth/guard/auth.guard";
import type { UserInterface } from "./interface/user.interface";
import { UsersService } from "./user.service";
import { UpdateUserDto } from "./dto/update-user.dto";

@UseGuards(UserGuards)
@Controller("users")
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get("/single-user")
  async getUser(@UserPayload() userPayload: UserInterface) {
    const user = await this.usersService.findUserById(userPayload);
    return user;
  }

  @Patch("/update-user")
  async updateUser(
    @UserPayload() userPayload: UserInterface,
    @Body() updateUserDto: UpdateUserDto,
  ) {
    const updatedUser = await this.usersService.updateUser(
      userPayload.id,
      updateUserDto,
    );
    return updatedUser;
  }
}
