import Router from "express";
import { register,verifyEmail ,login,getMe,resend} from "../controllers/auth.controller.js";
import { registerValidator,loginValidator } from "../validators/auth.validator.js";
import {authUser} from "../middleware/auth.middleware.js";

const authRouter = Router();


/* 
POST /api/auth/register
*/

authRouter.post("/register", registerValidator, register);

/* 
GET /api/auth/get-me
*/
authRouter.get("/get-me",authUser,getMe)

/* 
GET /api/auth/verify-email
*/
authRouter.get("/verify-email",verifyEmail)

/* 
POST /api/auth/login

*/
authRouter.post("/login",loginValidator,login)

/* 
POST /api/auth/resend
*/
authRouter.post("/resend",resend)
export default authRouter;
