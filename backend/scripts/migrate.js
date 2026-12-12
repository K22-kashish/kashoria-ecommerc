import dotenv from 'dotenv';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pool } from '../src/db.js';

dotenv.config();

const here = path.dirname(fileURLToPath(import.meta.url));
const migrationsDir = path.join(here, '../migrations');

try {
    await pool.query(`
        CREATE TABLE IF NOT EXISTS schema_migrations (
            version VARCHAR(120) PRIMARY KEY,
            applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    `);

    const files = (await fs.readdir(migrationsDir))
        .filter(file => /^\d+.*\.sql$/i.test(file))
        .sort();

    for (const file of files) {
        const [applied] = await pool.query(
            'SELECT version FROM schema_migrations WHERE version = ?',
            [file]
        );

        if (applied.length) {
            console.log(`Skipping ${file}`);
            continue;
        }

        const sql = await fs.readFile(
            path.join(migrationsDir, file),
            'utf8'
        );

        const statements = sql
            .split(';')
            .map(s => s.trim())
            .filter(Boolean);

        const conn = await pool.getConnection();

        try {
            await conn.beginTransaction();

            for (const statement of statements) {
                await conn.query(statement);
            }

            await conn.query(
                'INSERT INTO schema_migrations(version) VALUES(?)',
                [file]
            );

            await conn.commit();

            console.log(`Applied ${file}`);
        } catch (error) {
            await conn.rollback();
            throw error;
        } finally {
            conn.release();
        }
    }

    console.log('KASHORIA migrations complete.');

} catch (error) {
    console.error('Migration failed:', error.message);
    process.exitCode = 1;
} finally {
    await pool.end();
}