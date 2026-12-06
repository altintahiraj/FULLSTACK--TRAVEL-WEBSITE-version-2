import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserEntity } from './entity/user.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(UserEntity)
    private usersRepository: Repository<UserEntity>,
  ) {}

  async findAll(): Promise<any[]> {
    const users = await this.usersRepository.find({ relations: ['bookings'] });
    return users.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      createdAt: u.createdAt,
      bookingsCount: u.bookings?.length || 0,
    }));
  }

  async findOne(id: number): Promise<any> {
    const user = await this.usersRepository.findOne({ where: { id }, relations: ['bookings'] });
    if (!user) throw new HttpException('User not found', HttpStatus.NOT_FOUND);
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
      bookings: user.bookings,
    };
  }

  async remove(id: number): Promise<void> {
    const user = await this.usersRepository.findOne({ where: { id } });
    if (!user) throw new HttpException('User not found', HttpStatus.NOT_FOUND);
    await this.usersRepository.remove(user);
  }

  async getStats(): Promise<any> {
    const total = await this.usersRepository.count();
    const admins = await this.usersRepository.count({ where: { role: 'admin' } });
    return { total, admins, users: total - admins };
  }
}
