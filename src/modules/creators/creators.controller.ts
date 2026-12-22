import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    ParseIntPipe,
    Patch,
    Post,
    UseGuards
} from '@nestjs/common';
import { CreatorsService } from './creators.service';
import { CreateCreatorDto } from './dto/create.creator.dto';
import { UpdateCreatorDto } from './dto/update.creator.dto';
import { ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { RolesGuard } from '@/common/decorators/roles';
import { Roles } from '../../../generated/prisma/enums';
import { AuthGuard } from '@/common/guards/auth-guard';
import { RoleGuard } from '@/common/guards/role-guard';

@ApiBearerAuth()
@Controller('creators')
export class CreatorsController {
    constructor(private readonly creatorService: CreatorsService) {}

    @ApiOperation({ summary: `${Roles.superadmin}` })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.superadmin)
    @Get()
    getCreators() {
        return this.creatorService.getAllCreators()
    }

    @ApiOperation({ summary: `${Roles.superadmin}` })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.superadmin)
    @Get(':id')
    getOneCreator(@Param('id', ParseIntPipe) id: number) {
        return this.creatorService.getOneCreator(id)
    }

    @ApiOperation({ summary: `${Roles.superadmin}` })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.superadmin)
    @Post()
    createCreator(@Body() payload: CreateCreatorDto) {
        return this.creatorService.createCreator(payload)
    }

    @ApiOperation({ summary: `${Roles.superadmin}` })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.superadmin)
    @Patch(':id')
    updateCreator(
        @Param('id', ParseIntPipe) id: number,
        @Body() payload: UpdateCreatorDto
    ) {
        return this.creatorService.updateCreator(id, payload)
    }

    @ApiOperation({ summary: `${Roles.superadmin}` })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.superadmin)
    @Delete(':id')
    deleteCreator(@Param('id', ParseIntPipe) id: number) {
        return this.creatorService.deleteCreator(id)
    }
}