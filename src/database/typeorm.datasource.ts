import 'dotenv/config';
import { DataSource } from 'typeorm';
import { User } from '../modules/user/entities/user.entity';
import { AuthSession } from '../modules/auth/entities/auth-session.entity';
import { MedicalProgram } from '../modules/medical-programs/entities/medical-program.entity';
import { Appointment } from '../modules/appointments/entities/appointment.entity';

const dataSource = new DataSource({
  type: 'postgres',
  host: process.env.POSTGRES_HOST,
  port: Number(process.env.POSTGRES_PORT ?? 5432),
  username: process.env.POSTGRES_USER,
  password: process.env.POSTGRES_PASSWORD,
  database: process.env.POSTGRES_DATABASE,
  entities: [User, AuthSession, MedicalProgram, Appointment],
  migrations: [__dirname + '/migrations/*{.ts,.js}'],
  synchronize: false,
  logging: process.env.POSTGRES_LOGGING === 'true',
});

export default dataSource;
