import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, OneToMany } from 'typeorm';

@Entity('users')
export class UserEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column({ unique: true })
  email: string;

  @Column()
  password: string;

  @Column({ default: 'user' })
  role: string; // 'user' | 'admin'

  @CreateDateColumn()
  createdAt: Date;

  @Column({ default: false })
  emailVerified: boolean;

  @Column({ nullable: true })
  verificationCode: string;

  @Column({ nullable: true, type: 'datetime' })
  verificationCodeExpiresAt: Date;

  @Column({ nullable: true })
  resetPasswordCode: string;

  @Column({ nullable: true, type: 'datetime' })
  resetPasswordCodeExpiresAt: Date;

  @OneToMany('BookingEntity', 'user')
  bookings: any[];
}
