import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Product name is required"],
            trim: true,
        },
        price: {
            type: Number,
            required: [true, "Product price is required"],
            min: [0, "Price cannot be negative"],
        },
        description: {
            type: String,
            trim: true,
            default: "",
        },
        category: {
            type: String,
            required: [true, "Category is required"],
            trim: true,
        },
        stock: {
            type: Number,
            default: 0,
            min: [0, "Stock cannot be negative"],
        },
        image: {
            type: String,
            default: "",
        },
    },
    { timestamps: true }
);

const Product = mongoose.model("Product", productSchema);

export default Product;