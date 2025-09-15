import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from "typeorm";
import { IsEmail, Length } from "class-validator";
import { AuctionStatus } from "src/modules/helper/enum/status.enum";
import { User } from "./user.entity";
import { BidderCollection } from "./bid_collection.entity";

@Entity("auc_collection")
export class AucCollection {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  itemName: string;

  @Column()
  itemUrl: string;

  @Column({ nullable: true })
  description: string;

  @Column()
  startingPrice: number;

  @Column()
  creatorId: string;

  @Column({ nullable: true })
  currentBid: number;

  @Column({ nullable: true })
  currentBidderId: string;

  @Column({ type: "timestamp" })
  startTime: Date;

  @Column({ type: "timestamp", nullable: true })
  endTime: Date;

  @Column({
    type: "enum",
    enum: AuctionStatus,
    default: AuctionStatus.ACTIVE,
  })
  status: AuctionStatus;

  @Column({ nullable: true })
  winnerId: string;

  @OneToMany(() => BidderCollection, (bid_collection) => bid_collection.auction)
  bid_collection: BidderCollection[];

  @Column({ type: "timestamp", default: () => "CURRENT_TIMESTAMP" })
  createdAt: Date;

  @Column({
    type: "timestamp",
    default: () => "CURRENT_TIMESTAMP",
    onUpdate: "CURRENT_TIMESTAMP",
  })
  updatedAt: Date;

  @ManyToOne(() => User, (user) => user.auc_collection)
  @JoinColumn({ name: "creatorId" })
  creator: User;

  @ManyToOne(() => User, (user) => user.userBidForAuc)
  @JoinColumn({ name: "currentBidderId" })
  currentBidder: User;

  @ManyToOne(() => User, (user) => user.highestBidder, { nullable: true })
  @JoinColumn({ name: "winnerId" })
  winner: User;
}
