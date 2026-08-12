import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);

  const port = configService.getOrThrow<number>('PORT');
  const host = configService.getOrThrow<string>('HOST');
  const apiPrefix = configService.getOrThrow<string>('API_PREFIX');
  const corsOrigins = configService
    .getOrThrow<string>('CORS_ORIGINS')
    .split(',')
    .map((origin) => origin.trim()) //bỏ đi khoảng trống
    .filter(Boolean); // bỏ đi những giá trị falsesy

  app.setGlobalPrefix(apiPrefix);
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true, // dùng để ép kiểu
      whitelist: true, //
      forbidNonWhitelisted: true,
      transformOptions: { enableImplicitConversion: false }, // bỏ qua kiểu ép kiểu ngầm định
    }),
  );
  app.enableCors({
    origin: corsOrigins.length > 0 ? corsOrigins : false,
    credentials: true,  // có phép chèn thêm các phương thức
  });

  app.enableShutdownHooks(); // kiểm tra xem có phương thức nào cần ưu tiên tắt trước

  await app.listen(port, () => console.log(`Server: http://${host}:${port}`));
}

bootstrap().catch((err) => {
  console.error('Unable to launch the application.', err);
  process.exit(1);
});
