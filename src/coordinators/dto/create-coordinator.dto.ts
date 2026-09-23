import { IsNotEmpty, IsOptional, IsString } from "class-validator";

export class CreateCoordinatorDto {

    @IsString()
    @IsNotEmpty()
    position!: string;

    @IsOptional()
    @IsString()
    @IsNotEmpty()
    description?: string;
}