import { Body, Controller, Post, Req, UseGuards } from '@nestjs/common';
import { Request } from 'express';
import { GroupsService } from './groups.service';
import { createGroupDto } from './dto/create.group.dto';
import { Roles } from '../../../generated/prisma/enums';
import { AuthGuard } from '@/common/guards/auth-guard';
import { RoleGuard } from '@/common/guards/role-guard';
import { RolesGuard } from '@/common/decorators/roles';
import { ApiBearerAuth, ApiOperation } from '@nestjs/swagger';

@ApiBearerAuth()
@Controller('groups')
export class GroupsController {
    constructor(private readonly groupService: GroupsService) {}

    @ApiOperation({
        summary:`${Roles.admin}`
    })
    @UseGuards(AuthGuard,RoleGuard)
    @RolesGuard(Roles.admin)
    @Post()
    createGroup(
        @Body() payload: createGroupDto,
        @Req() req: Request & {
            user: {
                id: number;
                role: Roles;
                branch_id: number;
                center_id: number;
            }
        }
    ) {
        return this.groupService.createGroup(payload, req.user);
    }
}
