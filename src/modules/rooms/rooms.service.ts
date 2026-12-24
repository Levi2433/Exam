import { PrismaService } from '@/core/database/prisma.service';
import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateRoomDto } from './dto/rooms.dto';
import { UpdateRoomDto } from './dto/update.dto';
import { Roles, Status } from '../../../generated/prisma/enums';

type AuthUser = {
    branch_id: number;
    center_id: number;
    role: Roles;
};

@Injectable()
export class RoomsService {
    constructor(private prisma : PrismaService){ }

    private async checkBranch (user : AuthUser, branch_id : number){
        let existBranch = await this.prisma.branch.findFirst({
            where:{
                id : branch_id
            }
        })

        if (!existBranch) {
            throw new NotFoundException("Branch not found with this branchId")
        }

        if(user.role == Roles.admin && user.branch_id != branch_id){
            throw new ForbiddenException("You have'nt permission to this branch")
        }

        if (user.role == Roles.creator) {
            let existBranches = await this.prisma.branch.findMany({
                where:{
                    center_id : user.center_id
                },
                select:{
                    id : true
                }
            })

            let branchIds = existBranches.map(branch => branch.id)

            if (!branchIds.includes(branch_id)) {
                throw new ForbiddenException("You can not create course to this branch")
            }
        }
    }

    private async findRoom(id: number, user: AuthUser){
        let room = await this.prisma.room.findFirst({
            where:{
                id,
                status:Status.active
            }
        })

        if (!room) {
            throw new NotFoundException("Room not found")
        }

        await this.checkBranch(user, room.branch_id)

        return room
    }

    async getAllRooms(user: AuthUser){
        let rooms = await this.prisma.room.findMany({
            where:{
                branch_id:user.branch_id,
                status:Status.active
            },
            select:{
                id:true,
                name:true,
                capacity:true
            }
        })

        return{
            success: true,
            data:rooms
        }
    }

    async getRoomById(id: number, user: AuthUser){
        let room = await this.findRoom(id, user)

        return{
            success: true,
            data:{
                id:room.id,
                name:room.name,
                capacity:room.capacity
            }
        }
    }

    async createRoom(payload : CreateRoomDto, user: AuthUser){
        let existBranch = await this.prisma.branch.findFirst({
            where:{
                id:payload.branch_id
            }
        })

        if (!existBranch) {
            throw new NotFoundException("Branch not found with this branch_id")
        }

        await this.checkBranch(user, payload.branch_id)

        let existRoom = await this.prisma.room.findFirst({
            where:{
                name:payload.name,
                branch_id:payload.branch_id
            }
        })

        if (existRoom) {
            throw new ForbiddenException("Room already exist with this name")
        }

        await this.prisma.room.create({
            data:{
                name:payload.name,
                branch_id:payload.branch_id,
                capacity:payload.capacity
            }
        })

        return{
            success: true,
            message: "Room created successfully"
        }
    }

    async updateRoom(id: number, payload: UpdateRoomDto, user: AuthUser){
        let room = await this.findRoom(id, user)

        if (payload.name) {
            let existRoom = await this.prisma.room.findFirst({
                where:{
                    name:payload.name,
                    branch_id:room.branch_id,
                    id:{ not: id }
                }
            })

            if (existRoom) {
                throw new ForbiddenException("Room already exist with this name")
            }
        }

        await this.prisma.room.update({
            where:{ id },
            data:{
                name:payload.name,
                capacity:payload.capacity
            }
        })

        return{
            success: true,
            message: "Room updated successfully"
        }
    }

    async deleteRoom(id: number, user: AuthUser){
        await this.findRoom(id, user)

        await this.prisma.room.update({
            where:{ id },
            data:{ status:Status.inactive }
        })

        return{
            success: true,
            message: "Room deleted successfully"
        }
    }
}