import { IsNotEmpty, IsNumber, IsString } from "class-validator";

export class BidAuctionDto {
  @IsNumber()
  auctionId: number;

  @IsNumber()
  bidIncrement: number;
}
