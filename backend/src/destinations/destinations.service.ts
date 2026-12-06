import { Injectable, HttpException, HttpStatus, OnApplicationBootstrap } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Like, Repository } from 'typeorm';
import { CreateDestinationDto, UpdateDestinationDto } from './dto/destination.dto';
import { DestinationEntity } from './entity/destination.entity';
import { SEED_DESTINATIONS } from './data/seed-destinations';

@Injectable()
export class DestinationsService implements OnApplicationBootstrap {
  constructor(
    @InjectRepository(DestinationEntity)
    private destinationsRepository: Repository<DestinationEntity>,
  ) {}

  async onApplicationBootstrap() {
    const count = await this.destinationsRepository.count();
    if (count === 0) {
      await this.destinationsRepository.save(SEED_DESTINATIONS);
      console.log(`âœ… ${SEED_DESTINATIONS.length} destinations seeded with images`);
      return;
    }

    const destinationsWithMalformedPrices = await this.destinationsRepository.find({
      where: { priceFrom: Like('%Â£%') },
    });
    if (destinationsWithMalformedPrices.length > 0) {
      for (const destination of destinationsWithMalformedPrices) {
        destination.priceFrom = destination.priceFrom.replace(/Â£/g, '£');
      }
      await this.destinationsRepository.save(destinationsWithMalformedPrices);
    }
  }

  async findAll(continent?: string): Promise<DestinationEntity[]> {
    const qb = this.destinationsRepository
      .createQueryBuilder('d')
      .orderBy('d.featured', 'DESC')
      .addOrderBy('d.createdAt', 'DESC');

    if (continent && continent !== 'all') {
      qb.where('d.continent = :continent', { continent });
    }

    return qb.getMany();
  }

  async findPublished(): Promise<DestinationEntity[]> {
    return this.destinationsRepository.find({
      where: { status: 'published' },
      order: { featured: 'DESC', createdAt: 'DESC' },
    });
  }

  async findOne(id: number): Promise<DestinationEntity> {
    const destination = await this.destinationsRepository.findOne({ where: { id } });
    if (!destination) {
      throw new HttpException('Destination not found', HttpStatus.NOT_FOUND);
    }

    return destination;
  }

  async create(dto: CreateDestinationDto, filename?: string): Promise<DestinationEntity> {
    const destination = this.destinationsRepository.create({
      ...dto,
      image: filename || null,
    });

    return this.destinationsRepository.save(destination);
  }

  async update(id: number, dto: UpdateDestinationDto, filename?: string): Promise<DestinationEntity> {
    const destination = await this.findOne(id);
    const updates: any = { ...dto };

    if (filename) updates.image = filename;

    Object.assign(destination, updates);
    return this.destinationsRepository.save(destination);
  }

  async remove(id: number): Promise<void> {
    const destination = await this.findOne(id);
    await this.destinationsRepository.remove(destination);
  }

  async getStats(): Promise<any> {
    const total = await this.destinationsRepository.count();
    const published = await this.destinationsRepository.count({ where: { status: 'published' } });
    const featured = await this.destinationsRepository.count({ where: { featured: true } });

    return { total, published, featured, draft: total - published };
  }
}
