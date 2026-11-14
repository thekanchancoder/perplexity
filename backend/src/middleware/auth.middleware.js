import jwt from "jsonwebtoken"




export function authUser(req, res, next) {
    const token = req.cookies?.token;

    if (!token) {
        return res.status(401).json({
            message: "Unauthorized user",
            success: false,
            err: "Token not provided"
        });
    }

    try {
        const decodedToken = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        req.user = decodedToken;

        next();

    } catch (error) {
        return res.status(401).json({
            message: "Unauthorized user",
            success: false,
            err: "Invalid token"
        });
    }
}
