import {
  Injectable,
  OnApplicationShutdown,
  OnModuleInit,
} from '@nestjs/common';
import { Kafka } from 'kafkajs';

@Injectable()
export class ProducerService implements OnModuleInit, OnApplicationShutdown {
  private readonly kafka = new Kafka({
    brokers: ['localhost:9092'],
  });

  private readonly producer = this.kafka.producer();

  async onModuleInit() {
    try {
      await this.producer.connect();
      console.log('Kafka producer connected');
    } catch (error) {
      console.warn(
        'Kafka connection failed (optional service):',
        error.message,
      );
    }
  }

  async produce(record: any) {
    try {
      await this.producer.send(record);
    } catch (error) {
      console.warn('Failed to send Kafka message:', error.message);
    }
  }

  async onApplicationShutdown(_signal?: string) {
    try {
      await this.producer.disconnect();
    } catch (error) {
      console.warn('Failed to disconnect Kafka producer:', error.message);
    }
  }
}
