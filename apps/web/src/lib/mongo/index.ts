import "server-only";

import { MongoClient } from "mongodb";
export class Mongo {
  private static readonly url = process.env.DB_URL!;

  private static readonly client: MongoClient = new MongoClient(this.url!);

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
