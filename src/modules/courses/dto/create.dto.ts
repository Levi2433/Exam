import { ApiProperty } from "@nestjs/swagger"
import { IsDecimal, IsNumber, IsOptional, IsString } from "class-validator"

export class CreateCourseDto {
    @ApiProperty()
    @IsString()
    name : string

    @ApiProperty()
    @IsNumber()
    branch_id : number

    @ApiProperty()
    @IsNumber()
    duration_hours : number

    @ApiProperty()
    @IsNumber()
    duration_month : number

    @ApiProperty()
    @IsDecimal()
    price : number

    @ApiProperty()
    @IsOptional()
    @IsDecimal()
    description? : string
}
