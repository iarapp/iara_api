import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString } from "class-validator"; 

export class CreateReseachDto {

    @ApiProperty({ example: 'Visão computacional' })
    @IsString()
    @IsNotEmpty()
    title!: string;
}
