import {
    BadRequestException,
    ConflictException,
    Injectable,
    NotFoundException
} from '@nestjs/common';
import { PrismaService } from '../../core/database/prisma.service';
import { CreateCreatorDto } from './dto/create.creator.dto';
import { UpdateCreatorDto } from './dto/update.creator.dto';
import { RedisService } from '@/common/redis/redis.service';
import { Status } from '../../../generated/prisma/enums';
import argon from "argon2"

// parol hech qachon javobga chiqmaydi
const creatorSelect = {
    id: true,
    fullname: true,
    phone: true,
    email: true,
    center_id: true,
    status: true,
    created_at: true,
    updated_at: true
}

@Injectable()
export class CreatorsService {
    constructor(
        private prisma: PrismaService,
        private redisService: RedisService
    ) {}

    private async findOrFail(id: number) {
        const creator = await this.prisma.creator.findUnique({
            where: { id },
            select: creatorSelect
        })

        if (!creator) {
            throw new NotFoundException("Creator not found")
        }

        return creator
    }

    private async checkCenter(center_id: number) {
        const center = await this.prisma.center.findUnique({
            where: { id: center_id }
        })

        if (!center) {
            throw new NotFoundException("Center not found")
        }
    }

    private async checkUnique(
        data: { phone?: string; email?: string },
        excludeId?: number
    ) {
        const conditions = [
            ...(data.phone ? [{ phone: data.phone }] : []),
            ...(data.email ? [{ email: data.email }] : [])
        ]

        if (!conditions.length) return

        const exist = await this.prisma.creator.findFirst({
            where: {
                OR: conditions,
                ...(excludeId ? { id: { not: excludeId } } : {})
            }
        })

        if (exist) {
            throw new ConflictException("Phone or email already exist")
        }
    }

    async getAllCreators() {
        const creators = await this.prisma.creator.findMany({
            select: creatorSelect,
            orderBy: { created_at: "desc" }
        })

        return { success: true, data: creators }
    }

    async getOneCreator(id: number) {
        const creator = await this.findOrFail(id)

        return { success: true, data: creator }
    }

    async createCreator(payload: CreateCreatorDto) {
        const existOtp = await this.redisService.get(payload.email)

        if (existOtp === null || existOtp !== String(payload.otp)) {
            throw new BadRequestException("Otp code wrong")
        }

        await this.checkCenter(payload.center_id)
        await this.checkUnique({ phone: payload.phone, email: payload.email })

        const hashPassword = await argon.hash(payload.password)

        await this.prisma.creator.create({
            data: {
                fullname: payload.fullname,
                phone: payload.phone,
                email: payload.email,
                password: hashPassword,
                center_id: payload.center_id
            }
        })

        await this.redisService.del(payload.email)

        return { success: true, message: "User created" }
    }

    async updateCreator(id: number, payload: UpdateCreatorDto) {
        await this.findOrFail(id)

        if (payload.center_id) {
            await this.checkCenter(payload.center_id)
        }

        await this.checkUnique(
            { phone: payload.phone, email: payload.email },
            id
        )

        const data = { ...payload }

        if (payload.password) {
            data.password = await argon.hash(payload.password)
        }

        await this.prisma.creator.update({
            where: { id },
            data
        })

        return { success: true, message: "Creator updated" }
    }

    // o'chirilmaydi, faqat statusi inactive bo'ladi
    async deleteCreator(id: number) {
        const creator = await this.findOrFail(id)

        if (creator.status === Status.inactive) {
            throw new ConflictException("Creator already inactive")
        }

        await this.prisma.creator.update({
            where: { id },
            data: { status: Status.inactive }
        })

        return { success: true, message: "Creator deactivated" }
    }
}