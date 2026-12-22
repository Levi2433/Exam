import { ApiProperty } from "@nestjs/swagger"
import { IsPhoneNumber, IsString, MinLength } from "class-validator"


export class CreateBranchDto{
    @ApiProperty()
    @IsString()
    @MinLength(3)
    name: string

    @ApiProperty()
    @IsPhoneNumber("UZ")
    phone: string

    @ApiProperty()
    @IsString()
    addres: string

    @ApiProperty()
    center_id: string
}