// update-user.dto.ts
import { PartialType } from "@nestjs/mapped-types";
import { CreateAucCollectionDto } from "./create-auction.dto";

export class UpdateAucCollectionDto extends PartialType(
  CreateAucCollectionDto,
) {}
