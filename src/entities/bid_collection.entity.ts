import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from "typeorm";
import { IsEmail, Length } from "class-validator";
import { User } from "./user.entity";
import { AucCollection } from "./auction_collection.entity";

@Entity("bid_collection")
export class BidderCollection {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  amount: number;

  @Column()
  bidderId: string;

  @Column()
  auctionId: number;

  @ManyToOne(() => AucCollection, (auction) => auction.bid_collection)
  @JoinColumn({ name: "auctionId" })
  auction: AucCollection;

  @ManyToOne(() => User, (user) => user.bidderCollection)
  @JoinColumn({ name: "bidderId" })
  bidder: User;

  @Column({ type: "timestamp", default: () => "CURRENT_TIMESTAMP" })
  createdAt: Date;

  @Column({
    type: "timestamp",
    default: () => "CURRENT_TIMESTAMP",
    onUpdate: "CURRENT_TIMESTAMP",
  })
  updatedAt: Date;
}
