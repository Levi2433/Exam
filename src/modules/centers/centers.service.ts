import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateCenterDto } from './dto/create.center.dto';
import { UpdateCenterDto } from './dto/update.center.dto';
import { PrismaService } from '../../core/database/prisma.service';

@Injectable()
export class CentersService {
    constructor(private prisma: PrismaService) {}

    private async findOrFail(id: number) {
        const center = await this.prisma.center.findUnique({ where: { id } })

        if (!center) {
            throw new NotFoundException("Center not found")
        }

        return center
    }

    async getAllCenters() {
        const centers = await this.prisma.center.findMany()

        return { success: true, data: centers }
    }

    async getOneCenter(id: number) {
        const center = await this.findOrFail(id)

        return { success: true, data: center }
    }

    async createCenter(payload: CreateCenterDto) {
        const existCenter = await this.prisma.center.findFirst({
            where: { name: payload.name }
        })

        if (existCenter) {
            throw new ConflictException("Center name already exist")
        }

        await this.prisma.center.create({ data: payload })

        return { success: true, message: "Center created" }
    }

    async updateCenter(id: number, payload: UpdateCenterDto) {
        await this.findOrFail(id)

        if (payload.name) {
            const exist = await this.prisma.center.findFirst({
                where: { name: payload.name, id: { not: id } }
            })

            if (exist) {
                throw new ConflictException("Center name already exist")
            }
        }

        await this.prisma.center.update({
            where: { id },
            data: payload
        })

        return { success: true, message: "Center updated" }
    }

    async deleteCenter(id: number) {
        await this.findOrFail(id)

        const [branches, creators] = await Promise.all([
            this.prisma.branch.count({ where: { center_id: id } }),
            this.prisma.creator.count({ where: { center_id: id } })
        ])

        if (branches || creators) {
            throw new ConflictException(
                "Center has branches or creators, delete them first"
            )
        }

        await this.prisma.center.delete({ where: { id } })

        return { success: true, message: "Center deleted" }
    }
}