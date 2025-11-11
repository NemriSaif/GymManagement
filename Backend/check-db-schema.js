const { Client } = require('pg');

const client = new Client({
  host: 'localhost',
  port: 5432,
  database: 'stage_db',
  user: 'postgres',
  password: 'nemri'
});

async function checkTables() {
  try {
    await client.connect();
    console.log('Connected to database');

    // Check if invitation_tokens table exists
    const result = await client.query(`
      SELECT table_name
      FROM information_schema.tables
      WHERE table_schema = 'public'
      AND table_name = 'invitation_tokens'
    `);

    if (result.rows.length > 0) {
      console.log('✅ invitation_tokens table exists');

      // Check columns
      const columns = await client.query(`
        SELECT column_name, data_type, is_nullable, column_default
        FROM information_schema.columns
        WHERE table_schema = 'public'
        AND table_name = 'invitation_tokens'
        ORDER BY ordinal_position
      `);

      console.log('Columns in invitation_tokens:');
      columns.rows.forEach(col => {
        console.log(`  ${col.column_name}: ${col.data_type} (${col.is_nullable}) default: ${col.column_default}`);
      });

      // Check if role column exists
      const roleCol = columns.rows.find(col => col.column_name === 'role');
      if (!roleCol) {
        console.log('❌ role column is missing from invitation_tokens table');
      } else {
        console.log('✅ role column exists');
      }

    } else {
      console.log('❌ invitation_tokens table does not exist');
    }

  } catch (error) {
    console.error('Database error:', error.message);
  } finally {
    await client.end();
  }
}

checkTables();