import "dotenv/config";
import { StringValue } from "ms";


export default {
    logDir: process.env.LOG_DIR || "./logs",
    isDev: process.env.NODE_ENV === "development",
    isProduction: process.env.NODE_ENV === "production",
    NODE_ENV: process.env.NODE_ENV, 
    web_url: process.env.WEB_URL || "http://localhost:3000",
    auth: {
        secretKey: (process.env.JWT_SECRET_KEY || "secret_0123456789") as StringValue,
        tokenExpiration: (process.env.TOKEN_EXPIRATION || "15m") as StringValue, 
        refreshTokenExpiration: (process.env.REFRESH_TOKEN_EXPIRATION || "15m") as StringValue, 
    },
    APIFY_TOKEN: process.env.APIFY_TOKEN,
    APIFY_LINKEDIN_ACTOR_ID: process.env.APIFY_LINKEDIN_ACTOR_ID || "piotrv1001/linkedin-jobs-search-scraper"
}