import { PrismaService } from "@/core/database/prisma.service";
import { ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import argon from "argon2";
import { CreateAdminDto } from "./dto/create.admins.dto";
import { UpdateAdminDto } from "./dto/update.admins.dto";
import { Roles, Status } from "../../../generated/prisma/enums";

type AuthUser = {
    id: number;
    role: Roles;
    branch_id: number;
    center_id: number;
};

const adminSelect = {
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
export class AdminsService {
    constructor(private prisma: PrismaService) {}

    private async checkBranch(user: AuthUser, branch_id: number) {
        const existBranch = await this.prisma.branch.findFirst({
            where: { id: branch_id },
        });

        if (!existBranch) {
            throw new NotFoundException("Branch not found with this branchId");
        }

        if (user.role === Roles.admin && user.branch_id !== branch_id) {
            throw new ForbiddenException("You do not have permission to access this branch");
        }

        if (user.role === Roles.creator && existBranch.center_id !== user.center_id) {
            throw new ForbiddenException("You do not have permission to access this branch");
        }
    }

    private async getBranchIds(user: AuthUser) {
        if (user.role === Roles.admin) {
            return [user.branch_id];
        }

        const branches = await this.prisma.branch.findMany({
            where: { center_id: user.center_id },
            select: { id: true },
        });

        return branches.map(branch => branch.id);
    }

    private async findAdmin(id: number, user: AuthUser) {
        const admin = await this.prisma.user.findFirst({
            where: {
                id,
                role: Roles.admin,
                status: Status.active,
                branch_id: { in: await this.getBranchIds(user) },
            },
            select: adminSelect,
        });

        if (!admin) {
            throw new NotFoundException("Admin not found");
        }

        return admin;
    }

    async getAllAdmins(user: AuthUser) {
        const admins = await this.prisma.user.findMany({
            where: {
                role: Roles.admin,
                status: Status.active,
                branch_id: { in: await this.getBranchIds(user) },
            },
            select: adminSelect,
        });

        return { success: true, data: admins };
    }

    async getAdminById(id: number, user: AuthUser) {
        const admin = await this.findAdmin(id, user);

        return { success: true, data: admin };
    }

    async createAdmin(payload: CreateAdminDto, user: AuthUser, filename?: string) {
        await this.checkBranch(user, payload.branch_id);

        await this.prisma.user.create({
            data: {
                fullname: payload.fullname,
                phone: payload.phone,
                email: payload.email,
                role: payload.role,
                birth_date: new Date(payload.birth_date),
                gender: payload.gender,
                password: await argon.hash(payload.password),
                photo: filename ?? null,
                branch_id: payload.branch_id,
            },
        });

        return { success: true, message: "Admin created successfully!" };
    }

    async updateAdmin(id: number, payload: UpdateAdminDto, user: AuthUser, filename?: string) {
        await this.findAdmin(id, user);

        if (payload.branch_id) {
            await this.checkBranch(user, payload.branch_id);
        }

        const conditions = [
            ...(payload.phone ? [{ phone: payload.phone }] : []),
            ...(payload.email ? [{ email: payload.email }] : []),
        ];

        if (conditions.length) {
            const exist = await this.prisma.user.findFirst({
                where: { OR: conditions, id: { not: id } },
            });

            if (exist) {
                throw new ForbiddenException("Phone or email already exists");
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
                branch_id: payload.branch_id || undefined,
                photo: filename,
            },
        });

        return { success: true, message: "Admin updated successfully!" };
    }

    async deleteAdmin(id: number, user: AuthUser) {
        await this.findAdmin(id, user);

        await this.prisma.user.update({
            where: { id },
            data: { status: Status.inactive },
        });

        return { success: true, message: "Admin deleted successfully!" };
    }
}