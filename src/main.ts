import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { MicroserviceOptions, Transport } from "@nestjs/microservices";
import { ConfigService } from "@nestjs/config";

async function bootstrap() {
  const PORT = process.env.PORT || 3000;
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);

  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.KAFKA,
    options: {
      client: {
        clientId: config.getOrThrow('KAFKA_CLIENT_ID'),
        brokers: config.getOrThrow('KAFKA_BROKERS').split(','),
      },
      consumer: {
        groupId: config.getOrThrow('KAFKA_GROUP_ID'),
      },
    },
  });

  app.getHttpAdapter().getInstance().set('trust proxy', 1);

  await app.startAllMicroservices();
  await app.listen(PORT, () => console.log(`Listening on port ${PORT}`));
}
bootstrap();