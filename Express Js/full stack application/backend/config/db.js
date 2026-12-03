import mongoose from "mongoose";


const connectdb = async () => {
    try {
        await mongoose.connect(process.env.MOnGO_URI)
        console.log("db connected successfully")
    } catch (error) {
        console.error("DB Connection Error:", error.message);
    }
}

export default connectdb