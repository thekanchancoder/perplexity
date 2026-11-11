import Router from "express";
import { register,verifyEmail ,login} from "../controllers/auth.controller.js";
import { registerValidator,loginValidator } from "../validators/auth.validator.js";

const authRouter = Router();


/* 
POST /api/auth/register
*/

authRouter.post("/register", registerValidator, register);
/* 
GET /api/auth/verify-email
*/
authRouter.get("/verify-email",verifyEmail)

/* 
POST /api/auth/login

*/
authRouter.post("/login",loginValidator,login)


export default authRouter;
