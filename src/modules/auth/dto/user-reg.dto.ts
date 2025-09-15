import { IsEmail, IsNotEmpty, IsNumber, IsString } from "class-validator";

export class UserRegDto {
  @IsString()
  @IsNotEmpty()
  username: string;

  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsString()
  @IsNotEmpty()
  password: string;
}
