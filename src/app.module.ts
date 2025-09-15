// src/app.module.ts
import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { AppController } from "./app.controller";
import { AppService } from "./app.service";
import { AuthModule } from "./modules/auth/auth.module";
import { UsersModule } from "./modules/user/user.module";
import Redis from "ioredis";
// Import your entities here
// import { User } from './user/user.entity';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: "postgres",
      host: "localhost", // or your PostgreSQL host
      port: 5432,
      username: "postgres",
      password: "123456",
      database: "auction_db",
      entities: [__dirname + "/**/*.entity{.ts,.js}"], // Adjust this path to your entities
      synchronize: false, // Set to false in production,
      migrations: ["src/migrations/*-migration.ts"],
      migrationsRun: false,
      logging: true,
    }),
    AuthModule,
    UsersModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: "REDIS_CLIENT",
      useFactory: () => {
        return new Redis({
          host: "localhost",
          port: 6379,
        });
      },
    },
  ],
  exports: ["REDIS_CLIENT"],
})
export class AppModule {}
