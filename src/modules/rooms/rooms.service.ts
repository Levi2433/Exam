import { PrismaService } from '@/core/database/prisma.service';
import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateRoomDto } from './dto/rooms.dto';
import { Roles, Status } from '../../../generated/prisma/enums';

@Injectable()
export class RoomsService {
    constructor(private prisma : PrismaService){ }

    private async checkBranch (user : {branch_id:number,center_id : number, role : Roles},branch_id : number){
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

    async getRooms(branchId:number, user:{
        branch_id: number;
        center_id: number;
        role: Roles;
    }){
        await this.checkBranch(user, branchId)

        let rooms = await this.prisma.room.findMany({
            where:{
                branch_id:branchId,
                status:Status.active
            },select:{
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

    async createRoom(payload : CreateRoomDto, user: { branch_id: number, center_id: number, role: Roles}){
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
}
