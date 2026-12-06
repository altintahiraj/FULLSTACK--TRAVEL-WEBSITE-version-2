import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('destinations')
export class DestinationEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  title: string;

  @Column()
  location: string;

  @Column()
  continent: string; // europe | asia | africa

  @Column({ default: 3 })
  nights: number;

  @Column({ default: '€399' })
  priceFrom: string;

  @Column({ nullable: true })
  image: string; // filename stored in /uploads

  @Column({ type: 'decimal', precision: 3, scale: 1, default: 4.5 })
  rating: number;

  @Column({ default: 'published' })
  status: string; // published | draft

  @Column({ default: false })
  featured: boolean;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ nullable: true })
  highlights: string; // comma separated

  @CreateDateColumn()
  createdAt: Date;
}
