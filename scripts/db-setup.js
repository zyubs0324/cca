const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const MIGRATIONS_DIR = path.join(__dirname, '../packages/db/migrations');

async function setup() {
  // 1. cca_db 데이터베이스 생성 (없으면)
  const adminPool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    database: 'postgres', // 기본 DB로 접속해서 cca_db 생성
  });

  try {
    const res = await adminPool.query(
      `SELECT 1 FROM pg_database WHERE datname = $1`,
      [process.env.DB_NAME || 'cca_db']
    );
    if (res.rowCount === 0) {
      await adminPool.query(`CREATE DATABASE ${process.env.DB_NAME || 'cca_db'}`);
      console.log(`✓ 데이터베이스 '${process.env.DB_NAME || 'cca_db'}' 생성 완료`);
    } else {
      console.log(`✓ 데이터베이스 '${process.env.DB_NAME || 'cca_db'}' 이미 존재`);
    }
  } finally {
    await adminPool.end();
  }

  // 2. 마이그레이션 실행
  const appPool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    database: process.env.DB_NAME || 'cca_db',
  });

  try {
    const files = fs.readdirSync(MIGRATIONS_DIR)
      .filter(f => f.endsWith('.sql'))
      .sort();

    for (const file of files) {
      const sql = fs.readFileSync(path.join(MIGRATIONS_DIR, file), 'utf8');
      try {
        await appPool.query(sql);
        console.log(`✓ 마이그레이션 완료: ${file}`);
      } catch (err) {
        if (err.message.includes('already exists')) {
          console.log(`- 이미 적용됨: ${file}`);
        } else {
          throw err;
        }
      }
    }

    console.log('\n✅ DB 셋업 완료! API 서버를 실행하세요: npm run api:dev');
  } finally {
    await appPool.end();
  }
}

setup().catch(err => {
  console.error('\n❌ DB 셋업 실패:', err.message);
  console.error('\n.env 파일의 DB_PASSWORD를 PostgreSQL 설치 시 설정한 비밀번호로 수정해주세요.');
  process.exit(1);
});
