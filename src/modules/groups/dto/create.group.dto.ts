import { IsArray, IsDateString, IsEnum, IsNumber, IsString } from "class-validator"
import { WeekDays } from "../../../../generated/prisma/enums"
import { ApiProperty } from "@nestjs/swagger"

export class createGroupDto{
    @ApiProperty()
    @IsString()
    name : string

    @ApiProperty()
    @IsNumber()
    course_id : number

    @ApiProperty()
    @IsNumber()
    room_id : number

    @ApiProperty({
        enum:WeekDays,
        isArray:true,
        example:['monday','tuesday','wednesday']
    })
    @IsArray()
    @IsEnum(WeekDays, { each: true})
    week_days : WeekDays[]

    @ApiProperty()
    @IsString()
    start_time : string

    @ApiProperty()
    @IsDateString()
    start_date : string
}
