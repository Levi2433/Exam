import { ApiProperty } from "@nestjs/swagger";
import { IsNumber, IsString } from "class-validator";

export class CreateRoomDto {
    
    @ApiProperty()
    @IsString()
    name: string;

    @ApiProperty()
    @IsNumber()
    branch_id: number;

    @ApiProperty()
    @IsNumber()
    capacity: number;
}

