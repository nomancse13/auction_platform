import { ForbiddenException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { User } from "src/entities/user.entity";
import { Repository } from "typeorm";
import { CreateUserDto } from "./dto/create-user.dto";
import { UserInterface } from "./interface/user.interface";
import { UpdateUserDto } from "./dto/update-user.dto";
@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  async findByidForAuthenticaion(userPayload: UserInterface) {
    try {
      const userData = await this.usersRepository.findOne({
        where: {
          id: userPayload.id,
        },
      });
      if (!userData) return null;
      return {
        id: userData.id,
      };
    } catch (err) {
      throw err;
    }
  }

  async findUserById(userPayload: UserInterface) {
    try {
      const data = await this.usersRepository.findOne({
        where: {
          id: userPayload.id,
        },
      });
      if (!data) throw new ForbiddenException("User not found!");
      if (data) {
        return {
          id: data.id,
          username: data.username,
          email: data.email,
          balance: data.balance,
        };
      }
    } catch (err) {
      throw err;
    }
  }

  async updateUser(id: string, updateUserDto: UpdateUserDto) {
    try {
      const user = await this.usersRepository.findOne({ where: { id } });
      if (!user) throw new ForbiddenException("User not found!");

      let dataCheck: any;
      // Check if user already exists
      if (updateUserDto.email && updateUserDto.username) {
        dataCheck = await this.usersRepository.query(
          `SELECT * FROM "users" WHERE (email = '${updateUserDto.email}' OR username = '${updateUserDto.username}')`,
        );
      } else if (updateUserDto.email && !updateUserDto.username) {
        dataCheck = await this.usersRepository.query(
          `SELECT * FROM "users" WHERE email = '${updateUserDto.email}'`,
        );
      } else if (!updateUserDto.email && updateUserDto.username) {
        dataCheck = await this.usersRepository.query(
          `SELECT * FROM "users" WHERE username = '${updateUserDto.username}'`,
        );
      }
      if (dataCheck && dataCheck.length > 0) {
        return { message: `this username or email already exist!` };
      }

      const updatedUser = await this.usersRepository.update(id, updateUserDto);
      if (updatedUser) {
        return { message: "User updated successfully" };
      }
    } catch (err) {
      throw err;
    }
  }
}
