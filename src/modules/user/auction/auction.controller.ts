import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from "@nestjs/common";
import { UserPayload } from "src/decorator/user-payload.decorator";
import { UserGuards } from "src/modules/auth/guard/auth.guard";
import { AuctionsService } from "./auction.service";
import { CreateAucCollectionDto } from "./dto/create-auction.dto";
import type { UserInterface } from "../interface/user.interface";
import { UpdateAucCollectionDto } from "./dto/update-auction.dto";
import { User } from "src/entities/user.entity";
import { BidAuctionDto } from "./dto/bid-auction.dto";

@UseGuards(UserGuards)
@Controller("auctions")
export class AuctionsController {
  constructor(private readonly auctionsService: AuctionsService) {}

  @Post()
  async createAuctions(
    @Body() createAucCollectionDto: CreateAucCollectionDto,
    @UserPayload() userPayload: UserInterface,
  ) {
    const createAuc = await this.auctionsService.createAuction(
      createAucCollectionDto,
      userPayload,
    );
    return createAuc;
  }

  @Patch("/update-auction/:id")
  async updateUser(
    @Param("id") id: number,
    @Body() updateAucCollectionDto: UpdateAucCollectionDto,
    @UserPayload() userPayload: UserInterface,
  ) {
    const updatedauc = await this.auctionsService.updateAuction(
      id,
      updateAucCollectionDto,
      userPayload,
    );
    return updatedauc;
  }

  @Get("get-all-auctions")
  async getAllAuctions(
    @Query("page") page: number,
    @Query("limit") limit: number,
    @Query() query: any,
  ) {
    // Remove pagination params from filter
    const { page: _page, limit: _limit, ...filter } = query;

    const data = await this.auctionsService.findAllAuctionsPaginated(
      Number(page) || 1,
      Number(limit) || 10,
      filter,
    );

    return data;
  }

  @Get(":id")
  async getSingleAuction(
    @Param("id") id: number,
    @UserPayload() userPayload: UserInterface,
  ) {
    const data = await this.auctionsService.singleAuction(id, userPayload);
    return data;
  }

  @Delete("/delete-auction/:id")
  async deleteAuction(
    @Param("id") id: number,
    @UserPayload() userPayload: UserInterface,
  ) {
    const deletedAuc = await this.auctionsService.deleteAuction(
      id,
      userPayload,
    );
    return deletedAuc;
  }

  // Place a bid on an auction
  @Post("/bid")
  async placeBid(
    @Body() bidAuctionDto: BidAuctionDto,
    @UserPayload() userPayload: UserInterface,
  ) {
    const bidResult = await this.auctionsService.placeBid(
      userPayload.id,
      bidAuctionDto,
    );
    return bidResult;
  }
}
