const mongoose = require("mongoose");
const { GridFSBucket } = require("mongodb");

function getBucket() {
  if (!mongoose.connection.db) {
    throw new Error("MongoDB is not connected");
  }

  return new GridFSBucket(mongoose.connection.db, {
    bucketName: "uploads",
  });
}

module.exports = getBucket;
