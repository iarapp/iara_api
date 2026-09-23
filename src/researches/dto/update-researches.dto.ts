import { PartialType } from "@nestjs/mapped-types";
import { CreateReseachDto } from "./create-researches.dto";

export class UpdatedResearchDto extends PartialType(CreateReseachDto) {}