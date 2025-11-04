import pkg from "pg";
const { Pool } = pkg;
import dotenv from "dotenv";

dotenv.config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});


export const createUser = async (username, email, passwordHash) => {
  const query = `
    INSERT INTO users (username, email, password_hash)
    VALUES ($1, $2, $3)
    RETURNING id, username, email
  `;
  const result = await pool.query(query, [username, email, passwordHash]);
  return result.rows[0];
};

export const findUserByEmail = async (email) => {
  const query = `SELECT * FROM users WHERE email = $1`;
  const result = await pool.query(query, [email]);
  return result.rows[0];
};


export const createChat = async (userId, title) => {
  const query = `
    INSERT INTO chats (user_id, title)
    VALUES ($1, $2)
    RETURNING id, user_id, title, created_at
  `;
  const result = await pool.query(query, [userId, title]);
  return result.rows[0];
};


export const getUserChats = async (userId) => {
  const query = `
    SELECT id, title, updated_at
    FROM chats
    WHERE user_id = $1
    ORDER BY updated_at DESC
  `;
  const result = await pool.query(query, [userId]);
  return result.rows;
};

export const getMessages = async (chatId) => {
  const query = `
    SELECT m.id, m.content, m.created_at, u.username AS sender
    FROM messages m
    LEFT JOIN users u ON m.sender_id = u.id
    WHERE m.chat_id = $1
    ORDER BY m.created_at ASC
  `;
  const result = await pool.query(query, [chatId]);
  return result.rows;
};

export const addMessage = async (chatId, senderId, content) => {
  const query = `
    INSERT INTO messages (chat_id, sender_id, content)
    VALUES ($1, $2, $3)
    RETURNING id, content, created_at
  `;
  const result = await pool.query(query, [chatId, senderId, content]);

  await pool.query(`UPDATE chats SET updated_at = NOW() WHERE id = $1`, [chatId]);
  return result.rows[0];
};
