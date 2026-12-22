import { MongoClient } from "mongodb";

export default async function teardown() {
  const client = new MongoClient("mongodb://127.0.0.1:27017/kiga_e2e");
  await client.db().dropDatabase();
  await client.close();
}
