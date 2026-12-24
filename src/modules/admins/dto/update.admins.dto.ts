import { Type } from "class-transformer";
import { IsDateString, IsEmail, IsEnum, IsInt, IsOptional, IsString, MinLength } from "class-validator";
import { Gender } from "../../../../generated/prisma/enums";

export class UpdateAdminDto {
    @IsOptional()
    @IsString()
    fullname?: string;

    @IsOptional()
    @IsString()
    phone?: string;

    @IsOptional()
    @IsEmail()
    email?: string;

    @IsOptional()
    @IsDateString()
    birth_date?: string;

    @IsOptional()
    @IsEnum(Gender)
    gender?: Gender;

    @IsOptional()
    @IsString()
    @MinLength(6)
    password?: string;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    branch_id?: number;
}