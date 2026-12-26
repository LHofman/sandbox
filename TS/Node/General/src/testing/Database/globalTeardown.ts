export default async function globalTeardown() {
  await (globalThis as any).__MYSQL_DB__?.stop();
}
