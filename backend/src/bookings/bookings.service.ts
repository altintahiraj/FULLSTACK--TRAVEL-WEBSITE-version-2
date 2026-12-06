import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BookingEntity } from './entity/booking.entity';
import { CreateBookingDto, CreatePaymentIntentDto } from './dto/booking.dto';

export const BOOKING_STATUSES = ['pending', 'confirmed', 'cancelled'] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];

let stripe: any = null;
try {
  const Stripe = require('stripe');
  const key = process.env.STRIPE_SECRET_KEY;
  if (key && key.startsWith('sk_')) {
    stripe = new Stripe(key, { apiVersion: '2023-10-16' });
  }
} catch {
  // Stripe is optional. Payment endpoints return 503 when it is not configured.
}

@Injectable()
export class BookingsService {
  constructor(
    @InjectRepository(BookingEntity)
    private bookingsRepository: Repository<BookingEntity>,
  ) {}

  async create(dto: CreateBookingDto, userId: number): Promise<BookingEntity> {
    const booking = this.bookingsRepository.create({
      ...dto,
      user: { id: userId } as any,
      status: dto.paymentIntentId ? 'confirmed' : 'pending',
      paymentStatus: dto.paymentIntentId ? 'paid' : 'unpaid',
    });

    return this.bookingsRepository.save(booking);
  }

  async createPaymentIntent(dto: CreatePaymentIntentDto, userId: number): Promise<any> {
    if (!stripe) {
      throw new HttpException(
        'Payment not configured. Please add STRIPE_SECRET_KEY to backend/.env',
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(dto.amount * 100),
      currency: 'gbp',
      metadata: {
        destinationTitle: dto.destinationTitle,
        userId: String(userId),
        checkIn: dto.checkIn,
        checkOut: dto.checkOut,
        guests: String(dto.guests),
      },
    });

    const booking = this.bookingsRepository.create({
      destinationTitle: dto.destinationTitle,
      destinationId: dto.destinationId,
      checkIn: dto.checkIn,
      checkOut: dto.checkOut,
      guests: dto.guests,
      totalPrice: dto.amount,
      paymentIntentId: paymentIntent.id,
      status: 'pending',
      paymentStatus: 'unpaid',
      user: { id: userId } as any,
    });
    const saved = await this.bookingsRepository.save(booking);

    return {
      clientSecret: paymentIntent.client_secret,
      bookingId: saved.id,
    };
  }

  async confirmPayment(paymentIntentId: string, userId: number): Promise<BookingEntity> {
    if (!stripe) {
      throw new HttpException('Payment not configured', HttpStatus.SERVICE_UNAVAILABLE);
    }

    const pi = await stripe.paymentIntents.retrieve(paymentIntentId);
    if (pi.status !== 'succeeded') {
      throw new HttpException('Payment not completed', HttpStatus.BAD_REQUEST);
    }

    const booking = await this.bookingsRepository.findOne({
      where: { paymentIntentId, user: { id: userId } },
    });
    if (!booking) throw new HttpException('Booking not found', HttpStatus.NOT_FOUND);

    booking.status = 'confirmed';
    booking.paymentStatus = 'paid';
    return this.bookingsRepository.save(booking);
  }

  async findMyBookings(userId: number): Promise<BookingEntity[]> {
    return this.bookingsRepository.find({
      where: { user: { id: userId } },
      order: { createdAt: 'DESC' },
    });
  }

  async findAll(): Promise<BookingEntity[]> {
    return this.bookingsRepository.find({
      relations: ['user'],
      order: { createdAt: 'DESC' },
    });
  }

  async updateStatus(id: number, status: string): Promise<BookingEntity> {
    const booking = await this.bookingsRepository.findOne({
      where: { id },
      relations: ['user'],
    });
    if (!booking) throw new HttpException('Booking not found', HttpStatus.NOT_FOUND);

    booking.status = this.normalizeStatus(status);
    return this.bookingsRepository.save(booking);
  }

  async remove(id: number, requester: { id: number; role: string }): Promise<void> {
    const booking = await this.bookingsRepository.findOne({
      where: { id },
      relations: ['user'],
    });
    if (!booking) throw new HttpException('Booking not found', HttpStatus.NOT_FOUND);

    const isOwner = Number(booking.user?.id) === Number(requester.id);
    const isAdmin = requester.role === 'admin';
    if (!isOwner && !isAdmin) {
      throw new HttpException('You cannot delete this booking', HttpStatus.FORBIDDEN);
    }

    await this.bookingsRepository.remove(booking);
  }

  async getStats(): Promise<any> {
    const total = await this.bookingsRepository.count();
    const pending = await this.bookingsRepository.count({ where: { status: 'pending' } });
    const confirmed = await this.bookingsRepository.count({ where: { status: 'confirmed' } });
    const paid = await this.bookingsRepository.count({ where: { paymentStatus: 'paid' } });
    const recent = await this.bookingsRepository.find({
      relations: ['user'],
      order: { createdAt: 'DESC' },
      take: 6,
    });

    return { total, pending, confirmed, paid, cancelled: total - pending - confirmed, recent };
  }

  private normalizeStatus(status: string): BookingStatus {
    const normalized = String(status || '').trim().toLowerCase();
    if (!BOOKING_STATUSES.includes(normalized as BookingStatus)) {
      throw new HttpException(
        `Invalid booking status. Use one of: ${BOOKING_STATUSES.join(', ')}`,
        HttpStatus.BAD_REQUEST,
      );
    }

    return normalized as BookingStatus;
  }
}
