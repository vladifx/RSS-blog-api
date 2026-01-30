import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from "@nestjs/microservices";
import { KAFKA_CLIENT } from "./kafka.constants";
import { ConfigService } from "@nestjs/config";
import { KafkaProducer } from "./kafka.producer";
import { KafkaConsumer } from "./kafka.consumer";
import { ProcessingModule } from "../processing/processing.module";
import { ArticlesModule } from "../articles/articles.module";

@Module({
  imports: [
    ClientsModule.registerAsync([
      {
        name: KAFKA_CLIENT,
        inject: [ConfigService],
        useFactory: (config: ConfigService) => ({
          transport: Transport.KAFKA,
          options: {
            client: {
              clientId: config.get('KAFKA_CLIENT_ID'),
              brokers: config.get('KAFKA_BROKERS').split(','),
            }
          },
        }),
      },
    ]),
    ArticlesModule,
    ProcessingModule,
  ],
  controllers: [KafkaConsumer],
  providers: [KafkaProducer],
  exports: [KafkaProducer],
})
export class KafkaModule {}
