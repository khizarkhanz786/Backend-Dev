import User from "../models/userModel.js";
import { successRes ,errorRes} from "../utils/utils.js";
import jwt from "jsonwebtoken";


const getAllUsers = async (req, res) => {
    try{
        const allusers = await User.find();

        if(allusers){
           successRes(200, "true", allusers, res );
        }
        
    } catch (error) {
        errorRes(500, "false", "Error fetching users", res );
    }
}

const updateUser = async (req, res) => {
try{
    const  token = req.headers.authorization && req.headers.authorization.split(" ")[1];

    if(!token){
        return errorRes(401, "false", "Unauthorized no token provided", res );
    }
    let  decoded = jwt.verify(token, process.env.JWT_SECRET);
    if(!decoded){
        return errorRes(401, "false", "Unauthorized invalid token", res );
    }

}catch (error) {
    errorRes(500, "false", error.message, res );    

}}

export { getAllUsers, updateUser };