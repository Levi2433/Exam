import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Req, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { TeachersService } from './teacher.service';
import { CreateTeacherDto } from './dto/create.teachers.dto';
import { UpdateTeacherDto } from './dto/update.teachers.dto';
import { AuthGuard } from '@/common/guards/auth-guard';
import { RoleGuard } from '@/common/guards/role-guard';
import { RolesGuard } from '@/common/decorators/roles';
import { Gender, Roles } from '../../../generated/prisma/enums';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation } from '@nestjs/swagger';
import { FileInterceptor } from "@nestjs/platform-express"
import { diskStorage } from "multer"
import { extname, join } from 'path';
import type { Request } from 'express';

type AuthRequest = Request & {
    user: {
        id: number;
        role: Roles;
        branch_id: number;
        center_id: number;
    };
};

const photoUpload = {
    storage: diskStorage({
        destination: join(process.cwd(), "src", "uploads"),
        filename: (req, file, cb) => {
            cb(null, Date.now() + extname(file.originalname))
        }
    })
};

@ApiBearerAuth()
@Controller('teachers')
export class TeachersController {
    constructor(private readonly teacherservice : TeachersService){}

    @ApiOperation({ summary: `${Roles.admin}, ${Roles.creator}` })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.admin, Roles.creator)
    @Get('all')
    getAllTeacher(@Req() req: AuthRequest) {
        return this.teacherservice.getAllTeachers(req.user);
    }

    @ApiOperation({ summary: `${Roles.admin}, ${Roles.creator}` })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.admin, Roles.creator)
    @Get(':id')
    getTeacherById(@Param('id', ParseIntPipe) id: number, @Req() req: AuthRequest) {
        return this.teacherservice.getTeacherById(id, req.user);
    }

    @ApiOperation({ summary: `${Roles.admin}` })
    @ApiConsumes("multipart/form-data")
    @ApiBody({
        schema:{
            type:"object",
            properties:{
                fullname:{type : "string",example:"Ali"},
                phone:{type : "string",example:"998971234567"},
                email:{type : "string",example:"Ali@gmail.com"},
                role:{type : "string", enum:Object.values(Roles)},
                birth_date:{type : "string",example:"2000-10-10"},
                gender:{type : "string", enum:Object.values(Gender)},
                password:{type : "string",example:"1234567"},
                photo:{type : "string", format:"binary"}
            }
        }
    })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.admin)
    @Post()
    @UseInterceptors(FileInterceptor('photo', photoUpload))
    createTeacher(
        @Body() payload: CreateTeacherDto,
        @Req() req: AuthRequest,
        @UploadedFile() file?: Express.Multer.File,
    ) {
        return this.teacherservice.createTeacher(payload, req.user, file?.filename);
    }

    @ApiOperation({ summary: `${Roles.admin}` })
    @ApiConsumes("multipart/form-data")
    @ApiBody({
        schema:{
            type:"object",
            properties:{
                fullname:{type : "string"},
                phone:{type : "string"},
                email:{type : "string"},
                birth_date:{type : "string",example:"2000-10-10"},
                gender:{type : "string", enum:Object.values(Gender)},
                password:{type : "string"},
                photo:{type : "string", format:"binary"}
            }
        }
    })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.admin)
    @Patch(':id')
    @UseInterceptors(FileInterceptor('photo', photoUpload))
    updateTeacher(
        @Param('id', ParseIntPipe) id: number,
        @Body() payload: UpdateTeacherDto,
        @Req() req: AuthRequest,
        @UploadedFile() file?: Express.Multer.File,
    ) {
        return this.teacherservice.updateTeacher(id, payload, req.user, file?.filename);
    }

    @ApiOperation({ summary: `${Roles.admin}` })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.admin)
    @Delete(':id')
    deleteTeacher(@Param('id', ParseIntPipe) id: number, @Req() req: AuthRequest) {
        return this.teacherservice.deleteTeacher(id, req.user);
    }
}