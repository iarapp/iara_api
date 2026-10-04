import { ApiProperty } from "@nestjs/swagger";
import { IsInt, IsNotEmpty, IsString } from "class-validator";

export class CreateCoordinatorDto {

    @ApiProperty({ example: 'Coordenador geral' })
    @IsString()
    @IsNotEmpty()
    position!: string;

    @ApiProperty({
        type: 'integer',
        description: 'ID de um membro existente que ainda não é coordenador',
        example: 1,
    })
    @IsInt()
    @IsNotEmpty()
    memberId!: number;

    @ApiProperty({ example: 'Texto de apresentação' })
    @IsString()
    @IsNotEmpty()
    description!: string;
}
