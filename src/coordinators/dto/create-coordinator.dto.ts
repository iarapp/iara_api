import { IsInt, IsNotEmpty, IsString } from "class-validator";

export class CreateCoordinatorDto {

    @IsString()
    @IsNotEmpty()
    position!: string;

    @IsInt()
    @IsNotEmpty()
    memberId!: number;

    @IsString()
    @IsNotEmpty()
    description!: string;
}
