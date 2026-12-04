import { successRes, errorRes } from "../utils/utils.js";
import User from "../models/userModel.js";
import jwt from "jsonwebtoken";

const signup = (req, res) => {

    const body = req.body;
    User.create(body);
    successRes(200, "true", "signup successful", res);

}
const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return errorRes(400, "false", "email and password are required", res);
        }
        const user = await User.findOne({ email: email });
        if (user.password !== password) {
            return res.status(400).json({
                status: "false",
                message: "invalid credientials",
            })
        }
        if (user.email !== email) {
            return res.status(400).json({
                status: "false",
                message: "invalid credientials",
            })
        }
        if (!user) {
            return errorRes(404, "false", "user not found", res);
        }

        const token = jwt.sign({
           id: user._id,
           email: user.email
        }, process.env.JWT_SECRET,
         { expiresIn: 1 * 60 });





        res.status(200).json({
            status: "true",
            message: "login successful",
            token: token
        });

    } catch (error) {
        errorRes(500, "false", "login failed", res);
    }
}


export { signup, login };