import { IsInt, IsNotEmpty, IsOptional, IsString } from "class-validator";

export class CreateCoordinatorDto {

    @IsString()
    @IsNotEmpty()
    position!: string;

    @IsInt()
    @IsNotEmpty()
    memberId!: number;

    @IsOptional()
    @IsString()
    @IsNotEmpty()
    description!: string;
}