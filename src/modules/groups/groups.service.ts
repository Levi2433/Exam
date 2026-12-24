import { PrismaService } from '@/core/database/prisma.service';
import { Injectable } from '@nestjs/common';
import { createGroupDto } from './dto/create.group.dto';
import { Roles } from '../../../generated/prisma/enums';

@Injectable()
export class GroupsService {
    constructor(private prisma: PrismaService) {}

    async createGroup(
        payload: createGroupDto,
        user: {
            id: number;
            role: Roles;
            branch_id: number;
            center_id: number;
        }
    ) {
        await this.prisma.group.create({
            data: {
                name: payload.name,
                course_id: payload.course_id,
                room_id: payload.room_id,
                week_days: payload.week_days,
                start_time: payload.start_time,
                start_date: new Date(payload.start_date),
                branch_id:user.branch_id,
            }
        });

        return {
            success: true,
            message: 'Group created!'
        };
    }
}
