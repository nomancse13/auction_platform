import { IsEmail, Length } from "class-validator";
import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import { AucCollection } from "./auction_collection.entity";
import { BidderCollection } from "./bid_collection.entity";

@Entity("users")
export class User {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column()
  @Length(4, 20)
  username: string;

  @Column()
  @IsEmail()
  email: string;

  @Column()
  @Length(6, 50)
  password: string;

  @Column({ default: 1000, nullable: false })
  balance: number;

  @Column({ type: "timestamp", default: () => "CURRENT_TIMESTAMP" })
  createdAt: Date;

  @Column({
    type: "timestamp",
    default: () => "CURRENT_TIMESTAMP",
    onUpdate: "CURRENT_TIMESTAMP",
  })
  updatedAt: Date;

  @OneToMany(() => AucCollection, (auc) => auc.creator)
  auc_collection: AucCollection[];

  @OneToMany(() => AucCollection, (auc) => auc.currentBidder)
  userBidForAuc: AucCollection[];

  @OneToMany(() => AucCollection, (auc) => auc.winner)
  highestBidder: AucCollection[];

  @OneToMany(() => BidderCollection, (bid) => bid.bidder)
  bidderCollection: BidderCollection[];
}
