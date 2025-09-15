import { ForbiddenException, Inject, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { AucCollection } from "src/entities/auction_collection.entity";
import { LessThan, Not, Repository } from "typeorm";
import { CreateAucCollectionDto } from "./dto/create-auction.dto";
import { UserInterface } from "../interface/user.interface";
import { UpdateAucCollectionDto } from "./dto/update-auction.dto";
import { BidAuctionDto } from "./dto/bid-auction.dto";
import { User } from "src/entities/user.entity";
import { BidderCollection } from "src/entities/bid_collection.entity";
import Redis from "ioredis";
import { Cron, CronExpression } from "@nestjs/schedule";
import { AuctionStatus } from "src/modules/helper/enum/status.enum";
@Injectable()
export class AuctionsService {
  private redisPublisher: Redis;
  private redisSubscriber: Redis;
  constructor(
    @Inject("REDIS_CLIENT") private readonly redisClient: Redis,
    @InjectRepository(AucCollection)
    private aucCollectionRepository: Repository<AucCollection>,
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    @InjectRepository(BidderCollection)
    private bidderCollectionRepository: Repository<BidderCollection>,
  ) {
    this.redisPublisher = this.redisClient;
    this.redisSubscriber = new Redis({ host: "localhost", port: 6379 });

    this.redisSubscriber.subscribe("auction_notifications", (err, count) => {
      if (err) console.error("Failed to subscribe: ", err);
    });

    this.redisSubscriber.on("message", (channel, message) => {
      console.log(`Received on ${channel}: ${message}`);
    });
  }

  async createAuction(
    createAucCollectionDto: CreateAucCollectionDto,
    userPayload: UserInterface,
  ) {
    try {
      const newAuctionObj = {
        ...createAucCollectionDto,
        currenBid: createAucCollectionDto.startingPrice,
        creatorId: userPayload.id,
        startTime: new Date(),
      };
      const newAuction = this.aucCollectionRepository.create(newAuctionObj);
      await this.aucCollectionRepository.save(newAuction);
      await this.redisPublisher.publish(
        "auction_notifications",
        JSON.stringify({
          type: "auction_created",
          auctionId: newAuction.id,
          userId: userPayload.id,
          message: "You have subscribed to your auction.",
        }),
      );
      return { message: "Auction created successfully", data: newAuction };
    } catch (err) {
      throw err;
    }
  }

  async updateAuction(
    id: number,
    updateAucCollectionDto: UpdateAucCollectionDto,
    userPayload: UserInterface,
  ) {
    try {
      const checkAuc = await this.aucCollectionRepository.findOne({
        where: { id: id, creatorId: userPayload.id },
      });
      if (!checkAuc) throw new ForbiddenException("User have no auction!");

      const updateAuc = await this.aucCollectionRepository.update(
        id,
        updateAucCollectionDto,
      );
      if (updateAuc.affected && updateAuc.affected > 0) {
        return { message: "Auction updated successfully" };
      }
    } catch (err) {
      throw err;
    }
  }

  async singleAuction(id: number, userPayload: UserInterface) {
    try {
      const checkAuc = await this.aucCollectionRepository.findOne({
        where: { id: id, creatorId: userPayload.id },
      });
      if (!checkAuc) throw new ForbiddenException("auction not found!");

      if (checkAuc) {
        return { message: "success", data: checkAuc };
      }
    } catch (err) {
      throw err;
    }
  }
  async findAllAuctionsPaginated(page: number, limit: number, filter: any) {
    const cacheKey = `auctions:page:${page}:limit:${limit}:filter:${JSON.stringify(filter)}`;
    const cached = await this.redisClient.get(cacheKey);

    if (cached) {
      return JSON.parse(cached);
    }

    const qb = this.aucCollectionRepository
      .createQueryBuilder("auction")
      .leftJoinAndSelect("auction.creator", "creator")
      .leftJoinAndSelect("auction.currentBidder", "currentBidder")
      .leftJoinAndSelect("auction.winner", "winner")
      .leftJoinAndSelect("auction.bid_collection", "bid_collection");

    if (filter.itemName) {
      qb.andWhere("auction.itemName ILIKE :itemName", {
        itemName: `%${filter.itemName}%`,
      });
    }

    if (filter.creatorId) {
      qb.andWhere("auction.creatorId = :creatorId", {
        creatorId: filter.creatorId,
      });
    }

    if (filter.status) {
      qb.andWhere("auction.status = :status", { status: filter.status });
    }

    qb.orderBy("auction.createdAt", "DESC")
      .skip((page - 1) * limit)
      .take(limit);

    const [data, total] = await qb.getManyAndCount();

    // Remove sensitive fields
    const filteredData = data.map((auction) => ({
      ...auction,
      creator: auction.creator
        ? {
            id: auction.creator.id,
            username: auction.creator.username,
            email: auction.creator.email,
          }
        : null,
      currentBidder: auction.currentBidder
        ? {
            id: auction.currentBidder.id,
            username: auction.currentBidder.username,
          }
        : null,
      winner: auction.winner
        ? {
            id: auction.winner.id,
            username: auction.winner.username,
          }
        : null,
      bid_collection: auction.bid_collection
        ? auction.bid_collection.map((bid) => ({
            id: bid.id,
            amount: bid.amount,
            bidderId: bid.bidderId,
            createdAt: bid.createdAt,
          }))
        : [],
    }));

    const result = {
      data: filteredData,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };

    await this.redisClient.set(cacheKey, JSON.stringify(result), "EX", 300);

    return result;
  }
  async deleteAuction(id: number, userPayload: UserInterface) {
    try {
      const checkAuc = await this.aucCollectionRepository.findOne({
        where: { id: id, creatorId: userPayload.id },
      });
      if (!checkAuc) throw new ForbiddenException("No Auction Found!");
      const deletedAuc = await this.aucCollectionRepository.delete(id);
      if (deletedAuc.affected && deletedAuc.affected > 0) {
        return { message: "Auction deleted successfully" };
      }
    } catch (err) {
      throw err;
    }
  }

  async placeBid(userId: string, bidAuctionDto: BidAuctionDto) {
    try {
      // Fetch auction and user
      const auction = await this.aucCollectionRepository.findOne({
        where: { id: bidAuctionDto.auctionId },
      });
      if (!auction) throw new Error("Auction not found.");
      if (auction.creatorId === userId)
        throw new Error("You cannot bid on your own auction.");
      if (auction.endTime && auction.endTime < new Date())
        throw new Error("This auction has already ended.");

      const user = await this.usersRepository.findOne({
        where: { id: userId },
      });
      if (!user) throw new Error("User not found.");

      const newBidAmount =
        (auction.currentBid || auction.startingPrice) +
        bidAuctionDto.bidIncrement;
      if (user.balance < newBidAmount) {
        throw new Error(
          `Insufficient balance. You need at least ${newBidAmount} credits.`,
        );
      }

      // Refund previous bidder
      if (
        auction.currentBidderId &&
        auction.currentBidderId !== auction.creatorId
      ) {
        const previousBidder = await this.usersRepository.findOne({
          where: { id: auction.currentBidderId },
        });
        if (previousBidder) {
          previousBidder.balance += auction.currentBid || 0;
          await this.usersRepository.save(previousBidder);
        }
      }

      // Deduct credits from the new bidder
      user.balance -= newBidAmount;
      await this.usersRepository.save(user);

      // Update auction with new bid
      auction.currentBid = newBidAmount;
      auction.currentBidderId = userId;
      await this.aucCollectionRepository.save(auction);

      // Add bid record
      const bid = this.bidderCollectionRepository.create({
        auctionId: auction.id,
        bidderId: user.id,
        amount: newBidAmount,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      await this.bidderCollectionRepository.save(bid);

      await this.redisPublisher.publish(
        "auction_notifications",
        JSON.stringify({
          type: "new_bid",
          auctionId: auction.id,
          bidderId: user.id,
          creatorId: auction.creatorId,
          message: `A new bid has been placed by ${user.username} on your auction.`,
        }),
      );

      return { message: "Bid placed successfully!" };
    } catch (error) {
      console.error("Bid failed: ", error);
      throw new ForbiddenException(error.message);
    }
  }

  async getCurrentWinner(auctionId: number) {
    // Find the highest bid for the auction
    const highestBid = await this.bidderCollectionRepository.findOne({
      where: { auctionId },
      order: { amount: "DESC" },
    });

    if (!highestBid) {
      return null; // No bids yet
    }

    // Fetch the user details
    const winner = await this.usersRepository.findOne({
      where: { id: highestBid.bidderId },
    });

    // Save winnerId to auction table
    await this.aucCollectionRepository.update(auctionId, {
      winnerId: highestBid.bidderId,
    });

    return {
      bidderId: highestBid.bidderId,
      amount: highestBid.amount,
      winner,
    };
  }

  @Cron(CronExpression.EVERY_MINUTE)
  async handleSchedule() {
    const activeAuctions = await this.aucCollectionRepository.find({
      where: {
        status: AuctionStatus.ACTIVE,
      },
    });

    for (const auction of activeAuctions) {
      // Check if the auction's end time is in the past.
      if (auction.endTime < new Date()) {
        auction.status = AuctionStatus.COMPLETED;
        if (auction?.currentBidderId) {
          auction.winnerId = auction?.currentBidderId;
        }
      }
    }
  }
}
