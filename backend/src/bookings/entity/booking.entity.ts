import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne } from 'typeorm';
import type { BookingStatus } from '../bookings.service';

@Entity('bookings')
export class BookingEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  destinationTitle: string;

  @Column()
  destinationId: number;

  @Column()
  checkIn: string;

  @Column()
  checkOut: string;

  @Column()
  guests: number;

  @Column({ type: 'varchar', length: 20, default: 'pending' })
  status: BookingStatus;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  totalPrice: number;

  @Column({ default: 'unpaid' })
  paymentStatus: string; // unpaid | paid | refunded

  @Column({ nullable: true, length: 500 })
  paymentIntentId: string;

  @ManyToOne('UserEntity', 'bookings', { onDelete: 'CASCADE' })
  user: any;

  @CreateDateColumn()
  createdAt: Date;
}
