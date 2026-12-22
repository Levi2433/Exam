import { PrismaService } from '@/core/database/prisma.service';
import {
    ConflictException,
    ForbiddenException,
    Injectable,
    NotFoundException
} from '@nestjs/common';
import { CreateBranchDto } from './dto/create.branches.dto';
import { UpdateBranchDto } from './dto/update.branches.dto';
import { Roles, Status } from '../../../generated/prisma/enums';

type JwtUser = { center_id: number; branch_id?: number; role?: Roles };

@Injectable()
export class BranchesService {
    constructor(private prisma: PrismaService) {}

    // faqat o'z markazidagi filialni topadi
    private async findOrFail(id: number, user: JwtUser) {
        const branch = await this.prisma.branch.findFirst({
            where: { id, center_id: user.center_id }
        });

        if (!branch) {
            throw new NotFoundException('Branch not found');
        }

        return branch;
    }

    private async checkUnique(
        data: { name?: string; phone?: string },
        excludeId?: number
    ) {
        const conditions = [
            ...(data.name ? [{ name: data.name }] : []),
            ...(data.phone ? [{ phone: data.phone }] : [])
        ];

        if (!conditions.length) return;

        const exist = await this.prisma.branch.findFirst({
            where: {
                OR: conditions,
                ...(excludeId ? { id: { not: excludeId } } : {})
            }
        });

        if (exist) {
            throw new ConflictException('Branch already exists');
        }
    }

    async getMyBranches(user: JwtUser) {
        const branches = await this.prisma.branch.findMany({
            where: {
                center_id: user.center_id,
                status: Status.active
            }
        });

        return { success: true, data: branches };
    }

    async getOneBranch(id: number, user: JwtUser) {
        const branch = await this.findOrFail(id, user);

        // admin faqat o'z filialini ko'ra oladi
        if (user.role === Roles.admin && user.branch_id !== id) {
            throw new ForbiddenException("You have'nt permission to this branch");
        }

        return { success: true, data: branch };
    }

    async createBranch(payload: CreateBranchDto, user: JwtUser) {
        await this.checkUnique({ name: payload.name, phone: payload.phone });

        await this.prisma.branch.create({
            data: {
                name: payload.name,
                phone: payload.phone,
                addres: payload.addres,
                center_id: user.center_id
            }
        });

        return { success: true, message: 'Branch created!' };
    }

    async updateBranch(id: number, payload: UpdateBranchDto, user: JwtUser) {
        await this.findOrFail(id, user);

        await this.checkUnique(
            { name: payload.name, phone: payload.phone },
            id
        );

        // center_id ataylab olinmaydi: filial boshqa markazga ko'chib ketmasin
        await this.prisma.branch.update({
            where: { id },
            data: {
                name: payload.name,
                phone: payload.phone,
                addres: payload.addres,
                status: payload.status
            }
        });

        return { success: true, message: 'Branch updated!' };
    }


    async deleteBranch(id: number, user: JwtUser) {
        const branch = await this.findOrFail(id, user);

        if (branch.status === Status.inactive) {
            throw new ConflictException('Branch already inactive');
        }

        await this.prisma.branch.update({
            where: { id },
            data: { status: Status.inactive }
        });

        return { success: true, message: 'Branch deactivated!' };
    }
}