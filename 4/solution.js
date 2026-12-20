import { createPool, sql } from "slonik";
import { databaseUrl } from "./database.js";

// BEGIN (write your solution here)
export default async (user, roomNumber, price) => {
  const pool = await createPool(databaseUrl);

  try {
    await pool.transaction(async (transaction) => {
      const userResult = await transaction.one(sql.unsafe`
        INSERT INTO users (username, phone)
        VALUES (${user.username}, ${user.phone})
        RETURNING id
      `);

      const roomResult = await transaction.one(sql.unsafe`
        UPDATE rooms
        SET status = 'reserved'
        WHERE room_number = ${roomNumber}
          AND status = 'free'
        RETURNING id
      `);

      await transaction.query(sql.unsafe`
        INSERT INTO orders (user_id, room_id, price)
        VALUES (
          ${userResult.id},
          ${roomResult.id},
          ${price}
        )
      `);
    });
  } finally {
    await pool.end();
  }
};
// END
