import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ProjectInputDto, ProjectOrderDto } from './project.dto';
import { ProjectResponse, mapProject, mapPublicProject } from './project.mapper';
import { ProjectService } from './project.service';

@Controller('projects')
export class ProjectController {
  constructor(private readonly projectService: ProjectService) {}

  @Get()
  async list(): Promise<ProjectResponse[]> {
    return (await this.projectService.listPublished()).map(mapPublicProject);
  }
}

@Controller('admin/projects')
@UseGuards(JwtAuthGuard)
export class AdminProjectController {
  constructor(private readonly projectService: ProjectService) {}

  @Get()
  async list(): Promise<ProjectResponse[]> {
    return (await this.projectService.listAll()).map(mapProject);
  }

  @Put('order')
  async reorder(@Body() body: ProjectOrderDto): Promise<ProjectResponse[]> {
    return (await this.projectService.reorder(body.ids)).map(mapProject);
  }

  @Get(':id')
  async get(@Param('id', ParseIntPipe) id: number): Promise<ProjectResponse> {
    return mapProject(await this.projectService.getById(id));
  }

  @Post()
  async create(@Body() dto: ProjectInputDto): Promise<ProjectResponse> {
    return mapProject(await this.projectService.create(dto));
  }

  @Put(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ProjectInputDto,
  ): Promise<ProjectResponse> {
    return mapProject(await this.projectService.update(id, dto));
  }

  @Delete(':id')
  @HttpCode(204)
  async remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    await this.projectService.remove(id);
  }

  @Post(':id/case-study')
  async startCaseStudy(@Param('id', ParseIntPipe) id: number): Promise<ProjectResponse> {
    return mapProject(await this.projectService.startCaseStudy(id));
  }
}
