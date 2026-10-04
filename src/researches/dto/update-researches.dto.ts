import { PartialType } from "@nestjs/swagger";
import { CreateReseachDto } from "./create-researches.dto";

export class UpdatedResearchDto extends PartialType(CreateReseachDto) {}