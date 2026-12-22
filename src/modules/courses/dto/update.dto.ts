import { OmitType, PartialType } from '@nestjs/swagger'
import { CreateCourseDto } from './create.dto'

export class UpdateCourseDto extends PartialType(
    OmitType(CreateCourseDto, ['branch_id'] as const)
) {}