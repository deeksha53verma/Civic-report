import { Pool } from 'pg';

let pool: Pool;

export const connectDB = async (): Promise<void> => {
  try {
    const databaseUrl = process.env.DATABASE_URL || 
      `postgresql://${process.env.DB_USER || 'username'}:${process.env.DB_PASSWORD || 'password'}@${process.env.DB_HOST || 'localhost'}:${process.env.DB_PORT || '5432'}/${process.env.DB_NAME || 'civic_reporter'}`;
    
    pool = new Pool({
      connectionString: databaseUrl,
      ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
    });

    // Test the connection
    const client = await pool.connect();
    console.log(`PostgreSQL Connected: ${process.env.DB_HOST || 'localhost'}:${process.env.DB_PORT || '5432'}`);
    client.release();

    // Handle connection events
    pool.on('error', (err) => {
      console.error('PostgreSQL connection error:', err);
    });

    // Graceful shutdown
    process.on('SIGINT', async () => {
      await pool.end();
      console.log('PostgreSQL connection closed through app termination');
      process.exit(0);
    });

  } catch (error) {
    console.error('Database connection error:', error);
    process.exit(1);
  }
};

export const disconnectDB = async (): Promise<void> => {
  try {
    if (pool) {
      await pool.end();
      console.log('PostgreSQL connection closed');
    }
  } catch (error) {
    console.error('Error closing database connection:', error);
  }
};

export const getPool = (): Pool => {
  if (!pool) {
    throw new Error('Database not connected. Call connectDB() first.');
  }
  return pool;
};