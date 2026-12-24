import { ApiProperty } from "@nestjs/swagger"
import { Gender, Roles } from "../../../../generated/prisma/enums"
import { IsDateString, IsEmail, IsEnum, IsMobilePhone, IsString } from "class-validator"

export class CreateTeacherDto{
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
}
