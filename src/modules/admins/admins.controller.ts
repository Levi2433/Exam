import { BadRequestException, Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Req, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { AdminsService } from './admins.service';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation } from '@nestjs/swagger';
import { Gender, Roles } from '../../../generated/prisma/enums';
import { RolesGuard } from '@/common/decorators/roles';
import { CreateAdminDto } from './dto/create.admins.dto';
import { UpdateAdminDto } from './dto/update.admins.dto';
import { extname, join } from 'path';
import { diskStorage } from 'multer';
import { FileInterceptor } from '@nestjs/platform-express';
import { AuthGuard } from '@/common/guards/auth-guard';
import { RoleGuard } from '@/common/guards/role-guard';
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
@Controller('admins')
export class AdminsController {
    constructor(private readonly adminService : AdminsService ){}

    @ApiOperation({ summary: `${Roles.admin}, ${Roles.creator}` })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.admin, Roles.creator)
    @Get('all')
    getAllAdmins(@Req() req: AuthRequest) {
        return this.adminService.getAllAdmins(req.user);
    }

    @ApiOperation({ summary: `${Roles.admin}, ${Roles.creator}` })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.admin, Roles.creator)
    @Get(':id')
    getAdminById(@Param('id', ParseIntPipe) id: number, @Req() req: AuthRequest) {
        return this.adminService.getAdminById(id, req.user);
    }

    @ApiOperation({ summary: `${Roles.creator}` })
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
                photo:{type : "string", format:"binary"},
                branch_id : { type:"number", example:1}
            }
        }
    })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.creator)
    @Post()
    @UseInterceptors(FileInterceptor('photo', photoUpload))
    createAdmin(
        @Body() payload: CreateAdminDto,
        @Req() req: AuthRequest,
        @UploadedFile() file: Express.Multer.File,
    ) {
        if (!file) {
            throw new BadRequestException("Photo is required");
        }

        return this.adminService.createAdmin(payload, req.user, file.filename);
    }

    @ApiOperation({ summary: `${Roles.creator}` })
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
                photo:{type : "string", format:"binary"},
                branch_id : { type:"number"}
            }
        }
    })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.creator)
    @Patch(':id')
    @UseInterceptors(FileInterceptor('photo', photoUpload))
    updateAdmin(
        @Param('id', ParseIntPipe) id: number,
        @Body() payload: UpdateAdminDto,
        @Req() req: AuthRequest,
        @UploadedFile() file?: Express.Multer.File,
    ) {
        return this.adminService.updateAdmin(id, payload, req.user, file?.filename);
    }

    @ApiOperation({ summary: `${Roles.creator}` })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.creator)
    @Delete(':id')
    deleteAdmin(@Param('id', ParseIntPipe) id: number, @Req() req: AuthRequest) {
        return this.adminService.deleteAdmin(id, req.user);
    }
}