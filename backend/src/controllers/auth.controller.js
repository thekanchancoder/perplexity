import userModel from "../models/user.model.js";
import jwt from "jsonwebtoken";
import { sendEmail } from "../services/mail.service.js"


export async function register(req, res) {
    const { email, password, username } = req.body;

    const isUserAlreadyExitsts = await userModel.findOne({
        $or: [{ email }, { username }]
    })

    if (isUserAlreadyExitsts) {
        return res.status(400).json({
            message: "user with email or username already exists ",
            success: false,
            err: 'user already exists '
        });
    }

    const user = await userModel.create({ username, email, password })

    const emailVerificationToken = jwt.sign({
        email: user.email,
    }, process.env.JWT_SECRET)





    await sendEmail({
        to: email,
        subject: "welcome to perplexity",


        html: `
  <p>Hi ${username},</p>
  <br />

  <p>Thank you for registering at Perplexity.</p>

  <p>Please verify your email address by clicking the link below:</p>

  <a href="http://localhost:3000/api/auth/verify-email?token=${emailVerificationToken}">
    Verify Email
  </a>

  <br /><br />

  <p>Regards,</p>
  <p>Perplexity Team</p>
`})


    res.status(201).json({
        message: "user registered successfully",
        success: true,
        user: {
            id: user._id,
            email: user.email,
            username: user.username
        }
    })

}

export async function login(req, res) {

    const { email, password } = req.body
    const user = userModel.findOne({
        email
    })
    if (!user) {
        return res.status(400).json({
            message: "invalid email and password ",
            success: false,
            err: 'user not found'
        });

        const isPasswordMatch = await user.comparePassword(password)
        if (!isPasswordMatch) {
            return res.status(400).json({
                message: 'invalid email and password',
                success: true,
                err: "incorrect password"
            })


            if (!user.verified) {
                return res.status(400).json({
                    message: 'please verify your email before login ',
                    success: true,
                    err: "email not verify"
                })

                const token = jwt.sign({
                    id: user._id,
                    usename: user.username,


                }, process.env.JWT_SECRET, { expiresIn: "7d" })
                res.cookie("token", token)
                res.status(200).json({
                    message: "login successfully",
                    success: true,
                    user:{
                        id:user_id,
                        username:user.username,
                        email:user.email
                    }
                }

                )
            }



        }
    }
}


export async function verifyEmail(req, res) {
    try {
        const { token } = req.query;

        if (!token) {
            return res.status(400).json({
                message: "Verification token is required",
                success: false
            });
        }

        const decodedToken = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        const user = await userModel.findOne({
            email: decodedToken.email
        });

        if (!user) {
            return res.status(404).json({
                message: "User not found",
                success: false
            });
        }

        // Update verification status
        user.verified = true;

        // Save changes in MongoDB
        await user.save();

        const html = `
            <h1>Your Email Verified Successfully!</h1>
            <p>Your email has been verified.</p>
            <p>You can now login to your account.</p>
            <a href="http://localhost:3000/login">
                Go to Login
            </a>
        `;

        return res.send(html);

    } catch (error) {
        console.error("Email verification error:", error);

        return res.status(400).json({
            message: "Invalid or expired verification token",
            success: false,
            err: error.message
        });
    }
}





