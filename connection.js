const mongoose = require("mongoose")

async function connectMongodb(url) {
    try {
        await mongoose.connect(url);
        console.log("MongoDB Connected ✅");
    } catch (error) {
        console.log("MongoDB Error ❌", error);
    }
}
module.exports = {
    connectMongodb,
}