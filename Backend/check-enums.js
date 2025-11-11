const { Client } = require('pg');

const client = new Client({
  host: 'localhost',
  port: 5432,
  database: 'stage_db',
  user: 'postgres',
  password: 'nemri'
});

async function checkEnums() {
  try {
    await client.connect();
    console.log('Connected to database');

    // Check enum types
    const enums = await client.query(`
      SELECT
        t.typname AS enum_name,
        string_agg(e.enumlabel, ', ') AS enum_values
      FROM pg_type t
      JOIN pg_enum e ON t.oid = e.enumtypid
      WHERE t.typname LIKE '%invitation%'
      GROUP BY t.typname
    `);

    console.log('Enum types related to invitations:');
    enums.rows.forEach(enumType => {
      console.log(`  ${enumType.enum_name}: ${enumType.enum_values}`);
    });

    // Check if there are any issues with the courses table enum
    const courseEnums = await client.query(`
      SELECT
        t.typname AS enum_name,
        string_agg(e.enumlabel, ', ') AS enum_values
      FROM pg_type t
      JOIN pg_enum e ON t.oid = e.enumtypid
      WHERE t.typname LIKE '%course%'
      GROUP BY t.typname
    `);

    console.log('Enum types related to courses:');
    courseEnums.rows.forEach(enumType => {
      console.log(`  ${enumType.enum_name}: ${enumType.enum_values}`);
    });

  } catch (error) {
    console.error('Database error:', error.message);
  } finally {
    await client.end();
  }
}

checkEnums();