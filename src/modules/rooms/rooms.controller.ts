import { Body, Controller, Get, Param, ParseIntPipe, Post, Req, UseGuards } from '@nestjs/common';
import { RoomsService } from './rooms.service';
import { ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { Roles } from '../../../generated/prisma/enums';
import { AuthGuard } from '@/common/guards/auth-guard';
import { RoleGuard } from '@/common/guards/role-guard';
import { RolesGuard } from '@/common/decorators/roles';
import { CreateRoomDto } from './dto/rooms.dto';
import type { Request } from 'express';


@ApiBearerAuth()
@Controller('rooms')
export class RoomsController {
    constructor(private readonly roomService: RoomsService){ }

    @ApiOperation({
        summary:`${Roles.admin},${Roles.creator}`,
    })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.admin, Roles.creator)
    @Get(":branchId")
    getRooms(
    @Param('branchId', ParseIntPipe) id: number,
    @Req() req: Request & {
        user: {
            branch_id: number;
            center_id: number;
            role: Roles;
        };
    } ) {
        return this.roomService.getRooms(id, req.user);
    }


    @ApiOperation({
        summary:`${Roles.admin},${Roles.creator}`,
    })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.admin, Roles.creator)
    @Post()
    createRoom(
    @Body() payload: CreateRoomDto,
    @Req() req: Request & {
        user: {
            branch_id: number;
            center_id: number;
            role: Roles;
        };
    }) {
        return this.roomService.createRoom(payload, req.user);
    }
}
