import { Logger, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AuthenticationModule } from './modules/authentication/authentication.module.js';
import { DemoModule } from './modules/demo/demo.module.js';
import { ProductsModule } from './modules/product/products.module.js';

@Module({
  imports: [
    // Env Config
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: `.env.${process.env.NODE_ENV ?? 'development'}`,
    }),

    // Database Config
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        uri: config.getOrThrow<string>('DB_URI'),
        onConnectionCreate: (connection) => {
          connection.on('connected', () =>
            Logger.log('Database Connected', 'Mongoose'),
          );
        },
      }),
    }),

    // Feature Modules
    AuthenticationModule,
    ProductsModule,
    DemoModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
