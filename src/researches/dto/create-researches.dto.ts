import { IsNotEmpty, IsString } from "class-validator"; 

export class CreateReseachDto {

    @IsString()
    @IsNotEmpty()
    title!: string;
}