const winston = require("winston");
const path = require("path");

const testLogger = winston.createLogger({
    level: "info",

    format: winston.format.combine(
        winston.format.timestamp({
            format: "YYYY-MM-DD HH:mm:ss"
        }),
        winston.format.printf(({ timestamp, level, message }) =>
            `[${timestamp}] [${level.toUpperCase()}] ${message}`
        )
    ),

    transports: [
        new winston.transports.Console(),
        new winston.transports.File({
            filename: path.join(__dirname, "../logs/testing.log")
        })
    ]
});

module.exports = testLogger;
