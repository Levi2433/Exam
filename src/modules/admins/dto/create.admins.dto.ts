import { ApiProperty } from "@nestjs/swagger"
import { Gender, Roles } from "../../../../generated/prisma/enums"
import { IsDateString, IsEmail, IsEnum, IsMobilePhone, IsNumber, IsString } from "class-validator"
import { Type } from "class-transformer"

export class CreateAdminDto{
    @ApiProperty()
    @IsString()
    fullname: string

    @ApiProperty()
    @IsMobilePhone("uz-UZ")
    phone:string

    @ApiProperty()
    @IsEmail()
    email:string

    @ApiProperty()
    @IsEnum(Roles)
    role:Roles

    @ApiProperty()
    @IsDateString()
    birth_date:string

    @ApiProperty()
    @IsEnum(Gender)
    gender:Gender

    @ApiProperty()
    @IsString()
    password:string

    @ApiProperty()
    @Type(() => Number)
    @IsNumber()
    branch_id:number
}