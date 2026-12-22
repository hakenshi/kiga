import "server-only";

import { MongoClient } from "mongodb";
import { env } from "@/lib/env";

export class Mongo {
  private static readonly client: MongoClient = new MongoClient(env.DB_URL);

  public static readonly db = this.client.db();

  public async testConnection() {
    try {
      await Mongo.client.connect();
      await Mongo.client.db().command({ ping: 1 });
      console.log("Pingged ocurred successfully");
      return true;
    } finally {
      await Mongo.client.close();
    }
  }
}
