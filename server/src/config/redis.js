import { createClient } from "redis";

const redisClient = createClient({
  url: process.env.REDIS_URL || "redis://localhost:6379",
  socket: {
    reconnectStrategy: (retries) => {
      if (retries > 3) {
        console.log(
          "🚫 Redis connection failed after 3 attempts, running without Redis"
        );
        return false; // Stop trying after 3 attempts
      }
      console.log(`🔄 Redis reconnect attempt #${retries}`);
      return Math.min(retries * 1000, 5000); // retry delay
    },
  },
});

let isRedisConnected = false;

redisClient.on("error", (err) => {
  console.error("❌ Redis Client Error:", err.message);
  isRedisConnected = false;
});

redisClient.on("connect", () => {
  console.log("🔄 Attempting to connect to Redis...");
});

redisClient.on("ready", () => {
  console.log("🎉✅ Redis Connected and Ready");
  isRedisConnected = true;
});

redisClient.on("end", () => {
  console.log("🔌 Redis connection closed");
  isRedisConnected = false;
});

// Try to connect, but don't fail if Redis is not available
try {
  await redisClient.connect();
} catch (error) {
  console.warn(
    "⚠️ Redis connection failed, continuing without Redis:",
    error.message
  );
  isRedisConnected = false;
}

// Export both client and connection status
export { redisClient, isRedisConnected };

export default redisClient;
