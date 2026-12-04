import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BlogPost } from '../entity/post.entity';
import { Project } from '../entity/project.entity';
import { AdminProjectController, ProjectController } from './project.controller';
import { ProjectService } from './project.service';

@Module({
  imports: [TypeOrmModule.forFeature([Project, BlogPost])],
  controllers: [ProjectController, AdminProjectController],
  providers: [ProjectService],
})
export class ProjectModule {}
