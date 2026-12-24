import { PrismaService } from '@/core/database/prisma.service';
import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateTeacherDto } from './dto/create.teachers.dto';
import { UpdateTeacherDto } from './dto/update.teachers.dto';
import argon from "argon2"
import { Roles, Status } from '../../../generated/prisma/enums';

type AuthUser = {
    id: number;
    role: Roles;
    branch_id: number;
    center_id: number;
};

const teacherSelect = {
    id: true,
    fullname: true,
    phone: true,
    email: true,
    birth_date: true,
    gender: true,
    photo: true,
    branch_id: true,
};

@Injectable()
export class TeachersService {
    constructor(private prisma : PrismaService){}

    private async getBranchIds(user: AuthUser) {
        if (user.role === Roles.admin) {
            return [user.branch_id]
        }

        const branches = await this.prisma.branch.findMany({
            where: { center_id: user.center_id },
            select: { id: true }
        })

        return branches.map(branch => branch.id)
    }

    private async findTeacher(id: number, user: AuthUser) {
        const teacher = await this.prisma.user.findFirst({
            where: {
                id,
                role: Roles.teacher,
                status: Status.active,
                branch_id: { in: await this.getBranchIds(user) }
            },
            select: teacherSelect
        })

        if (!teacher) {
            throw new NotFoundException("Teacher not found")
        }

        return teacher
    }

    async getAllTeachers(user: AuthUser) {
        const teachers = await this.prisma.user.findMany({
            where: {
                role: Roles.teacher,
                status: Status.active,
                branch_id: { in: await this.getBranchIds(user) }
            },
            select: teacherSelect
        })

        return { success: true, data: teachers }
    }

    async getTeacherById(id: number, user: AuthUser) {
        const teacher = await this.findTeacher(id, user)

        return { success: true, data: teacher }
    }

    async createTeacher(payload: CreateTeacherDto, user: AuthUser, filename?: string) {
        await this.prisma.user.create({
            data: {
                fullname:payload.fullname,
                phone:payload.phone,
                email:payload.email,
                role:payload.role,
                birth_date : new Date(payload.birth_date),
                gender:payload.gender,
                password : await argon.hash(payload.password),
                photo: filename ?? null,
                branch_id: user.branch_id
            }
        })

        return { success: true, message: "Teacher created!" }
    }

    async updateTeacher(id: number, payload: UpdateTeacherDto, user: AuthUser, filename?: string) {
        await this.findTeacher(id, user)

        const conditions = [
            ...(payload.phone ? [{ phone: payload.phone }] : []),
            ...(payload.email ? [{ email: payload.email }] : []),
        ]

        if (conditions.length) {
            const exist = await this.prisma.user.findFirst({
                where: { OR: conditions, id: { not: id } }
            })

            if (exist) {
                throw new ForbiddenException("Phone or email already exists")
            }
        }

        await this.prisma.user.update({
            where: { id },
            data: {
                fullname: payload.fullname || undefined,
                phone: payload.phone || undefined,
                email: payload.email || undefined,
                gender: payload.gender || undefined,
                birth_date: payload.birth_date ? new Date(payload.birth_date) : undefined,
                password: payload.password ? await argon.hash(payload.password) : undefined,
                photo: filename
            }
        })

        return { success: true, message: "Teacher updated!" }
    }

    async deleteTeacher(id: number, user: AuthUser) {
        await this.findTeacher(id, user)

        await this.prisma.user.update({
            where: { id },
            data: { status: Status.inactive }
        })

        return { success: true, message: "Teacher deleted!" }
    }
}