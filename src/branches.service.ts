import { PrismaService } from '@/core/database/prisma.service';
import { ConflictException, Injectable } from '@nestjs/common';
import { CreateBranchDto } from './modules/branches/dto/create.branches.dto';

@Injectable()
export class BranchesService {
    constructor (private prisma : PrismaService){}

    async getMyBranches(user : { center_id : number}){
        let branches = await this.prisma.branch.findMany({
            where:{
                center_id : user.center_id,
                status : "active"
            }
        })

        return{
            success : true,
            data : branches
        }
    }

    async createBranch(payload : CreateBranchDto, user:{center_id : number}){
        let existBranch = await this.prisma.branch.findFirst({
            where:{
                OR:[
                    {phone:payload.phone},
                    {name:payload.name}
                ]
            }
        })
        if (existBranch) {
            throw new ConflictException("Branch already exists")
        }

        await this.prisma.branch.create({
            data:{
                name:payload.name,
                phone:payload.phone,
                addres:payload.addres,
                center_id: user.center_id
            }
        })

        return{
            success:true,
            message:"Branch created!"
        }
    }
}
