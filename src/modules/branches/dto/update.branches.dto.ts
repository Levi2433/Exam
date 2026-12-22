import { ApiPropertyOptional, PartialType } from '@nestjs/swagger'
import { IsEnum, IsOptional } from 'class-validator'
import { Status } from '../../../../generated/prisma/enums'
import { CreateBranchDto } from './create.branches.dto'

export class UpdateBranchDto extends PartialType(CreateBranchDto) {
    @ApiPropertyOptional({ enum: Status })
    @IsOptional()
    @IsEnum(Status)
    status?: Status
}