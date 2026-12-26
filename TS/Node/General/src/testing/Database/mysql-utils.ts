import mysql from 'mysql2/promise';

export function rejectSpecificQuery(connection: mysql.Connection, querySubstring: string) {
  const execute = connection.execute.bind(connection);
  jest.spyOn(connection, 'execute').mockImplementation((sql: any, ...args: any[]) => {
    if (String(sql).includes(querySubstring)) {
      return Promise.reject(new Error('audit failed'));
    }
    return (execute as any)(sql, ...args);
  });
}