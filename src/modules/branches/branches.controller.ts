import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    ParseIntPipe,
    Patch,
    Post,
    Req,
    UseGuards
} from '@nestjs/common';
import { BranchesService } from './branches.service';
import { CreateBranchDto } from './dto/create.branches.dto';
import { UpdateBranchDto } from './dto/update.branches.dto';
import { ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { Roles } from '../../../generated/prisma/enums';
import { RolesGuard } from '@/common/decorators/roles';
import { AuthGuard } from '@/common/guards/auth-guard';
import { RoleGuard } from '@/common/guards/role-guard';
import type { Request } from 'express';

type AuthRequest = Request & {
    user: { center_id: number; branch_id: number; role: Roles }
};

@ApiBearerAuth()
@Controller('branches')
export class BranchesController {
    constructor(private readonly branchService: BranchesService) {}

    @ApiOperation({ summary: `${Roles.creator},${Roles.admin}` })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.creator, Roles.admin)
    @Get('my')
    getMyBranches(@Req() req: AuthRequest) {
        return this.branchService.getMyBranches(req.user);
    }

    @ApiOperation({ summary: `${Roles.creator},${Roles.admin}` })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.creator, Roles.admin)
    @Get(':id')
    getOneBranch(
        @Param('id', ParseIntPipe) id: number,
        @Req() req: AuthRequest
    ) {
        return this.branchService.getOneBranch(id, req.user);
    }

    @ApiOperation({ summary: `${Roles.creator}` })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.creator)
    @Post()
    createBranch(
        @Body() payload: CreateBranchDto,
        @Req() req: AuthRequest
    ) {
        return this.branchService.createBranch(payload, req.user);
    }

    @ApiOperation({ summary: `${Roles.creator}` })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.creator)
    @Patch(':id')
    updateBranch(
        @Param('id', ParseIntPipe) id: number,
        @Body() payload: UpdateBranchDto,
        @Req() req: AuthRequest
    ) {
        return this.branchService.updateBranch(id, payload, req.user);
    }

    @ApiOperation({ summary: `${Roles.creator}` })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.creator)
    @Delete(':id')
    deleteBranch(
        @Param('id', ParseIntPipe) id: number,
        @Req() req: AuthRequest
    ) {
        return this.branchService.deleteBranch(id, req.user);
    }
}