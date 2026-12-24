import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { RoomsService } from './rooms.service';
import { ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { Roles } from '../../../generated/prisma/enums';
import { AuthGuard } from '@/common/guards/auth-guard';
import { RoleGuard } from '@/common/guards/role-guard';
import { RolesGuard } from '@/common/decorators/roles';
import { CreateRoomDto } from './dto/rooms.dto';
import { UpdateRoomDto } from './dto/update.dto';
import type { Request } from 'express';

type AuthRequest = Request & {
    user: {
        branch_id: number;
        center_id: number;
        role: Roles;
    };
};

@ApiBearerAuth()
@Controller('rooms')
export class RoomsController {
    constructor(private readonly roomService: RoomsService){ }

    @ApiOperation({ summary: `${Roles.admin}` })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.admin)
    @Post()
    createRoom(@Body() payload: CreateRoomDto, @Req() req: AuthRequest) {
        return this.roomService.createRoom(payload, req.user);
    }

    @ApiOperation({ summary: `${Roles.admin}` })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.admin)
    @Get('all')
    getAllRooms(@Req() req: AuthRequest) {
        return this.roomService.getAllRooms(req.user);
    }

    @ApiOperation({ summary: `${Roles.admin}` })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.admin)
    @Get(':id')
    getRoomById(@Param('id', ParseIntPipe) id: number, @Req() req: AuthRequest) {
        return this.roomService.getRoomById(id, req.user);
    }

    @ApiOperation({ summary: `${Roles.admin}` })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.admin)
    @Patch(':id')
    updateRoom(
        @Param('id', ParseIntPipe) id: number,
        @Body() payload: UpdateRoomDto,
        @Req() req: AuthRequest,
    ) {
        return this.roomService.updateRoom(id, payload, req.user);
    }

    @ApiOperation({ summary: `${Roles.admin},${Roles.creator}` })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.admin, Roles.creator)
    @Delete(':id')
    deleteRoom(@Param('id', ParseIntPipe) id: number, @Req() req: AuthRequest) {
        return this.roomService.deleteRoom(id, req.user);
    }
}