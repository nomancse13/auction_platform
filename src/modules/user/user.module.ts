import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { User } from "src/entities/user.entity";
import { UsersController } from "./user.controller";
import { UsersService } from "./user.service";
import { AuctionsController } from "./auction/auction.controller";
import { AuctionsService } from "./auction/auction.service";
import { AucCollection } from "src/entities/auction_collection.entity";
import { BidderCollection } from "src/entities/bid_collection.entity";
import Redis from "ioredis";
@Module({
  imports: [TypeOrmModule.forFeature([User, AucCollection, BidderCollection])],
  controllers: [UsersController, AuctionsController],
  providers: [
    {
      provide: "REDIS_CLIENT",
      useFactory: () => {
        return new Redis({
          host: "localhost",
          port: 6379,
        });
      },
    },
    UsersService,
    AuctionsService,
  ],
  exports: [UsersService],
})
export class UsersModule {}
