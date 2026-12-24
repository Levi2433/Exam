import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { EmailModule } from './common/email/email.module';
import { CentersModule } from './modules/centers/centers.module';
import { CreatorsModule } from './modules/creators/creators.module';
import { PrismaModule } from './core/database/prisma.module';
import { AuthModule } from './modules/auth/auth.module';
import { RedisModule } from './common/redis/redis.module';
import { SeederModule } from './core/seed/seeder.module';
import { BranchesModule } from './modules/branches/branches.module';
import { CoursesModule } from './modules/courses/courses.module';
import { RoomsModule } from './modules/rooms/rooms.module';
import { AdminsModule } from './modules/admins/admins.module';
import { TeachersModule } from './modules/teacher/teachers.module';
import { GroupsModule } from './modules/groups/groups.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true}),
    AuthModule,
    PrismaModule,
    EmailModule,
    CentersModule,
    CreatorsModule,
    RedisModule,
    SeederModule,
    BranchesModule,
    CoursesModule,
    RoomsModule,
    AdminsModule,
    TeachersModule,
    GroupsModule
  ],
  
})
export class AppModule {}
