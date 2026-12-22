import { Injectable, NotFoundException } from '@nestjs/common';
import { SendOtpDto } from './dto/send-otp.dto';
import { EmailService } from '../../common/email/email.service';
import { RedisService } from '@/common/redis/redis.service';
import { LoginDto } from './dto/login.dto';
import { PrismaService } from '@/core/database/prisma.service';
import argon from "argon2"
import { JwtService } from '@nestjs/jwt';
import { Roles } from '../../../generated/prisma/enums';

@Injectable()
export class AuthService {

    constructor (
        private emailService : EmailService,
        private redisService : RedisService,
        private prisma : PrismaService,
        private jwtService : JwtService
    ){}

    async login(payload : LoginDto){
        let existUser = await this.prisma.user.findFirst({
            where:{
                phone:payload.phone
            }
        })

        if (!existUser) {
            let existCreator = await this.prisma.creator.findFirst({
                where:{
                    phone:payload.phone
                }
            })
            if (!existCreator) {
                throw new NotFoundException("User not found")
            }

            if (!await argon.verify(existCreator.password,payload.password)) {
                throw new NotFoundException("User not found")
            }

            return{
                success: true,
                message: "User log in",
                role:Roles.creator,
                accessToken : this.jwtService.sign({id:existCreator.id,role:Roles.creator, center_id: existCreator.center_id },{secret:process.env.JWT_SECRET}),
                refreshToken : this.jwtService.sign({id:existCreator.id,role:Roles.creator, center_id: existCreator.center_id },{secret:process.env.JWT_SECRET})
            }
        }

        if (!await argon.verify(existUser.password,payload.password)) {
            throw new NotFoundException("User not found")
        }

        return{
            success: true,
            message: "User log in",
            role:existUser.role,
            accessToken : this.jwtService.sign({id:existUser.id,role:existUser.role, branch_id : existUser.branch_id},{secret:process.env.JWT_SECRET}),
            refreshToken : this.jwtService.sign({id:existUser.id,role:existUser.role, branch_id : existUser.branch_id},{secret:process.env.JWT_SECRET})

        }
    }

    async sendOtp(payload : SendOtpDto){
        let generateOtp = Math.floor(Math.random() * 100000)
        this.emailService.sendEmail(payload.email,generateOtp)

        this.redisService.set(payload.email,generateOtp)

        return{
            success: true,
            message: `Send otp to this ${payload.email}`
        }
    }
}
