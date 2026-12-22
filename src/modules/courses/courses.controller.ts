import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { UpdateCourseDto } from './dto/update.dto';
import { CoursesService } from './courses.service';
import { CreateCourseDto } from './dto/create.dto';

import { AuthGuard } from '@/common/guards/auth-guard';
import { RoleGuard } from '@/common/guards/role-guard';
import { RolesGuard } from '@/common/decorators/roles';
import { Roles } from '../../../generated/prisma/enums';
import { ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import type { Request } from 'express';

@ApiBearerAuth()
@Controller('courses')
export class CoursesController {
    constructor(private readonly courseService : CoursesService){}

    @ApiOperation({
        summary: `${Roles.admin}, ${Roles.creator}`,
    })
    @UseGuards(AuthGuard,RoleGuard)
    @RolesGuard(Roles.admin,Roles.creator)
    @Get(':branchId')
    getCourses(
    @Param('branchId', ParseIntPipe) id: number,
    @Req() req: Request & {
        user: {
            branch_id: number;
            center_id: number;
            role: Roles;
        };
    } ) {
    return this.courseService.getCourses(id, req.user);}

    

    @ApiOperation({
        summary: `${Roles.admin}, ${Roles.creator}`,
    })
    @UseGuards(AuthGuard,RoleGuard)
    @RolesGuard(Roles.admin,Roles.creator)
    @Post()
    createCourse(
        @Body() payload : CreateCourseDto,
        @Req() req : Request & { user: { branch_id: number, center_id: number; role: Roles;} } 
    ) {
        return this.courseService.createCourse(payload, req.user);
    }
        @ApiOperation({
        summary: `${Roles.admin}, ${Roles.creator}`,
    })
    @UseGuards(AuthGuard,RoleGuard)
    @RolesGuard(Roles.admin,Roles.creator)
    @Patch(':id')
    updateCourse(
        @Param('id', ParseIntPipe) id: number,
        @Body() payload : UpdateCourseDto,
        @Req() req : Request & { user: { branch_id: number, center_id: number; role: Roles;} }
    ) {
        return this.courseService.updateCourse(id, payload, req.user);
    }

    @ApiOperation({
        summary: `${Roles.admin}, ${Roles.creator}`,
    })
    @UseGuards(AuthGuard,RoleGuard)
    @RolesGuard(Roles.admin,Roles.creator)
    @Delete(':id')
    deleteCourse(
        @Param('id', ParseIntPipe) id: number,
        @Req() req : Request & { user: { branch_id: number, center_id: number; role: Roles;} }
    ) {
        return this.courseService.deleteCourse(id, req.user);
    }
}
