import { IsDateString, IsNotEmpty, IsNumber, IsString } from "class-validator";

export class CreateAucCollectionDto {
  @IsString()
  @IsNotEmpty()
  itemName: string;

  @IsNotEmpty()
  itemUrl: string;

  @IsString()
  description: string;

  @IsNumber()
  startingPrice: number;

  @IsDateString()
  endTime: Date;
}
