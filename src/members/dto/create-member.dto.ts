import { IsInt, IsNotEmpty, IsOptional, IsString, IsUrl } from "class-validator"; 

import { HTTP_URL } from "../../common/validation";

export class CreateMemberDto {

    @IsString()
    @IsNotEmpty()
    name!: string;

    @IsString()
    @IsOptional()
    @IsNotEmpty()
    academicLevel?: string;

    @IsInt()
    @IsOptional()
    entryYear?: number;

    @IsString()
    @IsOptional()
    @IsNotEmpty()
    role?: string;

    @IsUrl(HTTP_URL)
    @IsOptional()
    linkedin?: string;

    @IsUrl(HTTP_URL)
    @IsOptional()
    lattes?: string;
}
