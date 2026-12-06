import {
  Controller, Get, Post, Put, Delete, Param, Body,
  UseGuards, UseInterceptors, UploadedFile, Query, Res,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { Response } from 'express';
import { join } from 'node:path';
import { DestinationsService } from './destinations.service';
import { CreateDestinationDto, UpdateDestinationDto } from './dto/destination.dto';
import { JwtAuthGuard, AdminGuard } from '../auth/guards/jwt.guard';

const storage = diskStorage({
  destination: (req, file, cb) => cb(null, join(process.cwd(), 'uploads')),
  filename: (req, file, cb) => {
    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
    const uniqueName = `${Date.now()}-${safeName}`;
    cb(null, uniqueName);
  },
});

@Controller('destinations')
export class DestinationsController {
  constructor(private readonly destinationsService: DestinationsService) {}

  // Public routes — static routes MUST come before :param routes
  @Get('all')
  findAll(@Query('continent') continent?: string) {
    return this.destinationsService.findAll(continent);
  }

  @Get('published')
  findPublished() {
    return this.destinationsService.findPublished();
  }

  @Get('stats')
  @UseGuards(JwtAuthGuard, AdminGuard)
  getStats() {
    return this.destinationsService.getStats();
  }

  // Serve uploaded images — MUST be before :id
  @Get('uploads/:filename')
  serveImage(@Param('filename') filename: string, @Res() res: Response) {
    const safeFilename = filename.replace(/[^a-zA-Z0-9._-]/g, '');
    res.sendFile(safeFilename, { root: join(process.cwd(), 'uploads') });
  }

  // Dynamic param route — comes LAST
  @Get(':id')
  findOne(@Param('id') id: number) {
    return this.destinationsService.findOne(id);
  }

  // Admin-only write routes
  @Post('create')
  @UseGuards(JwtAuthGuard, AdminGuard)
  @UseInterceptors(FileInterceptor('image', { storage }))
  create(@Body() dto: CreateDestinationDto, @UploadedFile() file?: Express.Multer.File) {
    return this.destinationsService.create(dto, file?.filename);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard, AdminGuard)
  @UseInterceptors(FileInterceptor('image', { storage }))
  update(
    @Param('id') id: number,
    @Body() dto: UpdateDestinationDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.destinationsService.update(id, dto, file?.filename);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, AdminGuard)
  remove(@Param('id') id: number) {
    return this.destinationsService.remove(id);
  }
}
