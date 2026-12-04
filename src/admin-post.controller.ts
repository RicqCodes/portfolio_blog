import { Controller, Get, Param, ParseIntPipe, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from './auth/guards/jwt-auth.guard';
import { AdminPostQueryDto } from './dto/admin-list-query.dto';
import { BlogPostResponseDto, PaginatedBlogPostSummaryDto } from './dto/post-response.dto';
import { mapBlogPostToResponse, mapBlogPostToSummary } from './post.mapper';
import { PostService } from './post.service';

/** Drafts and case studies included; the public /posts routes only show published Logbook posts. */
@Controller('admin/posts')
@UseGuards(JwtAuthGuard)
export class AdminPostController {
  constructor(private readonly postService: PostService) {}

  @Get()
  async list(@Query() query: AdminPostQueryDto): Promise<PaginatedBlogPostSummaryDto> {
    const { page, limit, status, kind } = query;
    const { items, total } = await this.postService.getAllBlogPosts(page, limit, { status, kind });
    return { items: items.map(mapBlogPostToSummary), total, page, limit };
  }

  @Get(':id')
  async get(@Param('id', ParseIntPipe) id: number): Promise<BlogPostResponseDto> {
    return mapBlogPostToResponse(await this.postService.getBlogPostById(id));
  }
}
