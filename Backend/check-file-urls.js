const { Client } = require('pg');

const client = new Client({
  host: 'localhost',
  port: 5432,
  database: 'stage_db',
  user: 'postgres',
  password: 'nemri'
});

async function checkFileUrls() {
  try {
    await client.connect();
    console.log('Connected to database');

    // Check recent messages with file URLs
    const result = await client.query(`
      SELECT id, content, message_type, file_url, file_name, file_size, sent_at
      FROM messages
      WHERE file_url IS NOT NULL
      ORDER BY sent_at DESC
      LIMIT 10
    `);

    console.log('Recent messages with files:');
    result.rows.forEach((msg, index) => {
      console.log(`${index + 1}. ID: ${msg.id}`);
      console.log(`   Content: ${msg.content}`);
      console.log(`   Type: ${msg.message_type}`);
      console.log(`   File URL: ${msg.file_url}`);
      console.log(`   File Name: ${msg.file_name}`);
      console.log(`   File Size: ${msg.file_size}`);
      console.log(`   Sent At: ${msg.sent_at}`);
      console.log('---');
    });

  } catch (error) {
    console.error('Database error:', error.message);
  } finally {
    await client.end();
  }
}

checkFileUrls();