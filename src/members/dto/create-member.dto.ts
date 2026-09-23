import { IsInt, IsNotEmpty, IsOptional, IsString } from "class-validator"; 

export class CreateMemberDto {

    @IsString()
    @IsNotEmpty()
    name!: string;

    @IsString()
    @IsOptional()
    @IsNotEmpty()
    academic_nivel?: string;

    @IsInt()
    @IsOptional()
    entry_at?: Date;

    @IsString()
    @IsNotEmpty()
    role!: string;

    @IsString()
    @IsNotEmpty()
    linkedin!: string;

    @IsString()
    @IsNotEmpty()
    lattes!: String;

    @IsString()
    @IsOptional()
    coordinator?: string;
}